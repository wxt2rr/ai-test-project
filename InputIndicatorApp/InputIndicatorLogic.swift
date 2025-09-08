import Cocoa
import Carbon
import ApplicationServices

// MARK: - 输入状态监控类
class InputActivityMonitor: ObservableObject {
    // MARK: - 属性
    @Published var shouldShowIndicator = false
    @Published var currentInputMethod: InputMethod = .english
    
    private var lastInputTime: Date?
    private var isCurrentlyTyping = false
    private var hasTextFieldFocus = false
    private var inputTimer: Timer?
    private var showTimer: Timer?
    
    // 配置常量
    private let INPUT_PAUSE_THRESHOLD: TimeInterval = 3.0  // 停止输入3秒后显示
    private let AUTO_HIDE_DELAY: TimeInterval = 2.0        // 显示2秒后自动隐藏
    private let TYPING_DETECTION_INTERVAL: TimeInterval = 0.5  // 输入检测间隔
    
    // MARK: - 输入法类型
    enum InputMethod {
        case english
        case englishUppercase
        case chinese
        case other(String)
        
        var displayText: String {
            switch self {
            case .english: return "🔤 EN"
            case .englishUppercase: return "🔠 EN"
            case .chinese: return "🈲 中文"
            case .other(let name): return "🌐 \(name)"
            }
        }
        
        var color: NSColor {
            switch self {
            case .english: return NSColor.systemGreen
            case .englishUppercase: return NSColor.systemYellow
            case .chinese: return NSColor.systemOrange
            case .other: return NSColor.systemBlue
            }
        }
    }
    
    // MARK: - 初始化
    init() {
        setupInputMonitoring()
        setupFocusMonitoring()
    }
    
    // MARK: - 核心显示逻辑
    func updateDisplayState() {
        let now = Date()
        let timeSinceLastInput = now.timeIntervalSince(lastInputTime ?? Date.distantPast)
        
        // 判断是否应该显示
        let shouldShow = shouldShowIndicatorBasedOnState(timeSinceLastInput: timeSinceLastInput)
        
        if shouldShow && !shouldShowIndicator {
            showIndicator()
        } else if !shouldShow && shouldShowIndicator {
            hideIndicator()
        }
    }
    
    private func shouldShowIndicatorBasedOnState(timeSinceLastInput: TimeInterval) -> Bool {
        // 1. 用户停止输入3秒后显示（提醒当前输入法）
        if hasTextFieldFocus && 
           !isCurrentlyTyping && 
           timeSinceLastInput >= INPUT_PAUSE_THRESHOLD {
            return true
        }
        
        // 2. 输入框失去焦点后3秒显示（状态提醒）
        if !hasTextFieldFocus && timeSinceLastInput >= INPUT_PAUSE_THRESHOLD {
            return true
        }
        
        // 3. 从无输入状态开始输入时显示（状态确认）
        if hasTextFieldFocus && 
           timeSinceLastInput > INPUT_PAUSE_THRESHOLD && 
           isAboutToStartTyping() {
            return true
        }
        
        return false
    }
    
    // MARK: - 输入状态检测
    func onInputDetected() {
        lastInputTime = Date()
        
        // 如果之前不在输入状态，现在开始输入
        if !isCurrentlyTyping {
            isCurrentlyTyping = true
            // 开始连续输入时隐藏指示器
            if shouldShowIndicator {
                hideIndicator()
            }
        }
        
        // 重置输入超时计时器
        resetInputTimer()
    }
    
    func onTextFieldFocusChanged(_ hasFocus: Bool) {
        hasTextFieldFocus = hasFocus
        
        if hasFocus {
            // 获得焦点时开始监控
            startMonitoring()
        } else {
            // 失去焦点时设置延迟显示
            schedulePostFocusDisplay()
        }
        
        updateDisplayState()
    }
    
    func onInputMethodChanged(_ newMethod: InputMethod) {
        currentInputMethod = newMethod
        
        // 输入法变化时立即显示
        showIndicator()
        
        // 设置自动隐藏
        scheduleAutoHide()
    }
    
    // MARK: - 计时器管理
    private func resetInputTimer() {
        inputTimer?.invalidate()
        inputTimer = Timer.scheduledTimer(withTimeInterval: TYPING_DETECTION_INTERVAL, repeats: false) { [weak self] _ in
            self?.onInputPaused()
        }
    }
    
    private func onInputPaused() {
        isCurrentlyTyping = false
        updateDisplayState()
    }
    
    private func schedulePostFocusDisplay() {
        DispatchQueue.main.asyncAfter(deadline: .now() + INPUT_PAUSE_THRESHOLD) { [weak self] in
            self?.updateDisplayState()
        }
    }
    
    private func scheduleAutoHide() {
        showTimer?.invalidate()
        showTimer = Timer.scheduledTimer(withTimeInterval: AUTO_HIDE_DELAY, repeats: false) { [weak self] _ in
            self?.hideIndicator()
        }
    }
    
    // MARK: - 显示控制
    private func showIndicator() {
        shouldShowIndicator = true
        scheduleAutoHide()
    }
    
    private func hideIndicator() {
        shouldShowIndicator = false
        showTimer?.invalidate()
    }
    
    func forceShow() {
        showIndicator()
    }
    
    func forceHide() {
        hideIndicator()
    }
    
    // MARK: - 辅助方法
    private func isAboutToStartTyping() -> Bool {
        // 检测即将开始输入的信号
        // 这里可以通过键盘事件预测
        return false // 简化实现
    }
    
    private func startMonitoring() {
        // 开始监控输入活动
    }
    
    // MARK: - 系统事件监听设置
    private func setupInputMonitoring() {
        // 监听输入法变化事件
        let eventTypes = [kEventClassTextInput]
        // 实际实现需要注册Carbon事件
    }
    
    private func setupFocusMonitoring() {
        // 监听焦点变化事件
        // 使用Accessibility API监听
    }
}

// MARK: - 悬浮指示器窗口
class FloatingIndicatorWindow: NSWindow {
    private var backgroundView: NSVisualEffectView!
    private var contentLabel: NSTextField!
    private var monitor: InputActivityMonitor
    
    init(monitor: InputActivityMonitor) {
        self.monitor = monitor
        
        super.init(
            contentRect: NSRect(x: 0, y: 0, width: 80, height: 28),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        
        setupWindow()
        setupViews()
        setupObservers()
    }
    
    private func setupWindow() {
        level = .floatingWindow
        isOpaque = false
        backgroundColor = NSColor.clear
        ignoresMouseEvents = false
        collectionBehavior = [.canJoinAllSpaces, .stationary]
    }
    
    private func setupViews() {
        // 毛玻璃背景效果
        backgroundView = NSVisualEffectView(frame: contentView!.bounds)
        backgroundView.material = .hudWindow
        backgroundView.blendingMode = .behindWindow
        backgroundView.state = .active
        backgroundView.wantsLayer = true
        backgroundView.layer?.cornerRadius = 8
        
        // 文本标签
        contentLabel = NSTextField(frame: backgroundView.bounds.insetBy(dx: 8, dy: 4))
        contentLabel.isEditable = false
        contentLabel.isBordered = false
        contentLabel.backgroundColor = NSColor.clear
        contentLabel.alignment = .center
        contentLabel.font = NSFont.systemFont(ofSize: 12, weight: .medium)
        contentLabel.textColor = NSColor.white
        
        backgroundView.addSubview(contentLabel)
        contentView?.addSubview(backgroundView)
        
        updateAppearance()
    }
    
    private func setupObservers() {
        // 监听输入法状态变化
        monitor.$currentInputMethod.sink { [weak self] inputMethod in
            self?.updateContent(for: inputMethod)
        }.store(in: &cancellables)
        
        monitor.$shouldShowIndicator.sink { [weak self] shouldShow in
            self?.updateVisibility(shouldShow)
        }.store(in: &cancellables)
    }
    
    private var cancellables: Set<AnyCancellable> = []
    
    private func updateContent(for inputMethod: InputActivityMonitor.InputMethod) {
        contentLabel.stringValue = inputMethod.displayText
        
        // 更新背景颜色（渐变效果）
        let gradient = CAGradientLayer()
        gradient.frame = backgroundView.bounds
        gradient.colors = [
            inputMethod.color.withAlphaComponent(0.9).cgColor,
            inputMethod.color.withAlphaComponent(0.7).cgColor
        ]
        gradient.startPoint = CGPoint(x: 0, y: 0)
        gradient.endPoint = CGPoint(x: 1, y: 1)
        gradient.cornerRadius = 8
        
        backgroundView.layer?.sublayers?.removeAll { $0 is CAGradientLayer }
        backgroundView.layer?.insertSublayer(gradient, at: 0)
    }
    
    private func updateVisibility(_ shouldShow: Bool) {
        if shouldShow {
            showWithAnimation()
        } else {
            hideWithAnimation()
        }
    }
    
    private func showWithAnimation() {
        alphaValue = 0
        orderFront(nil)
        
        NSAnimationContext.runAnimationGroup { context in
            context.duration = 0.2
            context.timingFunction = CAMediaTimingFunction(name: .easeOut)
            animator().alphaValue = 1.0
            
            // 轻微缩放效果
            let scaleTransform = CATransform3DMakeScale(0.8, 0.8, 1.0)
            let finalTransform = CATransform3DMakeScale(1.0, 1.0, 1.0)
            
            backgroundView.layer?.transform = scaleTransform
            backgroundView.layer?.transform = finalTransform
        }
    }
    
    private func hideWithAnimation() {
        NSAnimationContext.runAnimationGroup({ context in
            context.duration = 0.3
            context.timingFunction = CAMediaTimingFunction(name: .easeIn)
            animator().alphaValue = 0
        }) {
            self.orderOut(nil)
        }
    }
    
    private func updateAppearance() {
        // 根据系统外观模式调整
        if NSApp.effectiveAppearance.name == .darkAqua {
            backgroundView.material = .hudWindow
            contentLabel.textColor = .white
        } else {
            backgroundView.material = .popover
            contentLabel.textColor = .black
        }
    }
    
    // MARK: - 位置计算
    func updatePosition(for cursorPosition: CGPoint) {
        let indicatorSize = frame.size
        var newOrigin = CGPoint(
            x: cursorPosition.x - indicatorSize.width / 2,
            y: cursorPosition.y + 10  // 光标上方10px
        )
        
        // 屏幕边界检测
        if let screen = NSScreen.main {
            let screenFrame = screen.visibleFrame
            
            // 水平边界调整
            if newOrigin.x < screenFrame.minX {
                newOrigin.x = screenFrame.minX + 5
            } else if newOrigin.x + indicatorSize.width > screenFrame.maxX {
                newOrigin.x = screenFrame.maxX - indicatorSize.width - 5
            }
            
            // 垂直边界调整
            if newOrigin.y + indicatorSize.height > screenFrame.maxY {
                newOrigin.y = cursorPosition.y - indicatorSize.height - 10  // 显示在光标下方
            }
        }
        
        // 平滑移动动画
        NSAnimationContext.runAnimationGroup { context in
            context.duration = 0.1
            context.timingFunction = CAMediaTimingFunction(name: .easeOut)
            animator().setFrameOrigin(newOrigin)
        }
    }
}

// MARK: - 使用示例
class InputIndicatorManager {
    private let monitor = InputActivityMonitor()
    private var indicatorWindow: FloatingIndicatorWindow!
    private var cursorTracker: CursorTracker!
    
    func start() {
        indicatorWindow = FloatingIndicatorWindow(monitor: monitor)
        cursorTracker = CursorTracker { [weak self] position in
            self?.indicatorWindow.updatePosition(for: position)
        }
        
        cursorTracker.startTracking()
    }
    
    func stop() {
        cursorTracker.stopTracking()
        indicatorWindow.close()
    }
}