import Foundation
import OSLog

/// 偏好设置管理器 - 处理用户配置的存储和加载
class PreferencesManager: ObservableObject {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "PreferencesManager")
    
    // 发布属性
    @Published var currentPreferences: AppPreferences {
        didSet {
            savePreferences()
            onPreferencesChanged?()
        }
    }
    
    // 回调闭包
    var onPreferencesChanged: (() -> Void)?
    
    // UserDefaults 键
    private let preferencesKey = "AppPreferences"
    
    // MARK: - Initialization
    init() {
        currentPreferences = Self.loadPreferences()
        logger.info("偏好设置管理器初始化完成")
    }
    
    // MARK: - Public Methods
    func updateHotkey(for action: HotkeyAction, keyCombo: KeyCombo) {
        logger.info("更新快捷键: \(action.displayName) = \(keyCombo.displayString)")
        currentPreferences.hotkeys[action] = keyCombo
    }
    
    func updateAppearance(_ settings: AppearanceSettings) {
        logger.info("更新外观设置")
        currentPreferences.appearance = settings
    }
    
    func updateTiming(_ settings: TimingSettings) {
        logger.info("更新时间设置")
        currentPreferences.timing = settings
    }
    
    func updateGeneral(_ settings: GeneralSettings) {
        logger.info("更新常规设置")
        currentPreferences.general = settings
    }
    
    func resetToDefaults() {
        logger.info("重置为默认设置")
        currentPreferences = AppPreferences.defaultPreferences
    }
    
    func exportPreferences() -> Data? {
        do {
            let data = try JSONEncoder().encode(currentPreferences)
            logger.info("偏好设置导出成功")
            return data
        } catch {
            logger.error("偏好设置导出失败: \(error.localizedDescription)")
            return nil
        }
    }
    
    func importPreferences(from data: Data) -> Bool {
        do {
            let preferences = try JSONDecoder().decode(AppPreferences.self, from: data)
            currentPreferences = preferences
            logger.info("偏好设置导入成功")
            return true
        } catch {
            logger.error("偏好设置导入失败: \(error.localizedDescription)")
            return false
        }
    }
    
    // MARK: - Private Methods
    private static func loadPreferences() -> AppPreferences {
        guard let data = UserDefaults.standard.data(forKey: "AppPreferences"),
              let preferences = try? JSONDecoder().decode(AppPreferences.self, from: data) else {
            return AppPreferences.defaultPreferences
        }
        return preferences
    }
    
    private func savePreferences() {
        do {
            let data = try JSONEncoder().encode(currentPreferences)
            UserDefaults.standard.set(data, forKey: preferencesKey)
            logger.debug("偏好设置保存成功")
        } catch {
            logger.error("偏好设置保存失败: \(error.localizedDescription)")
        }
    }
}