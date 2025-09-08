import Cocoa
import Foundation

class Settings {
    
    // MARK: - Singleton
    static let shared = Settings()
    
    private let userDefaults = UserDefaults.standard
    
    private init() {
        registerDefaults()
    }
    
    // MARK: - Keys
    private struct Keys {
        static let hideWhenTyping = "hideWhenTyping"
        static let indicatorPosition = "indicatorPosition"
        static let offsetDistance = "offsetDistance"
        static let cursorUpdateInterval = "cursorUpdateInterval"
        static let typingTimeout = "typingTimeout"
        static let animationDuration = "animationDuration"
        
        // 外观设置
        static let iconSize = "iconSize"
        static let textSize = "textSize"
        static let cornerRadius = "cornerRadius"
        static let padding = "padding"
        static let backgroundAlpha = "backgroundAlpha"
        static let showShadow = "showShadow"
        
        // 颜色设置
        static let chineseTextColorData = "chineseTextColorData"
        static let englishTextColorData = "englishTextColorData"
        static let capsLockTextColorData = "capsLockTextColorData"
        
        // 材质设置
        static let chineseMaterialRaw = "chineseMaterialRaw"
        static let englishMaterialRaw = "englishMaterialRaw"
        static let capsLockMaterialRaw = "capsLockMaterialRaw"
        
        // 启动设置
        static let launchAtLogin = "launchAtLogin"
        static let enabledAtLaunch = "enabledAtLaunch"
    }
    
    // MARK: - Default Values
    private func registerDefaults() {
        let defaults: [String: Any] = [
            Keys.hideWhenTyping: true,
            Keys.indicatorPosition: IndicatorPosition.above.rawValue,
            Keys.offsetDistance: 10.0,
            Keys.cursorUpdateInterval: 0.1,
            Keys.typingTimeout: 2.0,
            Keys.animationDuration: 0.2,
            
            Keys.iconSize: 16.0,
            Keys.textSize: 14.0,
            Keys.cornerRadius: 8.0,
            Keys.padding: 8.0,
            Keys.backgroundAlpha: 0.9,
            Keys.showShadow: true,
            
            Keys.chineseMaterialRaw: NSVisualEffectView.Material.hudWindow.rawValue,
            Keys.englishMaterialRaw: NSVisualEffectView.Material.hudWindow.rawValue,
            Keys.capsLockMaterialRaw: NSVisualEffectView.Material.hudWindow.rawValue,
            
            Keys.launchAtLogin: false,
            Keys.enabledAtLaunch: true
        ]
        
        userDefaults.register(defaults: defaults)
        
        // 注册默认颜色
        setDefaultColors()
    }
    
    private func setDefaultColors() {
        if userDefaults.data(forKey: Keys.chineseTextColorData) == nil {
            chineseTextColor = NSColor.systemBlue
        }
        if userDefaults.data(forKey: Keys.englishTextColorData) == nil {
            englishTextColor = NSColor.labelColor
        }
        if userDefaults.data(forKey: Keys.capsLockTextColorData) == nil {
            capsLockTextColor = NSColor.systemOrange
        }
    }
    
    // MARK: - Behavior Settings
    var hideWhenTyping: Bool {
        get { userDefaults.bool(forKey: Keys.hideWhenTyping) }
        set { 
            userDefaults.set(newValue, forKey: Keys.hideWhenTyping)
            notifySettingsChanged()
        }
    }
    
    var indicatorPosition: IndicatorPosition {
        get {
            let rawValue = userDefaults.string(forKey: Keys.indicatorPosition) ?? IndicatorPosition.above.rawValue
            return IndicatorPosition(rawValue: rawValue) ?? .above
        }
        set {
            userDefaults.set(newValue.rawValue, forKey: Keys.indicatorPosition)
            notifySettingsChanged()
        }
    }
    
    var offsetDistance: CGFloat {
        get { CGFloat(userDefaults.double(forKey: Keys.offsetDistance)) }
        set {
            userDefaults.set(Double(newValue), forKey: Keys.offsetDistance)
            notifySettingsChanged()
        }
    }
    
    var cursorUpdateInterval: TimeInterval {
        get { userDefaults.double(forKey: Keys.cursorUpdateInterval) }
        set {
            userDefaults.set(newValue, forKey: Keys.cursorUpdateInterval)
            notifySettingsChanged()
        }
    }
    
    var typingTimeout: TimeInterval {
        get { userDefaults.double(forKey: Keys.typingTimeout) }
        set {
            userDefaults.set(newValue, forKey: Keys.typingTimeout)
            notifySettingsChanged()
        }
    }
    
    var animationDuration: TimeInterval {
        get { userDefaults.double(forKey: Keys.animationDuration) }
        set {
            userDefaults.set(newValue, forKey: Keys.animationDuration)
            notifySettingsChanged()
        }
    }
    
    // MARK: - Appearance Settings
    var iconSize: CGFloat {
        get { CGFloat(userDefaults.double(forKey: Keys.iconSize)) }
        set {
            userDefaults.set(Double(newValue), forKey: Keys.iconSize)
            notifySettingsChanged()
        }
    }
    
    var textSize: CGFloat {
        get { CGFloat(userDefaults.double(forKey: Keys.textSize)) }
        set {
            userDefaults.set(Double(newValue), forKey: Keys.textSize)
            notifySettingsChanged()
        }
    }
    
    var cornerRadius: CGFloat {
        get { CGFloat(userDefaults.double(forKey: Keys.cornerRadius)) }
        set {
            userDefaults.set(Double(newValue), forKey: Keys.cornerRadius)
            notifySettingsChanged()
        }
    }
    
    var padding: CGFloat {
        get { CGFloat(userDefaults.double(forKey: Keys.padding)) }
        set {
            userDefaults.set(Double(newValue), forKey: Keys.padding)
            notifySettingsChanged()
        }
    }
    
    var backgroundAlpha: CGFloat {
        get { CGFloat(userDefaults.double(forKey: Keys.backgroundAlpha)) }
        set {
            userDefaults.set(Double(newValue), forKey: Keys.backgroundAlpha)
            notifySettingsChanged()
        }
    }
    
    var showShadow: Bool {
        get { userDefaults.bool(forKey: Keys.showShadow) }
        set {
            userDefaults.set(newValue, forKey: Keys.showShadow)
            notifySettingsChanged()
        }
    }
    
    // MARK: - Color Settings
    var chineseTextColor: NSColor {
        get {
            guard let data = userDefaults.data(forKey: Keys.chineseTextColorData),
                  let color = try? NSKeyedUnarchiver.unarchivedObject(ofClass: NSColor.self, from: data) else {
                return NSColor.systemBlue
            }
            return color
        }
        set {
            if let data = try? NSKeyedArchiver.archivedData(withRootObject: newValue, requiringSecureCoding: true) {
                userDefaults.set(data, forKey: Keys.chineseTextColorData)
                notifySettingsChanged()
            }
        }
    }
    
    var englishTextColor: NSColor {
        get {
            guard let data = userDefaults.data(forKey: Keys.englishTextColorData),
                  let color = try? NSKeyedUnarchiver.unarchivedObject(ofClass: NSColor.self, from: data) else {
                return NSColor.labelColor
            }
            return color
        }
        set {
            if let data = try? NSKeyedArchiver.archivedData(withRootObject: newValue, requiringSecureCoding: true) {
                userDefaults.set(data, forKey: Keys.englishTextColorData)
                notifySettingsChanged()
            }
        }
    }
    
    var capsLockTextColor: NSColor {
        get {
            guard let data = userDefaults.data(forKey: Keys.capsLockTextColorData),
                  let color = try? NSKeyedUnarchiver.unarchivedObject(ofClass: NSColor.self, from: data) else {
                return NSColor.systemOrange
            }
            return color
        }
        set {
            if let data = try? NSKeyedArchiver.archivedData(withRootObject: newValue, requiringSecureCoding: true) {
                userDefaults.set(data, forKey: Keys.capsLockTextColorData)
                notifySettingsChanged()
            }
        }
    }
    
    // MARK: - Material Settings
    var chineseMaterial: NSVisualEffectView.Material {
        get {
            let rawValue = userDefaults.integer(forKey: Keys.chineseMaterialRaw)
            return NSVisualEffectView.Material(rawValue: rawValue) ?? .hudWindow
        }
        set {
            userDefaults.set(newValue.rawValue, forKey: Keys.chineseMaterialRaw)
            notifySettingsChanged()
        }
    }
    
    var englishMaterial: NSVisualEffectView.Material {
        get {
            let rawValue = userDefaults.integer(forKey: Keys.englishMaterialRaw)
            return NSVisualEffectView.Material(rawValue: rawValue) ?? .hudWindow
        }
        set {
            userDefaults.set(newValue.rawValue, forKey: Keys.englishMaterialRaw)
            notifySettingsChanged()
        }
    }
    
    var capsLockMaterial: NSVisualEffectView.Material {
        get {
            let rawValue = userDefaults.integer(forKey: Keys.capsLockMaterialRaw)
            return NSVisualEffectView.Material(rawValue: rawValue) ?? .hudWindow
        }
        set {
            userDefaults.set(newValue.rawValue, forKey: Keys.capsLockMaterialRaw)
            notifySettingsChanged()
        }
    }
    
    // MARK: - Launch Settings
    var launchAtLogin: Bool {
        get { userDefaults.bool(forKey: Keys.launchAtLogin) }
        set {
            userDefaults.set(newValue, forKey: Keys.launchAtLogin)
            updateLaunchAtLoginStatus(newValue)
            notifySettingsChanged()
        }
    }
    
    var enabledAtLaunch: Bool {
        get { userDefaults.bool(forKey: Keys.enabledAtLaunch) }
        set {
            userDefaults.set(newValue, forKey: Keys.enabledAtLaunch)
            notifySettingsChanged()
        }
    }
    
    // MARK: - Utility Methods
    private func notifySettingsChanged() {
        NotificationCenter.default.post(name: .settingsChanged, object: nil)
    }
    
    private func updateLaunchAtLoginStatus(_ enabled: Bool) {
        // TODO: 实现启动项管理
        // 这里需要使用 ServiceManagement 框架来管理登录启动项
        print("更新启动项状态: \(enabled)")
    }
    
    func resetToDefaults() {
        let keys = [
            Keys.hideWhenTyping, Keys.indicatorPosition, Keys.offsetDistance,
            Keys.cursorUpdateInterval, Keys.typingTimeout, Keys.animationDuration,
            Keys.iconSize, Keys.textSize, Keys.cornerRadius, Keys.padding,
            Keys.backgroundAlpha, Keys.showShadow,
            Keys.chineseTextColorData, Keys.englishTextColorData, Keys.capsLockTextColorData,
            Keys.chineseMaterialRaw, Keys.englishMaterialRaw, Keys.capsLockMaterialRaw,
            Keys.enabledAtLaunch
        ]
        
        for key in keys {
            userDefaults.removeObject(forKey: key)
        }
        
        setDefaultColors()
        notifySettingsChanged()
        
        print("设置已重置为默认值")
    }
    
    func exportSettings() -> [String: Any] {
        let keys = [
            Keys.hideWhenTyping, Keys.indicatorPosition, Keys.offsetDistance,
            Keys.cursorUpdateInterval, Keys.typingTimeout, Keys.animationDuration,
            Keys.iconSize, Keys.textSize, Keys.cornerRadius, Keys.padding,
            Keys.backgroundAlpha, Keys.showShadow,
            Keys.chineseTextColorData, Keys.englishTextColorData, Keys.capsLockTextColorData,
            Keys.chineseMaterialRaw, Keys.englishMaterialRaw, Keys.capsLockMaterialRaw,
            Keys.enabledAtLaunch
        ]
        
        var settings: [String: Any] = [:]
        for key in keys {
            settings[key] = userDefaults.object(forKey: key)
        }
        
        return settings
    }
    
    func importSettings(_ settings: [String: Any]) {
        for (key, value) in settings {
            userDefaults.set(value, forKey: key)
        }
        
        notifySettingsChanged()
        print("设置已导入")
    }
} 