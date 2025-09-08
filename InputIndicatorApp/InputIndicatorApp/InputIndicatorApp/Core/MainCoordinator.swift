import Cocoa
import OSLog

/// 主协调器 - 管理整个应用的流程和模块协调
class MainCoordinator {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "MainCoordinator")
    
    // 核心管理器
    private var permissionManager: PermissionManager!
    private var inputMethodMonitor: InputMethodMonitor!
    private var cursorTracker: CursorTracker!
    private var inputActivityMonitor: InputActivityMonitor!
    private var floatingIndicator: FloatingIndicatorWindow!
    private var hotkeyManager: HotkeyManager!
    private var preferencesManager: PreferencesManager!
    
    // 界面控制器
    private var preferencesWindowController: PreferencesWindowController?
    // 注释掉状态栏管理器，改用Dock模式
    // private var statusBarManager: StatusBarManager!
    
    // 状态
    private var isRunning = false
    
    // MARK: - Initialization
    init() {
        setupManagers()
        setupCoordination()
    }
    
    // MARK: - Public Methods
    func start() {
        guard !isRunning else { return }
        
        logger.info("主协调器启动开始 - Dock模式")
        
        // Dock模式：直接检查权限并启动核心服务
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            self?.permissionManager.checkAndRequestPermissions { [weak self] success in
                DispatchQueue.main.async {
                    if success {
                        self?.logger.info("权限检查成功，启动核心服务")
                        self?.startCoreServices()
                    } else {
                        self?.logger.warning("权限检查失败，但仍然启动基本服务")
                        self?.startLimitedServices()
                    }
                }
            }
        }
        
        isRunning = true
        logger.info("主协调器启动完成 - Dock模式")
    }
    
    func stop() {
        guard isRunning else { return }
        
        logger.info("主协调器停止开始")
        
        // 停止所有服务
        inputActivityMonitor?.stopMonitoring()
        inputMethodMonitor?.stopMonitoring()
        cursorTracker?.stopTracking()
        hotkeyManager?.stopMonitoring()
        floatingIndicator?.orderOut(nil)
        
        // 关闭界面
        preferencesWindowController?.close()
        preferencesWindowController = nil
        
        isRunning = false
        logger.info("主协调器停止完成")
    }
    
    func showPreferences() {
        logger.info("📱 showPreferences 被调用")
        print("📱 showPreferences 被调用")
        NSLog("📱 showPreferences 被调用")
        
        if preferencesWindowController == nil {
            logger.info("创建新的偏好设置窗口控制器")
            print("创建新的偏好设置窗口控制器")
            preferencesWindowController = PreferencesWindowController(preferencesManager: preferencesManager)
        }
        
        logger.info("显示偏好设置窗口")
        print("显示偏好设置窗口")
        preferencesWindowController?.showWindow(nil)
        preferencesWindowController?.window?.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        
        logger.info("偏好设置窗口显示完成")
        print("偏好设置窗口显示完成")
    }
    
    // MARK: - Private Methods
    private func setupManagers() {
        // 创建所有管理器实例
        permissionManager = PermissionManager()
        preferencesManager = PreferencesManager()
        inputMethodMonitor = InputMethodMonitor()
        cursorTracker = CursorTracker()
        inputActivityMonitor = InputActivityMonitor()
        hotkeyManager = HotkeyManager()
        floatingIndicator = FloatingIndicatorWindow()
        // statusBarManager = StatusBarManager() // This line is commented out
    }
    
    private func setupCoordination() {
        // 设置模块间的协调关系
        
        // 输入法监听 -> 活动监控
        inputMethodMonitor.onInputMethodChanged = { [weak self] inputMethod in
            self?.inputActivityMonitor.onInputMethodChanged(inputMethod)
        }
        
        // 活动监控 -> 指示器显示
        inputActivityMonitor.onShouldShowIndicator = { [weak self] shouldShow, inputMethod in
            if shouldShow {
                self?.showIndicator(for: inputMethod)
            } else {
                self?.hideIndicator()
            }
        }
        
        // 光标跟踪 -> 指示器位置
        cursorTracker.onCursorPositionChanged = { [weak self] position in
            self?.floatingIndicator.updatePosition(for: position)
        }
        
        // 快捷键 -> 功能触发
        hotkeyManager.onHotkeyPressed = { [weak self] action in
            self?.handleHotkeyAction(action)
        }
        
        // 偏好设置变化 -> 更新配置
        preferencesManager.onPreferencesChanged = { [weak self] in
            self?.updateConfiguration()
        }
        
        // 状态栏菜单回调
        // statusBarManager.onShowPreferences = { [weak self] in // This line is commented out
        //     self?.showPreferences()
        // }
        
        // statusBarManager.onQuit = { [weak self] in // This line is commented out
        //     NSApp.terminate(nil)
        // }
    }
    
    private func startCoreServices() {
        logger.info("启动核心服务")
        
        // 按依赖顺序启动服务
        inputMethodMonitor.startMonitoring()
        cursorTracker.startTracking()
        inputActivityMonitor.startMonitoring()
        hotkeyManager.startMonitoring()
        
        logger.info("核心服务启动完成")
    }
    
    private func startLimitedServices() {
        logger.info("启动限制服务（无权限模式）")
        
        // 在没有权限的情况下，只启动基本服务
        // 这些服务不需要特殊权限
        
        // 启动输入法监听（不需要特殊权限）
        inputMethodMonitor.startMonitoring()
        logger.info("输入法监听启动成功")
        
        // 更新状态栏菜单，显示权限申请提示
        // updateStatusBarForLimitedMode() // This line is commented out
        
        logger.info("限制服务启动完成")
    }
    
    private func handlePermissionDenied() {
        logger.warning("权限被拒绝，显示权限引导")
        
        let alert = NSAlert()
        alert.messageText = "需要辅助功能权限"
        alert.informativeText = "请在系统偏好设置 > 安全性与隐私 > 隐私 > 辅助功能中，允许 Input Indicator 访问您的设备。"
        alert.addButton(withTitle: "打开系统偏好设置")
        alert.addButton(withTitle: "稍后设置")
        alert.alertStyle = .informational
        
        let response = alert.runModal()
        if response == .alertFirstButtonReturn {
            NSWorkspace.shared.open(URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility")!)
        }
    }
    
    private func showIndicator(for inputMethod: InputMethod) {
        floatingIndicator.updateContent(for: inputMethod)
        floatingIndicator.showWithAnimation()
    }
    
    private func hideIndicator() {
        floatingIndicator.hideWithAnimation()
    }
    
    private func handleHotkeyAction(_ action: HotkeyAction) {
        switch action {
        case .toggleInputMethod:
            inputMethodMonitor.toggleInputMethod()
        case .forceShowIndicator:
            inputActivityMonitor.forceShow()
        case .forceHideIndicator:
            inputActivityMonitor.forceHide()
        case .showPreferences:
            showPreferences()
        }
    }
    
    private func updateConfiguration() {
        logger.info("更新配置")
        
        // 重新加载设置
        let preferences = preferencesManager.currentPreferences
        
        // 更新各模块配置
        hotkeyManager.updateHotkeys(preferences.hotkeys)
        floatingIndicator.updateAppearance(preferences.appearance)
        inputActivityMonitor.updateTimingSettings(preferences.timing)
    }
    
    // Dock模式：不需要状态栏更新
    /*
    private func updateStatusBarForLimitedMode() {
        logger.info("更新状态栏为限制模式")
        
        // 在状态栏显示权限申请的提示
        // 这可以通过修改状态栏图标或菜单来实现
        
        // 暂时保持基本显示，后续可以添加特殊标识
    }
    */
}