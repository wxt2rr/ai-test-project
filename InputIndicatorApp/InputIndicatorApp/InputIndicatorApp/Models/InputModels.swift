import Foundation
import Cocoa
import Carbon

// MARK: - 输入法类型
enum InputMethod: Equatable, Codable, Hashable {
    case english
    case englishUppercase
    case chinese(ChineseInputType)
    case other(String, String) // (identifier, displayName)
    
    // 中文输入法类型
    enum ChineseInputType: String, Codable, CaseIterable, Hashable {
        case pinyin = "拼音"
        case wubi = "五笔"
        case shuangpin = "双拼"
        case zhuyin = "注音"
        case cangjie = "仓颉"
        case other = "其他"
    }
    
    // 显示文本
    var displayText: String {
        switch self {
        case .english:
            return "🔤 EN"
        case .englishUppercase:
            return "🔠 EN"
        case .chinese(let type):
            return "🈲 \(type.rawValue)"
        case .other(_, let displayName):
            return "🌐 \(displayName)"
        }
    }
    
    // 显示颜色
    var color: NSColor {
        switch self {
        case .english:
            return NSColor.systemGreen
        case .englishUppercase:
            return NSColor.systemYellow
        case .chinese:
            return NSColor.systemOrange
        case .other:
            return NSColor.systemBlue
        }
    }
    
    // 简短标识
    var identifier: String {
        switch self {
        case .english:
            return "en"
        case .englishUppercase:
            return "en_caps"
        case .chinese(let type):
            return "zh_\(type.rawValue)"
        case .other(let id, _):
            return id
        }
    }
    
    // 实现 Hashable 协议
    func hash(into hasher: inout Hasher) {
        hasher.combine(identifier)
    }
    
    // 从系统输入源创建
    static func from(inputSource: TISInputSource) -> InputMethod {
        let sourceID = TISGetInputSourceProperty(inputSource, kTISPropertyInputSourceID)
        let localizedName = TISGetInputSourceProperty(inputSource, kTISPropertyLocalizedName)
        
        guard let sourceIDCF = sourceID?.assumingMemoryBound(to: CFString.self).pointee,
              let localizedNameCF = localizedName?.assumingMemoryBound(to: CFString.self).pointee else {
            return .english
        }
        
        let sourceIDString = sourceIDCF as String
        let displayName = localizedNameCF as String
        
        // 检查是否为英文输入法
        if sourceIDString.contains("ABC") || sourceIDString.contains("US") {
            // 检查大写锁定状态
            let capsLockState = CGEventSource.flagsState(.hidSystemState)
            if capsLockState.contains(.maskAlphaShift) {
                return .englishUppercase
            } else {
                return .english
            }
        }
        
        // 检查是否为中文输入法
        if sourceIDString.contains("Chinese") || sourceIDString.contains("Pinyin") || displayName.contains("中文") {
            let chineseType: ChineseInputType
            if sourceIDString.contains("Pinyin") || displayName.contains("拼音") {
                chineseType = .pinyin
            } else if sourceIDString.contains("Wubi") || displayName.contains("五笔") {
                chineseType = .wubi
            } else if displayName.contains("双拼") {
                chineseType = .shuangpin
            } else if displayName.contains("注音") {
                chineseType = .zhuyin
            } else if displayName.contains("仓颉") {
                chineseType = .cangjie
            } else {
                chineseType = .other
            }
            return .chinese(chineseType)
        }
        
        return .other(sourceIDString, displayName)
    }
}

// MARK: - 快捷键动作
enum HotkeyAction: String, Codable, CaseIterable {
    case toggleInputMethod = "toggle_input_method"
    case forceShowIndicator = "force_show_indicator"
    case forceHideIndicator = "force_hide_indicator"
    case showPreferences = "show_preferences"
    
    var displayName: String {
        switch self {
        case .toggleInputMethod:
            return "切换输入法"
        case .forceShowIndicator:
            return "显示指示器"
        case .forceHideIndicator:
            return "隐藏指示器"
        case .showPreferences:
            return "显示偏好设置"
        }
    }
    
    var defaultKeyCombo: KeyCombo {
        switch self {
        case .toggleInputMethod:
            return KeyCombo(keyCode: 49, modifiers: [.command]) // Cmd+Space
        case .forceShowIndicator:
            return KeyCombo(keyCode: 34, modifiers: [.command, .shift]) // Cmd+Shift+I
        case .forceHideIndicator:
            return KeyCombo(keyCode: 53, modifiers: []) // Escape
        case .showPreferences:
            return KeyCombo(keyCode: 45, modifiers: [.command]) // Cmd+N
        }
    }
}

// MARK: - 按键组合
struct KeyCombo: Codable, Equatable {
    let keyCode: UInt16
    let modifiers: Set<ModifierKey>
    
    enum ModifierKey: String, Codable, CaseIterable {
        case command = "cmd"
        case option = "opt"
        case control = "ctrl"
        case shift = "shift"
        case function = "fn"
        
        var carbonFlag: UInt32 {
            switch self {
            case .command: return UInt32(cmdKey)
            case .option: return UInt32(optionKey)
            case .control: return UInt32(controlKey)
            case .shift: return UInt32(shiftKey)
            case .function: return UInt32(rightControlKey)
            }
        }
        
        var displaySymbol: String {
            switch self {
            case .command: return "⌘"
            case .option: return "⌥"
            case .control: return "⌃"
            case .shift: return "⇧"
            case .function: return "fn"
            }
        }
    }
    
    var carbonModifiers: UInt32 {
        return modifiers.reduce(0) { result, modifier in
            result | modifier.carbonFlag
        }
    }
    
    var displayString: String {
        let modifierString = modifiers
            .sorted { $0.rawValue < $1.rawValue }
            .map { $0.displaySymbol }
            .joined()
        
        let keyString = keyCodeToString(keyCode)
        return modifierString + keyString
    }
    
    private func keyCodeToString(_ keyCode: UInt16) -> String {
        // 简化的键码转换，实际应用中需要更完整的映射
        switch keyCode {
        case 49: return "Space"
        case 53: return "Esc"
        case 36: return "Enter"
        case 48: return "Tab"
        case 34: return "I"
        case 45: return "N"
        default: return "Key\(keyCode)"
        }
    }
}

// MARK: - 应用偏好设置
struct AppPreferences: Codable {
    var hotkeys: [HotkeyAction: KeyCombo]
    var appearance: AppearanceSettings
    var timing: TimingSettings
    var general: GeneralSettings
    
    static let defaultPreferences = AppPreferences(
        hotkeys: Dictionary(uniqueKeysWithValues: HotkeyAction.allCases.map { ($0, $0.defaultKeyCombo) }),
        appearance: AppearanceSettings.default,
        timing: TimingSettings.default,
        general: GeneralSettings.default
    )
}

struct AppearanceSettings: Codable {
    var indicatorSize: IndicatorSize
    var cornerRadius: CGFloat
    var transparency: CGFloat
    var colorScheme: ColorScheme
    var followSystemAppearance: Bool
    // 移除 NSColor 字典，因为 NSColor 不可序列化
    
    enum IndicatorSize: String, Codable, CaseIterable {
        case small = "small"
        case medium = "medium"
        case large = "large"
        
        var dimensions: CGSize {
            switch self {
            case .small: return CGSize(width: 60, height: 20)
            case .medium: return CGSize(width: 80, height: 28)
            case .large: return CGSize(width: 100, height: 36)
            }
        }
    }
    
    enum ColorScheme: String, Codable, CaseIterable {
        case auto = "auto"
        case light = "light"
        case dark = "dark"
        case custom = "custom"
    }
    
    static let `default` = AppearanceSettings(
        indicatorSize: .medium,
        cornerRadius: 8.0,
        transparency: 0.85,
        colorScheme: .auto,
        followSystemAppearance: true
    )
}

struct TimingSettings: Codable {
    var inputPauseThreshold: TimeInterval // 停止输入多久后显示
    var autoHideDelay: TimeInterval // 自动隐藏延迟
    var animationDuration: TimeInterval // 动画持续时间
    var typingDetectionInterval: TimeInterval // 输入检测间隔
    
    static let `default` = TimingSettings(
        inputPauseThreshold: 3.0,
        autoHideDelay: 2.0,
        animationDuration: 0.2,
        typingDetectionInterval: 0.5
    )
}

struct GeneralSettings: Codable {
    var startAtLogin: Bool
    var enableLogging: Bool
    var excludedApplications: Set<String>
    var enableOnlyForSpecificApps: Bool
    var includedApplications: Set<String>
    
    static let `default` = GeneralSettings(
        startAtLogin: false,
        enableLogging: false,
        excludedApplications: [],
        enableOnlyForSpecificApps: false,
        includedApplications: []
    )
}

// MARK: - StatusMenu Delegate
protocol StatusMenuDelegate: AnyObject {
    func didSelectShowPreferences()
    func didSelectQuit()
    func didSelectToggleEnabled()
}