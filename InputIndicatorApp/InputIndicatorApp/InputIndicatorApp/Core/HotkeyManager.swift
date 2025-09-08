import Foundation
import Carbon
import Cocoa
import OSLog

/// 全局快捷键管理器 - 处理系统级快捷键注册和响应
class HotkeyManager {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "HotkeyManager")
    
    // 回调闭包
    var onHotkeyPressed: ((HotkeyAction) -> Void)?
    
    // 快捷键注册表
    private var registeredHotkeys: [HotkeyAction: HotkeyRegistration] = [:]
    private var isMonitoring = false
    
    // Carbon Events
    private var eventHandlerRef: EventHandlerRef?
    private var eventTypeSpec = [
        EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: OSType(kEventHotKeyPressed))
    ]
    
    // 热键ID计数器
    private var nextHotkeyID: UInt32 = 1000
    
    // MARK: - Internal Types
    private struct HotkeyRegistration {
        let id: UInt32
        let keyCombo: KeyCombo
        let action: HotkeyAction
        var eventHotKeyRef: EventHotKeyRef?
    }
    
    // MARK: - Public Methods
    func startMonitoring() {
        guard !isMonitoring else {
            logger.warning("快捷键监听已经在运行")
            return
        }
        
        logger.info("开始快捷键监听")
        
        // 设置 Carbon Events 处理器
        setupCarbonEventsHandler()
        
        // 注册默认快捷键
        registerDefaultHotkeys()
        
        isMonitoring = true
        logger.info("快捷键监听启动成功")
    }
    
    func stopMonitoring() {
        guard isMonitoring else { return }
        
        logger.info("停止快捷键监听")
        
        // 注销所有快捷键
        unregisterAllHotkeys()
        
        // 移除事件处理器
        if let handlerRef = eventHandlerRef {
            RemoveEventHandler(handlerRef)
            eventHandlerRef = nil
        }
        
        isMonitoring = false
        logger.info("快捷键监听停止完成")
    }
    
    func updateHotkeys(_ hotkeys: [HotkeyAction: KeyCombo]) {
        logger.info("更新快捷键配置")
        
        // 先注销现有快捷键
        unregisterAllHotkeys()
        
        // 注册新快捷键
        for (action, keyCombo) in hotkeys {
            let _ = registerHotkey(action: action, keyCombo: keyCombo)
        }
    }
    
    func registerHotkey(action: HotkeyAction, keyCombo: KeyCombo) -> Bool {
        logger.info("注册快捷键: \(action.displayName) = \(keyCombo.displayString)")
        
        let hotkeyID = nextHotkeyID
        nextHotkeyID += 1
        
        var eventHotKeyRef: EventHotKeyRef?
        let status = RegisterEventHotKey(
            UInt32(keyCombo.keyCode),
            keyCombo.carbonModifiers,
            EventHotKeyID(signature: fourCharCodeFrom("INPT"), id: hotkeyID),
            GetEventDispatcherTarget(),
            0,
            &eventHotKeyRef
        )
        
        if status == noErr {
            let registration = HotkeyRegistration(
                id: hotkeyID,
                keyCombo: keyCombo,
                action: action,
                eventHotKeyRef: eventHotKeyRef
            )
            registeredHotkeys[action] = registration
            logger.info("快捷键注册成功: \(action.displayName)")
            return true
        } else {
            logger.error("快捷键注册失败: \(action.displayName), 错误码: \(status)")
            return false
        }
    }
    
    func unregisterHotkey(action: HotkeyAction) {
        guard let registration = registeredHotkeys[action] else { return }
        
        if let eventHotKeyRef = registration.eventHotKeyRef {
            UnregisterEventHotKey(eventHotKeyRef)
        }
        
        registeredHotkeys.removeValue(forKey: action)
        logger.info("快捷键注销成功: \(action.displayName)")
    }
    
    func isHotkeyRegistered(action: HotkeyAction) -> Bool {
        return registeredHotkeys[action] != nil
    }
    
    func getRegisteredKeyCombo(for action: HotkeyAction) -> KeyCombo? {
        return registeredHotkeys[action]?.keyCombo
    }
    
    // MARK: - Private Methods
    private func setupCarbonEventsHandler() {
        let callback: EventHandlerProcPtr = { (nextHandler, theEvent, userData) -> OSStatus in
            guard let userData = userData else { return noErr }
            
            let manager = Unmanaged<HotkeyManager>.fromOpaque(userData).takeUnretainedValue()
            return manager.handleHotkeyEvent(nextHandler, theEvent)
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
            logger.error("Carbon Events 处理器安装失败: \(status)")
        } else {
            logger.info("Carbon Events 处理器设置成功")
        }
    }
    
    private func handleHotkeyEvent(_ nextHandler: EventHandlerCallRef?, _ event: EventRef?) -> OSStatus {
        guard let event = event else { return noErr }
        
        // 获取热键ID
        var hotkeyID = EventHotKeyID()
        let status = GetEventParameter(
            event,
            OSType(kEventParamDirectObject),
            OSType(typeEventHotKeyID),
            nil,
            MemoryLayout<EventHotKeyID>.size,
            nil,
            &hotkeyID
        )
        
        guard status == noErr else {
            logger.error("无法获取热键ID: \(status)")
            return noErr
        }
        
        // 查找对应的动作
        if let action = findActionForHotkeyID(hotkeyID.id) {
            logger.debug("触发快捷键: \(action.displayName)")
            DispatchQueue.main.async { [weak self] in
                self?.onHotkeyPressed?(action)
            }
        }
        
        return noErr
    }
    
    private func findActionForHotkeyID(_ id: UInt32) -> HotkeyAction? {
        return registeredHotkeys.first { $0.value.id == id }?.key
    }
    
    private func registerDefaultHotkeys() {
        for action in HotkeyAction.allCases {
            let _ = registerHotkey(action: action, keyCombo: action.defaultKeyCombo)
        }
    }
    
    private func unregisterAllHotkeys() {
        for (action, _) in registeredHotkeys {
            unregisterHotkey(action: action)
        }
    }
    
    private func fourCharCodeFrom(_ string: String) -> FourCharCode {
        let data = string.data(using: .utf8) ?? Data()
        let bytes = data.prefix(4).map { $0 }
        
        if bytes.count == 4 {
            return FourCharCode(
                UInt32(bytes[0]) << 24 |
                UInt32(bytes[1]) << 16 |
                UInt32(bytes[2]) << 8 |
                UInt32(bytes[3])
            )
        }
        
        return FourCharCode(0x494E5054) // 'INPT'
    }
}

// MARK: - Key Code Utilities
extension HotkeyManager {
    
    /// 将按键码转换为显示字符串
    static func keyCodeToDisplayString(_ keyCode: UInt16) -> String {
        let keyCodeMap: [UInt16: String] = [
            // 字母键
            0: "A", 1: "S", 2: "D", 3: "F", 4: "H", 5: "G", 6: "Z", 7: "X",
            8: "C", 9: "V", 11: "B", 12: "Q", 13: "W", 14: "E", 15: "R",
            16: "Y", 17: "T", 18: "1", 19: "2", 20: "3", 21: "4", 22: "6",
            23: "5", 24: "=", 25: "9", 26: "7", 27: "-", 28: "8", 29: "0",
            30: "]", 31: "O", 32: "U", 33: "[", 34: "I", 35: "P", 37: "L",
            38: "J", 39: "'", 40: "K", 41: ";", 42: "\\", 43: ",", 44: "/",
            45: "N", 46: "M", 47: ".",
            
            // 特殊键
            36: "Return", 48: "Tab", 49: "Space", 51: "Delete", 53: "Escape",
            55: "Command", 56: "Shift", 57: "Caps Lock", 58: "Option", 59: "Control",
            60: "Right Shift", 61: "Right Option", 62: "Right Control",
            
            // 功能键
            96: "F5", 97: "F6", 98: "F7", 99: "F3", 100: "F8", 101: "F9",
            103: "F11", 109: "F10", 111: "F12", 105: "F13", 107: "F14", 113: "F15",
            122: "F1", 120: "F2", 118: "F4",
            
            // 方向键
            123: "←", 124: "→", 125: "↓", 126: "↑",
            
            // 数字键盘
            82: "0", 83: "1", 84: "2", 85: "3", 86: "4", 87: "5", 88: "6",
            89: "7", 91: "8", 92: "9"
        ]
        
        return keyCodeMap[keyCode] ?? "Key\(keyCode)"
    }
    
    /// 检查快捷键是否与系统快捷键冲突
    static func isSystemHotkey(_ keyCombo: KeyCombo) -> Bool {
        // 检查常见的系统快捷键
        let systemHotkeys: [(keyCode: UInt16, modifiers: Set<KeyCombo.ModifierKey>)] = [
            (49, [.command]), // Cmd+Space (Spotlight)
            (47, [.command]), // Cmd+. (Cancel)
            (53, []),         // Escape
            (36, [.command]), // Cmd+Return
        ]
        
        return systemHotkeys.contains { hotkey in
            hotkey.keyCode == keyCombo.keyCode && hotkey.modifiers == keyCombo.modifiers
        }
    }
}