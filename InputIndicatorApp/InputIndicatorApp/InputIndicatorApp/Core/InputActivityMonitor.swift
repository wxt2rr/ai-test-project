import Foundation
import Cocoa
import OSLog
import Combine

/// 输入活动监控器 - 实现智能显示逻辑的核心模块
class InputActivityMonitor: ObservableObject {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "InputActivityMonitor")
    
    // 发布属性
    @Published var shouldShowIndicator = false
    @Published var currentInputMethod: InputMethod = .english
    
    // 回调闭包
    var onShouldShowIndicator: ((Bool, InputMethod) -> Void)?
    
    // 状态跟踪
    private var lastInputTime: Date?
    private var lastKeyPressTime: Date?
    private var isCurrentlyTyping = false
    private var hasTextFieldFocus = false
    private var isMonitoring = false
    
    // 计时器
    private var inputPauseTimer: Timer?
    private var autoHideTimer: Timer?
    private var typingDetectionTimer: Timer?
    
    // 配置设置
    private var inputPauseThreshold: TimeInterval = 3.0     // 停止输入3秒后显示
    private var autoHideDelay: TimeInterval = 2.0           // 显示2秒后自动隐藏
    private var typingDetectionInterval: TimeInterval = 0.5  // 输入检测间隔
    private var continuousTypingThreshold: TimeInterval = 0.3 // 连续输入阈值
    
    // 状态机
    private var currentState: ActivityState = .idle {
        didSet {
            handleStateChange(from: oldValue, to: currentState)
        }
    }
    
    // 活动状态枚举
    enum ActivityState {
        case idle          // 空闲状态
        case typing        // 正在输入
        case paused        // 暂停输入
        case waitingFocus  // 等待焦点
    }
    
    // MARK: - Public Methods
    func startMonitoring() {
        guard !isMonitoring else {
            logger.warning("输入活动监控已经在运行")
            return
        }
        
        logger.info("开始输入活动监控")
        
        // 设置键盘事件监听
        setupKeyboardEventMonitoring()
        
        // 启动状态检查定时器
        setupTimers()
        
        isMonitoring = true
        logger.info("输入活动监控启动成功")
    }
    
    func stopMonitoring() {
        guard isMonitoring else { return }
        
        logger.info("停止输入活动监控")
        
        // 停止所有计时器
        invalidateAllTimers()
        
        isMonitoring = false
        logger.info("输入活动监控停止完成")
    }
    
    func onInputMethodChanged(_ inputMethod: InputMethod) {
        logger.info("输入法变化: \(inputMethod.identifier)")
        
        currentInputMethod = inputMethod
        
        // 输入法变化时立即显示指示器
        showIndicatorImmediate(reason: "输入法变化")
    }
    
    func onTextFieldFocusChanged(_ hasFocus: Bool) {
        logger.debug("文本框焦点变化: \(hasFocus)")
        
        hasTextFieldFocus = hasFocus
        
        if hasFocus {
            currentState = .idle
        } else {
            // 失去焦点后延迟显示
            scheduleDelayedShow(delay: inputPauseThreshold, reason: "失去焦点")
            currentState = .waitingFocus
        }
    }
    
    func onKeyboardInput() {
        let now = Date()
        lastKeyPressTime = now
        
        // 检测是否为连续输入
        let timeSinceLastInput = now.timeIntervalSince(lastInputTime ?? Date.distantPast)
        let _ = timeSinceLastInput < continuousTypingThreshold // 未来可用于优化
        
        lastInputTime = now
        
        if !isCurrentlyTyping && hasTextFieldFocus {
            // 从非输入状态开始输入
            logger.debug("开始输入")
            isCurrentlyTyping = true
            currentState = .typing
            
            // 短暂显示确认输入法
            showIndicatorBrief(duration: 0.5, reason: "开始输入")
        } else if isCurrentlyTyping {
            // 连续输入中，隐藏指示器
            if shouldShowIndicator {
                hideIndicator(reason: "连续输入")
            }
        }
        
        // 重置输入暂停计时器
        resetInputPauseTimer()
    }
    
    func forceShow() {
        showIndicatorImmediate(reason: "手动显示")
    }
    
    func forceHide() {
        hideIndicator(reason: "手动隐藏")
    }
    
    func updateTimingSettings(_ settings: TimingSettings) {
        inputPauseThreshold = settings.inputPauseThreshold
        autoHideDelay = settings.autoHideDelay
        typingDetectionInterval = settings.typingDetectionInterval
        
        logger.info("更新时间设置: 暂停阈值=\(self.inputPauseThreshold)s, 自动隐藏=\(self.autoHideDelay)s")
    }
    
    // MARK: - Private Methods
    private func setupKeyboardEventMonitoring() {
        // 使用 CGEvent 监听全局键盘事件
        let eventMask = (1 << CGEventType.keyDown.rawValue) | (1 << CGEventType.keyUp.rawValue)
        
        guard let eventTap = CGEvent.tapCreate(
            tap: .cgSessionEventTap,
            place: .headInsertEventTap,
            options: .defaultTap,
            eventsOfInterest: CGEventMask(eventMask),
            callback: { (proxy, type, event, refcon) in
                // 获取监控器实例
                let monitor = Unmanaged<InputActivityMonitor>.fromOpaque(refcon!).takeUnretainedValue()
                return monitor.handleKeyboardEvent(proxy: proxy, type: type, event: event)
            },
            userInfo: UnsafeMutableRawPointer(Unmanaged.passUnretained(self).toOpaque())
        ) else {
            logger.error("无法创建键盘事件监听")
            return
        }
        
        // 启用事件监听
        let runLoopSource = CFMachPortCreateRunLoopSource(kCFAllocatorDefault, eventTap, 0)
        CFRunLoopAddSource(CFRunLoopGetCurrent(), runLoopSource, .commonModes)
        CGEvent.tapEnable(tap: eventTap, enable: true)
        
        logger.info("键盘事件监听设置成功")
    }
    
    private func handleKeyboardEvent(proxy: CGEventTapProxy, type: CGEventType, event: CGEvent) -> Unmanaged<CGEvent>? {
        // 只处理按键按下事件
        if type == .keyDown {
            DispatchQueue.main.async { [weak self] in
                self?.onKeyboardInput()
            }
        }
        
        // 传递事件到下一个处理器
        return Unmanaged.passRetained(event)
    }
    
    private func setupTimers() {
        // 定期检查输入状态
        typingDetectionTimer = Timer.scheduledTimer(withTimeInterval: typingDetectionInterval, repeats: true) { [weak self] _ in
            self?.checkTypingState()
        }
    }
    
    private func checkTypingState() {
        guard let lastInput = lastInputTime else { return }
        
        let timeSinceLastInput = Date().timeIntervalSince(lastInput)
        
        // 如果超过阈值且正在输入，则认为输入暂停
        if isCurrentlyTyping && timeSinceLastInput >= typingDetectionInterval * 2 {
            logger.debug("检测到输入暂停")
            isCurrentlyTyping = false
            currentState = .paused
            
            // 启动暂停显示计时器
            scheduleDelayedShow(delay: inputPauseThreshold - timeSinceLastInput, reason: "输入暂停")
        }
    }
    
    private func handleStateChange(from oldState: ActivityState, to newState: ActivityState) {
        logger.debug("状态变化: \(oldState) -> \(newState)")
        
        switch newState {
        case .idle:
            // 空闲状态，准备监听输入
            break
            
        case .typing:
            // 正在输入，隐藏指示器
            if shouldShowIndicator {
                hideIndicator(reason: "进入输入状态")
            }
            
        case .paused:
            // 输入暂停，准备显示指示器
            break
            
        case .waitingFocus:
            // 等待焦点状态
            break
        }
    }
    
    private func showIndicatorImmediate(reason: String) {
        logger.debug("立即显示指示器: \(reason)")
        
        shouldShowIndicator = true
        onShouldShowIndicator?(true, currentInputMethod)
        
        // 设置自动隐藏
        scheduleAutoHide()
    }
    
    private func showIndicatorBrief(duration: TimeInterval, reason: String) {
        logger.debug("短暂显示指示器 \(duration)s: \(reason)")
        
        shouldShowIndicator = true
        onShouldShowIndicator?(true, currentInputMethod)
        
        // 设置短暂隐藏
        autoHideTimer?.invalidate()
        autoHideTimer = Timer.scheduledTimer(withTimeInterval: duration, repeats: false) { [weak self] _ in
            self?.hideIndicator(reason: "短暂显示结束")
        }
    }
    
    private func hideIndicator(reason: String) {
        logger.debug("隐藏指示器: \(reason)")
        
        shouldShowIndicator = false
        onShouldShowIndicator?(false, currentInputMethod)
        
        // 取消自动隐藏计时器
        autoHideTimer?.invalidate()
    }
    
    private func scheduleDelayedShow(delay: TimeInterval, reason: String) {
        guard delay > 0 else {
            showIndicatorImmediate(reason: reason)
            return
        }
        
        logger.debug("计划延迟显示 \(delay)s: \(reason)")
        
        inputPauseTimer?.invalidate()
        inputPauseTimer = Timer.scheduledTimer(withTimeInterval: delay, repeats: false) { [weak self] _ in
            self?.showIndicatorImmediate(reason: "延迟显示: \(reason)")
        }
    }
    
    private func scheduleAutoHide() {
        autoHideTimer?.invalidate()
        autoHideTimer = Timer.scheduledTimer(withTimeInterval: autoHideDelay, repeats: false) { [weak self] _ in
            self?.hideIndicator(reason: "自动隐藏")
        }
    }
    
    private func resetInputPauseTimer() {
        inputPauseTimer?.invalidate()
        inputPauseTimer = Timer.scheduledTimer(withTimeInterval: inputPauseThreshold, repeats: false) { [weak self] _ in
            if self?.hasTextFieldFocus == true && self?.isCurrentlyTyping == false {
                self?.showIndicatorImmediate(reason: "输入暂停超时")
            }
        }
    }
    
    private func invalidateAllTimers() {
        inputPauseTimer?.invalidate()
        inputPauseTimer = nil
        
        autoHideTimer?.invalidate()
        autoHideTimer = nil
        
        typingDetectionTimer?.invalidate()
        typingDetectionTimer = nil
    }
}

// MARK: - State Machine Helper
extension InputActivityMonitor.ActivityState: CustomStringConvertible {
    var description: String {
        switch self {
        case .idle: return "空闲"
        case .typing: return "输入中"
        case .paused: return "暂停"
        case .waitingFocus: return "等待焦点"
        }
    }
}