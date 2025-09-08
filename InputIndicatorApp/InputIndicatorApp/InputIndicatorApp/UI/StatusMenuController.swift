import Cocoa
import OSLog

/// 状态栏菜单控制器 - 管理状态栏菜单和用户交互
class StatusMenuController {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "StatusMenu")
    
    private weak var coordinator: StatusMenuDelegate?
    private var statusItem: NSStatusItem?
    private var menu: NSMenu!
    
    // 菜单项
    private var enabledMenuItem: NSMenuItem!
    private var currentInputMethodMenuItem: NSMenuItem!
    
    // MARK: - Initialization
    init(coordinator: StatusMenuDelegate) {
        self.coordinator = coordinator
        setupMenu()
    }
    
    // MARK: - Public Methods
    func setupMenu() {
        // 创建状态栏项
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        
        guard let statusItem = statusItem else {
            logger.error("无法创建状态栏项")
            return
        }
        
        // 设置图标
        if let button = statusItem.button {
            button.image = NSImage(systemSymbolName: "keyboard", accessibilityDescription: "Input Indicator")
            button.image?.isTemplate = true
            button.toolTip = "Input Indicator - 输入法状态指示器"
        }
        
        // 创建菜单
        menu = NSMenu()
        menu.autoenablesItems = false
        
        setupMenuItems()
        statusItem.menu = menu
        
        logger.info("状态栏菜单设置完成")
    }
    
    func updateCurrentInputMethod(_ inputMethod: InputMethod) {
        currentInputMethodMenuItem.title = "当前输入法: \(inputMethod.displayText)"
    }
    
    func updateEnabledState(_ enabled: Bool) {
        enabledMenuItem.title = enabled ? "禁用 Input Indicator" : "启用 Input Indicator"
        enabledMenuItem.state = enabled ? .on : .off
        
        // 更新状态栏图标
        if let button = statusItem?.button {
            button.image?.isTemplate = true
            button.alphaValue = enabled ? 1.0 : 0.5
        }
    }
    
    // MARK: - Private Methods
    private func setupMenuItems() {
        // 当前输入法状态
        currentInputMethodMenuItem = NSMenuItem(title: "当前输入法: 英文", action: nil, keyEquivalent: "")
        currentInputMethodMenuItem.isEnabled = false
        menu.addItem(currentInputMethodMenuItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 启用/禁用
        enabledMenuItem = NSMenuItem(title: "禁用 Input Indicator", action: #selector(toggleEnabled), keyEquivalent: "")
        enabledMenuItem.target = self
        enabledMenuItem.state = .on
        menu.addItem(enabledMenuItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 偏好设置
        let preferencesItem = NSMenuItem(title: "偏好设置...", action: #selector(showPreferences), keyEquivalent: ",")
        preferencesItem.target = self
        menu.addItem(preferencesItem)
        
        // 关于
        let aboutItem = NSMenuItem(title: "关于 Input Indicator", action: #selector(showAbout), keyEquivalent: "")
        aboutItem.target = self
        menu.addItem(aboutItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 退出
        let quitItem = NSMenuItem(title: "退出 Input Indicator", action: #selector(quit), keyEquivalent: "q")
        quitItem.target = self
        menu.addItem(quitItem)
    }
    
    // MARK: - Menu Actions
    @objc private func toggleEnabled() {
        coordinator?.didSelectToggleEnabled()
    }
    
    @objc private func showPreferences() {
        coordinator?.didSelectShowPreferences()
    }
    
    @objc private func showAbout() {
        NSApp.orderFrontStandardAboutPanel(nil)
    }
    
    @objc private func quit() {
        coordinator?.didSelectQuit()
    }
}