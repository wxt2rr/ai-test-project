import Foundation
import Cocoa
import Carbon
import OSLog

/// 输入法监听器 - 监听系统输入法状态变化
class InputMethodMonitor {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "InputMethodMonitor")
    
    // 回调闭包
    var onInputMethodChanged: ((InputMethod) -> Void)?
    
    // 监听状态
    private var isMonitoring = false
    private var currentInputMethod: InputMethod = .english
    
    // Carbon Events
    private var eventHandlerRef: EventHandlerRef?
    private var eventTypeSpec = [
        EventTypeSpec(eventClass: OSType(kEventClassTextInput), eventKind: OSType(kEventTextInputUnicodeForKeyEvent))
    ]
    
    // 通知观察者
    private var notificationObservers: [NSObjectProtocol] = []
    
    // 定时器
    private var periodicTimer: Timer?
    
    // MARK: - Public Methods
    func startMonitoring() {
        guard !isMonitoring else {
            logger.warning("输入法监听已经在运行")
            return
        }
        
        logger.info("开始监听输入法变化")
        
        // 获取当前输入法状态
        updateCurrentInputMethod()
        
        // 设置 Carbon Events 监听
        setupCarbonEventsMonitoring()
        
        // 设置通知监听
        setupNotificationMonitoring()
        
        // 设置定时器作为备用检测机制
        setupPeriodicCheck()
        
        isMonitoring = true
        logger.info("输入法监听启动成功")
    }
    
    func stopMonitoring() {
        guard isMonitoring else { return }
        
        logger.info("停止监听输入法变化")
        
        // 移除 Carbon Events 监听
        if let handlerRef = eventHandlerRef {
            RemoveEventHandler(handlerRef)
            eventHandlerRef = nil
        }
        
        // 移除通知监听
        notificationObservers.forEach { NotificationCenter.default.removeObserver($0) }
        notificationObservers.removeAll()
        
        // 停止定时器
        periodicTimer?.invalidate()
        periodicTimer = nil
        
        isMonitoring = false
        logger.info("输入法监听停止完成")
    }
    
    func getCurrentInputMethod() -> InputMethod {
        updateCurrentInputMethod()
        return currentInputMethod
    }
    
    func toggleInputMethod() {
        logger.info("手动切换输入法")
        
        // 获取可用输入源列表
        guard let inputSources = getAvailableInputSources() else {
            logger.error("无法获取输入源列表")
            return
        }
        
        // 找到当前输入源的索引
        let currentSource = TISCopyCurrentKeyboardInputSource().takeRetainedValue()
        let currentID = getInputSourceID(currentSource)
        
        var currentIndex = 0
        for (index, source) in inputSources.enumerated() {
            if getInputSourceID(source) == currentID {
                currentIndex = index
                break
            }
        }
        
        // 切换到下一个输入源
        let nextIndex = (currentIndex + 1) % inputSources.count
        let nextSource = inputSources[nextIndex]
        
        let result = TISSelectInputSource(nextSource)
        if result == noErr {
            logger.info("输入法切换成功")
        } else {
            logger.error("输入法切换失败: \(result)")
        }
    }
    
    // MARK: - Private Methods
    private func setupCarbonEventsMonitoring() {
        let callback: EventHandlerProcPtr = { (nextHandler, theEvent, userData) -> OSStatus in
            guard let userData = userData else { return noErr }
            
            let monitor = Unmanaged<InputMethodMonitor>.fromOpaque(userData).takeUnretainedValue()
            monitor.handleInputSourceChanged()
            
            return noErr
        }
        
        let userData = UnsafeMutableRawPointer(Unmanaged.passUnretained(self).toOpaque())
        
        let status = InstallEventHandler(
            GetEventDispatcherTarget(),
            callback,
            1,
            &eventTypeSpec,
            userData,
            &eventHandlerRef
        )
        
        if status != noErr {
            logger.error("Carbon Events 安装失败: \(status)")
        } else {
            logger.info("Carbon Events 监听设置成功")
        }
    }
    
    private func setupNotificationMonitoring() {
        // 监听输入源变化通知
        let observer1 = NotificationCenter.default.addObserver(
            forName: Notification.Name(kTISNotifySelectedKeyboardInputSourceChanged as String),
            object: nil,
            queue: .main
        ) { [weak self] _ in
            self?.handleInputSourceChanged()
        }
        notificationObservers.append(observer1)
        
        // 监听应用激活通知（有些应用切换会改变输入法）
        let observer2 = NotificationCenter.default.addObserver(
            forName: NSWorkspace.didActivateApplicationNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            // 延迟检查，给系统时间处理输入法切换
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
                self?.handleInputSourceChanged()
            }
        }
        notificationObservers.append(observer2)
        
        logger.info("通知监听设置成功")
    }
    
    private func setupPeriodicCheck() {
        // 每5秒检查一次作为备用机制（减少频率避免性能问题）
        periodicTimer = Timer.scheduledTimer(withTimeInterval: 5.0, repeats: true) { [weak self] timer in
            guard let self = self, self.isMonitoring else {
                timer.invalidate()
                return
            }
            self.checkInputMethodChange()
        }
        
        logger.info("定时检查设置完成（间隔5秒）")
    }
    
    private func handleInputSourceChanged() {
        logger.debug("检测到输入源变化事件")
        checkInputMethodChange()
    }
    
    private func checkInputMethodChange() {
        let previousInputMethod = currentInputMethod
        updateCurrentInputMethod()
        
        if currentInputMethod != previousInputMethod {
            logger.info("输入法变化: \(previousInputMethod.identifier) -> \(self.currentInputMethod.identifier)")
            onInputMethodChanged?(currentInputMethod)
        }
    }
    
    private func updateCurrentInputMethod() {
        let currentSource = TISCopyCurrentKeyboardInputSource().takeRetainedValue()
        currentInputMethod = InputMethod.from(inputSource: currentSource)
    }
    
    private func getAvailableInputSources() -> [TISInputSource]? {
        guard let inputSourceList = TISCreateInputSourceList(nil, false)?.takeRetainedValue() else {
            return nil
        }
        
        let count = CFArrayGetCount(inputSourceList)
        var sources: [TISInputSource] = []
        
        for i in 0..<count {
            let source = CFArrayGetValueAtIndex(inputSourceList, i)
            if let source = source {
                let inputSource = source.assumingMemoryBound(to: TISInputSource.self).pointee
                
                // 只包含键盘输入源
                if isKeyboardInputSource(inputSource) {
                    sources.append(inputSource)
                }
            }
        }
        
        return sources
    }
    
    private func isKeyboardInputSource(_ inputSource: TISInputSource) -> Bool {
        guard let category = TISGetInputSourceProperty(inputSource, kTISPropertyInputSourceCategory) else {
            return false
        }
        
        let categoryString = category.assumingMemoryBound(to: CFString.self).pointee as String
        return categoryString == kTISCategoryKeyboardInputSource as String
    }
    
    private func getInputSourceID(_ inputSource: TISInputSource) -> String {
        guard let sourceID = TISGetInputSourceProperty(inputSource, kTISPropertyInputSourceID) else {
            return ""
        }
        
        return sourceID.assumingMemoryBound(to: CFString.self).pointee as String
    }
}

