import Cocoa
import CoreGraphics

protocol KeyboardMonitorDelegate: AnyObject {
    func typingStateDidChange(isTyping: Bool)
    func keyPressed(_ keyCode: CGKeyCode)
}

class KeyboardMonitor {
    
    // MARK: - Properties
    weak var delegate: KeyboardMonitorDelegate?
    private var eventTap: CFMachPort?
    private var runLoopSource: CFRunLoopSource?
    private var isMonitoring = false
    
    // 打字检测相关
    private var lastKeyTime: TimeInterval = 0
    private var isCurrentlyTyping = false
    private var typingTimeout: TimeInterval = 2.0 // 2秒内没有按键则认为停止打字
    private var typingTimer: Timer?
    
    // MARK: - Lifecycle
    deinit {
        stopMonitoring()
    }
    
    // MARK: - Monitoring Control
    func startMonitoring() {
        guard !isMonitoring else { return }
        
        // 检查权限
        guard checkPermissions() else {
            print("键盘监听权限不足")
            return
        }
        
        createEventTap()
        isMonitoring = true
        
        print("键盘监听已启动")
    }
    
    func stopMonitoring() {
        guard isMonitoring else { return }
        
        destroyEventTap()
        typingTimer?.invalidate()
        typingTimer = nil
        isMonitoring = false
        
        print("键盘监听已停止")
    }
    
    // MARK: - Event Tap Management
    private func createEventTap() {
        let eventMask = (1 << CGEventType.keyDown.rawValue) |
                       (1 << CGEventType.keyUp.rawValue) |
                       (1 << CGEventType.flagsChanged.rawValue)
        
        eventTap = CGEvent.tapCreate(
            tap: .cgSessionEventTap,
            place: .headInsertEventTap,
            options: .listenOnly,
            eventsOfInterest: CGEventMask(eventMask),
            callback: { proxy, type, event, refcon in
                let monitor = Unmanaged<KeyboardMonitor>.fromOpaque(refcon!).takeUnretainedValue()
                return monitor.handleKeyboardEvent(proxy: proxy, type: type, event: event)
            },
            userInfo: Unmanaged.passUnretained(self).toOpaque()
        )
        
        guard let eventTap = eventTap else {
            print("无法创建键盘事件监听器")
            return
        }
        
        runLoopSource = CFMachPortCreateRunLoopSource(kCFAllocatorDefault, eventTap, 0)
        CFRunLoopAddSource(CFRunLoopGetCurrent(), runLoopSource, .commonModes)
        CGEvent.tapEnable(tap: eventTap, enable: true)
    }
    
    private func destroyEventTap() {
        if let eventTap = eventTap {
            CGEvent.tapEnable(tap: eventTap, enable: false)
            CFMachPortInvalidate(eventTap)
            self.eventTap = nil
        }
        
        if let runLoopSource = runLoopSource {
            CFRunLoopRemoveSource(CFRunLoopGetCurrent(), runLoopSource, .commonModes)
            self.runLoopSource = nil
        }
    }
    
    // MARK: - Event Handling
    private func handleKeyboardEvent(proxy: CGEventTapProxy, type: CGEventType, event: CGEvent) -> Unmanaged<CGEvent>? {
        switch type {
        case .keyDown:
            handleKeyDown(event: event)
        case .keyUp:
            handleKeyUp(event: event)
        case .flagsChanged:
            handleFlagsChanged(event: event)
        default:
            break
        }
        
        // 返回 nil 表示不修改事件，让它继续传递
        return nil
    }
    
    private func handleKeyDown(event: CGEvent) {
        let keyCode = event.getIntegerValueField(.keyboardEventKeycode)
        let currentTime = Date().timeIntervalSince1970
        
        lastKeyTime = currentTime
        
        // 通知按键事件
        delegate?.keyPressed(CGKeyCode(keyCode))
        
        // 检测打字状态
        if !isCurrentlyTyping {
            isCurrentlyTyping = true
            delegate?.typingStateDidChange(isTyping: true)
            print("开始打字")
        }
        
        // 重置或创建定时器
        typingTimer?.invalidate()
        typingTimer = Timer.scheduledTimer(withTimeInterval: typingTimeout, repeats: false) { [weak self] _ in
            self?.handleTypingTimeout()
        }
    }
    
    private func handleKeyUp(event: CGEvent) {
        // KeyUp 事件通常不需要特殊处理，但可以在这里添加逻辑
    }
    
    private func handleFlagsChanged(event: CGEvent) {
        // 处理修饰键变化（如 Caps Lock、Shift 等）
        let flags = event.flags
        
        if flags.contains(.maskAlphaShift) {
            // Caps Lock 被按下
            // 这可能会影响输入法状态检测
        }
    }
    
    private func handleTypingTimeout() {
        if isCurrentlyTyping {
            isCurrentlyTyping = false
            delegate?.typingStateDidChange(isTyping: false)
            print("停止打字")
        }
    }
    
    // MARK: - Permissions
    private func checkPermissions() -> Bool {
        // 检查输入监控权限
        let eventTapTest = CGEvent.tapCreate(
            tap: .cgSessionEventTap,
            place: .headInsertEventTap,
            options: .listenOnly,
            eventsOfInterest: 1 << CGEventType.keyDown.rawValue,
            callback: { _, _, _, _ in return nil },
            userInfo: nil
        )
        
        defer {
            // CFRelease is not needed in ARC
        }
        
        return eventTapTest != nil
    }
    
    // MARK: - Public Methods
    func setTypingTimeout(_ timeout: TimeInterval) {
        typingTimeout = max(0.5, timeout) // 最小超时时间 0.5 秒
    }
    
    var currentTypingState: Bool {
        return isCurrentlyTyping
    }
    
    func forceStopTyping() {
        typingTimer?.invalidate()
        handleTypingTimeout()
    }
    
    // MARK: - Key Code Helper
    static func keyCodeToString(_ keyCode: CGKeyCode) -> String? {
        // 简化的按键代码转字符串映射
        switch keyCode {
        case 49: return "Space"
        case 36: return "Return" 
        case 53: return "Escape"
        case 51: return "Delete"
        case 48: return "Tab"
        case 0...25: return String(Character(UnicodeScalar(Int(keyCode) + 97)!)) // a-z
        case 18...28: return String(keyCode - 18) // 1-9
        case 29: return "0"
        default: return "Key\(keyCode)"
        }
    }
}

// MARK: - Key Code Constants
extension CGKeyCode {
    static let space: CGKeyCode = 49
    static let returnKey: CGKeyCode = 36
    static let enter: CGKeyCode = 76
    static let backspace: CGKeyCode = 51
    static let delete: CGKeyCode = 117
    static let escape: CGKeyCode = 53
    static let tab: CGKeyCode = 48
    static let capsLock: CGKeyCode = 57
} 