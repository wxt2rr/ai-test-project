import Cocoa
import Carbon

class ShortcutManager {
    
    // MARK: - Properties
    static let shared = ShortcutManager()
    
    private var registeredShortcuts: [String: EventHotKeyRef] = [:]
    private var shortcutCallbacks: [String: () -> Void] = [:]
    
    private init() {
        setupEventHandler()
    }
    
    deinit {
        unregisterAllShortcuts()
    }
    
    // MARK: - Event Handler
    private func setupEventHandler() {
        // 安装事件处理器
        var eventHandler: EventHandlerRef?
        var eventSpec = EventTypeSpec(eventClass: OSType(kEventClassKeyboard),
                                    eventKind: OSType(kEventHotKeyPressed))
        
        InstallEventHandler(GetEventDispatcherTarget(),
                          { (handlerRef, eventRef, userData) -> OSStatus in
                            return ShortcutManager.shared.handleHotKeyEvent(eventRef!)
                          },
                          1,
                          &eventSpec,
                          nil,
                          &eventHandler)
    }
    
    private func handleHotKeyEvent(_ event: EventRef) -> OSStatus {
        var hotKeyID = EventHotKeyID()
        let result = GetEventParameter(event,
                                     EventParamName(kEventParamDirectObject),
                                     EventParamType(typeEventHotKeyID),
                                     nil,
                                     MemoryLayout<EventHotKeyID>.size,
                                     nil,
                                     &hotKeyID)
        
        if result == noErr {
            let shortcutKey = String(hotKeyID.id)
            if let callback = shortcutCallbacks[shortcutKey] {
                DispatchQueue.main.async {
                    callback()
                }
            }
        }
        
        return noErr
    }
    
    // MARK: - Shortcut Registration
    func registerShortcut(identifier: String,
                         keyCode: UInt32,
                         modifiers: UInt32,
                         callback: @escaping () -> Void) -> Bool {
        
        // 先取消注册同名快捷键
        unregisterShortcut(identifier: identifier)
        
        let hotKeyID = EventHotKeyID(signature: OSType(0x4B657953), // 'KeyS'
                                   id: UInt32(identifier.hashValue))
        
        var hotKeyRef: EventHotKeyRef?
        let result = RegisterEventHotKey(keyCode,
                                       modifiers,
                                       hotKeyID,
                                       GetEventDispatcherTarget(),
                                       0,
                                       &hotKeyRef)
        
        if result == noErr, let hotKey = hotKeyRef {
            registeredShortcuts[identifier] = hotKey
            shortcutCallbacks[String(hotKeyID.id)] = callback
            print("已注册快捷键: \(identifier)")
            return true
        } else {
            print("注册快捷键失败: \(identifier), 错误码: \(result)")
            return false
        }
    }
    
    func unregisterShortcut(identifier: String) {
        if let hotKeyRef = registeredShortcuts[identifier] {
            UnregisterEventHotKey(hotKeyRef)
            registeredShortcuts.removeValue(forKey: identifier)
            
            // 移除回调
            let hotKeyID = EventHotKeyID(signature: OSType(0x4B657953),
                                       id: UInt32(identifier.hashValue))
            shortcutCallbacks.removeValue(forKey: String(hotKeyID.id))
            
            print("已取消注册快捷键: \(identifier)")
        }
    }
    
    func unregisterAllShortcuts() {
        for (identifier, _) in registeredShortcuts {
            unregisterShortcut(identifier: identifier)
        }
    }
    
    // MARK: - Predefined Shortcuts
    func registerDefaultShortcuts() {
        // 注册默认快捷键 - 可以在设置中自定义
        
        // Cmd + Shift + I: 切换指示器开关
        _ = registerShortcut(identifier: "toggle_indicator",
                            keyCode: 34, // I key
                            modifiers: UInt32(cmdKey | shiftKey)) {
            NotificationCenter.default.post(name: .toggleIndicatorShortcut, object: nil)
        }
        
        // Cmd + Shift + Space: 手动切换输入法（如果支持）
        _ = registerShortcut(identifier: "switch_input_method",
                            keyCode: 49, // Space key  
                            modifiers: UInt32(cmdKey | shiftKey)) {
            NotificationCenter.default.post(name: .switchInputMethodShortcut, object: nil)
        }
    }
    
    // MARK: - Key Code Helper
    static func keyCodeFromString(_ keyString: String) -> UInt32? {
        let keyMap: [String: UInt32] = [
            "A": 0, "B": 11, "C": 8, "D": 2, "E": 14, "F": 3, "G": 5,
            "H": 4, "I": 34, "J": 38, "K": 40, "L": 37, "M": 46, "N": 45,
            "O": 31, "P": 35, "Q": 12, "R": 15, "S": 1, "T": 17, "U": 32,
            "V": 9, "W": 13, "X": 7, "Y": 16, "Z": 6,
            
            "0": 29, "1": 18, "2": 19, "3": 20, "4": 21, "5": 23,
            "6": 22, "7": 26, "8": 28, "9": 25,
            
            "Space": 49, "Return": 36, "Enter": 76, "Delete": 51,
            "Tab": 48, "Escape": 53,
            
            "F1": 122, "F2": 120, "F3": 99, "F4": 118, "F5": 96,
            "F6": 97, "F7": 98, "F8": 100, "F9": 101, "F10": 109,
            "F11": 103, "F12": 111
        ]
        
        return keyMap[keyString.uppercased()]
    }
    
    static func modifierFromStrings(_ modifiers: [String]) -> UInt32 {
        var modifierMask: UInt32 = 0
        
        for modifier in modifiers {
            switch modifier.lowercased() {
            case "cmd", "command":
                modifierMask |= UInt32(cmdKey)
            case "shift":
                modifierMask |= UInt32(shiftKey)
            case "alt", "option":
                modifierMask |= UInt32(optionKey)
            case "ctrl", "control":
                modifierMask |= UInt32(controlKey)
            default:
                break
            }
        }
        
        return modifierMask
    }
}

// MARK: - Shortcut Configuration
struct ShortcutConfiguration {
    let identifier: String
    let displayName: String
    let keyCode: UInt32
    let modifiers: UInt32
    let callback: () -> Void
    
    var description: String {
        var modifierStrings: [String] = []
        
        if modifiers & UInt32(cmdKey) != 0 {
            modifierStrings.append("⌘")
        }
        if modifiers & UInt32(shiftKey) != 0 {
            modifierStrings.append("⇧")
        }
        if modifiers & UInt32(optionKey) != 0 {
            modifierStrings.append("⌥")
        }
        if modifiers & UInt32(controlKey) != 0 {
            modifierStrings.append("⌃")
        }
        
        let keyName = keyCodeToDisplayName(keyCode)
        return modifierStrings.joined() + keyName
    }
    
    private func keyCodeToDisplayName(_ keyCode: UInt32) -> String {
        // 简化的按键名称转换
        switch keyCode {
        case 49: return "Space"
        case 36: return "Return"
        case 53: return "Escape"
        case 34: return "I"
        default: return "Key\(keyCode)"
        }
    }
}

// MARK: - Notifications
extension Notification.Name {
    static let toggleIndicatorShortcut = Notification.Name("toggleIndicatorShortcut")
    static let switchInputMethodShortcut = Notification.Name("switchInputMethodShortcut")
} 