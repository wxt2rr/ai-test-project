import Cocoa
import Foundation

class IndicatorController {
    
    // MARK: - Properties
    private var inputMethodMonitor: InputMethodMonitor!
    private var cursorTracker: CursorTracker!
    private var keyboardMonitor: KeyboardMonitor!
    private var indicatorWindow: IndicatorWindow!
    
    private var isRunning = false
    private var isEnabled = true
    private var isCurrentlyTyping = false
    private var currentInputMethod: InputMethodType = .english
    
    // Settings
    private var hideWhenTyping = true
    private var indicatorPosition: IndicatorPosition = .above
    private var offsetDistance: CGFloat = 10.0
    
    // MARK: - Lifecycle
    init() {
        setupComponents()
        setupObservers()
    }
    
    deinit {
        stop()
        NotificationCenter.default.removeObserver(self)
    }
    
    // MARK: - Setup
    private func setupComponents() {
        // 创建各个组件
        inputMethodMonitor = InputMethodMonitor()
        cursorTracker = CursorTracker()
        keyboardMonitor = KeyboardMonitor()
        indicatorWindow = IndicatorWindow()
        
        // 设置委托
        inputMethodMonitor.delegate = self
        cursorTracker.delegate = self
        keyboardMonitor.delegate = self
        
        // 配置组件
        cursorTracker.updateInterval = 0.1
        keyboardMonitor.setTypingTimeout(2.0)
        
        print("指示器控制器组件初始化完成")
    }
    
    private func setupObservers() {
        // 监听设置变化
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(settingsDidChange),
            name: .settingsChanged,
            object: nil
        )
        
        // 监听应用激活状态变化
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(applicationDidBecomeActive),
            name: NSApplication.didBecomeActiveNotification,
            object: nil
        )
        
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(applicationDidResignActive),
            name: NSApplication.didResignActiveNotification,
            object: nil
        )
    }
    
    // MARK: - Control Methods
    func start() {
        guard !isRunning else { return }
        
        isRunning = true
        print("🎯 启动指示器控制器...")
        
        // 启动输入法监听器（不需要特殊权限）
        inputMethodMonitor.startMonitoring()
        print("✅ 输入法监听器已启动")
        
        // 检查权限后启动其他组件
        if AXIsProcessTrusted() {
            print("✅ 有辅助功能权限，启动所有功能")
            cursorTracker.startTracking()
            keyboardMonitor.startMonitoring()
            updateIndicatorVisibility()
            print("✅ 光标跟踪和键盘监听已启动")
        } else {
            print("⚠️  缺少辅助功能权限，部分功能将无法使用")
            print("   - 菜单栏图标：正常")
            print("   - 输入法检测：正常") 
            print("   - 光标跟踪：需要权限")
            print("   - 指示器显示：需要权限")
        }
        
        print("🎉 指示器控制器启动完成")
    }
    
    func stop() {
        guard isRunning else { return }
        
        isRunning = false
        
        // 停止监听器
        inputMethodMonitor?.stopMonitoring()
        cursorTracker?.stopTracking()
        keyboardMonitor?.stopMonitoring()
        
        // 隐藏窗口
        indicatorWindow?.hideIndicator()
        
        print("指示器控制器已停止")
    }
    
    func toggle() {
        isEnabled.toggle()
        updateIndicatorVisibility()
        
        let status = isEnabled ? "启用" : "禁用"
        print("指示器已\(status)")
    }
    
    // MARK: - Display Logic
    private func updateIndicatorVisibility() {
        guard isRunning && isEnabled else {
            indicatorWindow.hideIndicator()
            return
        }
        
        if hideWhenTyping && isCurrentlyTyping {
            indicatorWindow.hideIndicator()
        } else {
            showIndicator()
        }
    }
    
    private func showIndicator() {
        guard let cursorPosition = cursorTracker.getCurrentPosition() else {
            // 如果获取不到光标位置，使用鼠标位置作为备用
            let mousePosition = NSEvent.mouseLocation
            updateIndicatorPosition(at: mousePosition)
            return
        }
        
        updateIndicatorPosition(at: cursorPosition)
    }
    
    private func updateIndicatorPosition(at cursorPosition: CGPoint) {
        let position = calculateIndicatorPosition(from: cursorPosition)
        indicatorWindow.showIndicator(
            at: position,
            inputMethod: currentInputMethod,
            animated: true
        )
    }
    
    private func calculateIndicatorPosition(from cursorPosition: CGPoint) -> CGPoint {
        let indicatorSize = indicatorWindow.indicatorSize
        
        var position = cursorPosition
        
        switch indicatorPosition {
        case .above:
            position.y += offsetDistance + indicatorSize.height
        case .below:
            position.y -= offsetDistance
        case .left:
            position.x -= offsetDistance + indicatorSize.width
        case .right:
            position.x += offsetDistance
        }
        
        // 确保指示器在屏幕范围内
        position = constrainToScreen(position: position, size: indicatorSize)
        
        return position
    }
    
    private func constrainToScreen(position: CGPoint, size: CGSize) -> CGPoint {
        guard let screen = NSScreen.main else { return position }
        
        let screenFrame = screen.visibleFrame
        var constrainedPosition = position
        
        // 水平约束
        if constrainedPosition.x < screenFrame.minX {
            constrainedPosition.x = screenFrame.minX
        } else if constrainedPosition.x + size.width > screenFrame.maxX {
            constrainedPosition.x = screenFrame.maxX - size.width
        }
        
        // 垂直约束
        if constrainedPosition.y < screenFrame.minY {
            constrainedPosition.y = screenFrame.minY
        } else if constrainedPosition.y + size.height > screenFrame.maxY {
            constrainedPosition.y = screenFrame.maxY - size.height
        }
        
        return constrainedPosition
    }
    
    // MARK: - Settings Management
    @objc private func settingsDidChange() {
        loadSettings()
        updateIndicatorVisibility()
    }
    
    // MARK: - Permission Management  
    func checkAndUpdatePermissions() {
        print("🔐 检查权限状态...")
        if AXIsProcessTrusted() {
            print("✅ 权限已授予，启动剩余功能")
            // 重新启动所有需要权限的组件
            cursorTracker.startTracking()
            keyboardMonitor.startMonitoring()
            updateIndicatorVisibility()
            print("🎉 所有功能已启动")
        } else {
            print("⚠️  仍然缺少权限")
        }
    }
    
    private func loadSettings() {
        let settings = Settings.shared
        hideWhenTyping = settings.hideWhenTyping
        indicatorPosition = settings.indicatorPosition
        offsetDistance = settings.offsetDistance
        
        // 更新组件设置
        cursorTracker.setUpdateInterval(settings.cursorUpdateInterval)
        keyboardMonitor.setTypingTimeout(settings.typingTimeout)
        indicatorWindow.updateSettings()
    }
    
    // MARK: - Application State Observers
    @objc private func applicationDidBecomeActive() {
        // 应用激活时刷新状态
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
            self.inputMethodMonitor.refreshInputMethodStatus()
            self.updateIndicatorVisibility()
        }
    }
    
    @objc private func applicationDidResignActive() {
        // 应用失去焦点时可能需要隐藏指示器
        // 这取决于用户设置
    }
    
    // MARK: - Public Methods
    func setEnabled(_ enabled: Bool) {
        isEnabled = enabled
        updateIndicatorVisibility()
    }
    
    func getCurrentState() -> IndicatorState {
        return IndicatorState(
            isRunning: isRunning,
            isEnabled: isEnabled,
            isTyping: isCurrentlyTyping,
            inputMethod: currentInputMethod,
            cursorPosition: cursorTracker.lastKnownPosition
        )
    }
}

// MARK: - InputMethodMonitorDelegate
extension IndicatorController: InputMethodMonitorDelegate {
    func inputMethodDidChange(to type: InputMethodType) {
        currentInputMethod = type
        
        // 立即更新显示
        if !isCurrentlyTyping || !hideWhenTyping {
            updateIndicatorVisibility()
        }
        
        print("输入法切换: \(type.displayText)")
    }
}

// MARK: - CursorTrackerDelegate
extension IndicatorController: CursorTrackerDelegate {
    func cursorPositionDidChange(to position: CGPoint) {
        // 只在需要显示时更新位置
        if !isCurrentlyTyping || !hideWhenTyping {
            updateIndicatorPosition(at: position)
        }
    }
    
    func cursorTrackingFailed(with error: CursorTrackingError) {
        print("光标跟踪失败: \(error.localizedDescription)")
        
        // 在某些情况下，可能需要显示权限提示
        if error == .accessibilityNotEnabled {
            // TODO: 显示权限提示
        }
    }
}

// MARK: - KeyboardMonitorDelegate
extension IndicatorController: KeyboardMonitorDelegate {
    func typingStateDidChange(isTyping: Bool) {
        let wasTyping = isCurrentlyTyping
        isCurrentlyTyping = isTyping
        
        // 状态改变时更新显示
        if wasTyping != isTyping {
            DispatchQueue.main.async {
                self.updateIndicatorVisibility()
            }
        }
    }
    
    func keyPressed(_ keyCode: CGKeyCode) {
        // 可以在这里处理特殊按键
        // 例如快捷键切换输入法等
    }
}

// MARK: - Supporting Types
enum IndicatorPosition: String, CaseIterable {
    case above = "above"
    case below = "below"
    case left = "left"
    case right = "right"
    
    var displayName: String {
        switch self {
        case .above: return "光标上方"
        case .below: return "光标下方"
        case .left: return "光标左侧"
        case .right: return "光标右侧"
        }
    }
}

struct IndicatorState {
    let isRunning: Bool
    let isEnabled: Bool
    let isTyping: Bool
    let inputMethod: InputMethodType
    let cursorPosition: CGPoint
    
    var description: String {
        return """
        指示器状态:
        • 运行状态: \(isRunning ? "运行中" : "已停止")
        • 启用状态: \(isEnabled ? "启用" : "禁用")
        • 打字状态: \(isTyping ? "正在打字" : "空闲")
        • 输入法: \(inputMethod.displayText)
        • 光标位置: (\(Int(cursorPosition.x)), \(Int(cursorPosition.y)))
        """
    }
}

// MARK: - Notifications
extension Notification.Name {
    static let settingsChanged = Notification.Name("settingsChanged")
} 