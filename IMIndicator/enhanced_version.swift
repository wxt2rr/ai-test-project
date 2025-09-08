import Cocoa
import Carbon

@main
struct EnhancedIMIndicator {
    static func main() {
        let app = NSApplication.shared
        app.setActivationPolicy(.accessory)
        
        NSLog("🎉 IMIndicator 增强版启动成功！")
        
        let controller = IMController()
        controller.start()
        
        app.run()
    }
}

class IMController: NSObject {
    private var statusItem: NSStatusItem!
    private var currentInputMethod = "EN"
    private var isEnabled = true
    private var indicatorWindow: NSPanel?
    
    func start() {
        NSLog("🚀 启动 IMController...")
        
        // 创建菜单栏图标
        createStatusItem()
        
        // 创建指示器窗口
        createIndicatorWindow()
        
        // 启动输入法监控
        startInputMethodMonitoring()
        
        // 权限检查
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) {
            self.checkPermissions()
        }
        
        NSLog("✅ IMController 启动完成")
    }
    
    private func createStatusItem() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        
        guard let button = statusItem.button else {
            NSLog("❌ 无法创建菜单栏按钮")
            return
        }
        
        updateStatusButton()
        button.action = #selector(statusButtonClicked)
        button.target = self
        
        // 创建菜单
        let menu = NSMenu()
        
        let toggleItem = NSMenuItem(title: "暂停/恢复", action: #selector(toggleIndicator), keyEquivalent: "")
        toggleItem.target = self
        menu.addItem(toggleItem)
        
        menu.addItem(NSMenuItem.separator())
        
        let testItem = NSMenuItem(title: "测试指示器", action: #selector(testIndicator), keyEquivalent: "")
        testItem.target = self  
        menu.addItem(testItem)
        
        let permissionItem = NSMenuItem(title: "检查权限", action: #selector(checkPermissions), keyEquivalent: "")
        permissionItem.target = self
        menu.addItem(permissionItem)
        
        menu.addItem(NSMenuItem.separator())
        
        let quitItem = NSMenuItem(title: "退出", action: #selector(quit), keyEquivalent: "q")
        quitItem.target = self
        menu.addItem(quitItem)
        
        statusItem.menu = menu
        
        NSLog("✅ 菜单栏图标已创建")
    }
    
    private func updateStatusButton() {
        guard let button = statusItem.button else { return }
        
        let status = isEnabled ? "输入法: \(currentInputMethod)" : "已暂停"
        button.title = status
        
        // 根据输入法设置颜色
        var color = NSColor.labelColor
        if currentInputMethod.contains("中") || currentInputMethod.contains("拼音") {
            color = NSColor.systemBlue
        } else if currentInputMethod == "Caps" {
            color = NSColor.systemOrange
        }
        
        button.attributedTitle = NSAttributedString(
            string: status,
            attributes: [.foregroundColor: color]
        )
    }
    
    @objc private func statusButtonClicked() {
        NSLog("🖱️ 菜单栏按钮被点击")
    }
    
    @objc private func toggleIndicator() {
        isEnabled.toggle()
        updateStatusButton()
        NSLog("指示器\(isEnabled ? "已启用" : "已暂停")")
    }
    
    @objc private func testIndicator() {
        NSLog("🧪 测试指示器")
        let mousePos = NSEvent.mouseLocation
        showIndicator(at: mousePos, text: "测试: \(currentInputMethod)")
    }
    
    @objc private func checkPermissions() {
        let hasPermission = AXIsProcessTrusted()
        NSLog("权限状态: \(hasPermission)")
        
        let alert = NSAlert()
        if hasPermission {
            alert.messageText = "✅ 权限正常"
            alert.informativeText = "IMIndicator 已获得辅助功能权限"
        } else {
            alert.messageText = "⚠️ 需要权限"
            alert.informativeText = "请在系统偏好设置中启用辅助功能权限"
            alert.addButton(withTitle: "打开设置")
        }
        
        let response = alert.runModal()
        if !hasPermission && response == .alertFirstButtonReturn {
            if let url = URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility") {
                NSWorkspace.shared.open(url)
            }
        }
    }
    
    @objc private func quit() {
        NSApp.terminate(self)
    }
    
    // MARK: - 输入法监控
    
    private func startInputMethodMonitoring() {
        NSLog("🔍 启动输入法监控")
        
        // 获取初始输入法
        updateCurrentInputMethod()
        
        // 监听输入法变化
        DistributedNotificationCenter.default().addObserver(
            self,
            selector: #selector(inputMethodDidChange),
            name: NSNotification.Name(kTISNotifySelectedKeyboardInputSourceChanged as String),
            object: nil
        )
        
        // 定期更新（作为备用）
        Timer.scheduledTimer(withTimeInterval: 1.0, repeats: true) { _ in
            self.updateCurrentInputMethod()
        }
        
        NSLog("✅ 输入法监控已启动")
    }
    
    @objc private func inputMethodDidChange() {
        NSLog("📝 输入法变化通知")
        updateCurrentInputMethod()
    }
    
    private func updateCurrentInputMethod() {
        let newMethod = getCurrentInputMethodName()
        
        if newMethod != currentInputMethod {
            NSLog("🔄 输入法变化: \(currentInputMethod) → \(newMethod)")
            currentInputMethod = newMethod
            
            DispatchQueue.main.async {
                self.updateStatusButton()
                
                // 如果启用并有权限，显示变化提示
                if self.isEnabled && AXIsProcessTrusted() {
                    self.showIndicatorAtCursor()
                }
            }
        }
    }
    
    private func getCurrentInputMethodName() -> String {
        // 检查 Caps Lock
        if NSEvent.modifierFlags.contains(.capsLock) {
            return "Caps"
        }
        
        // 获取当前输入法
        guard let inputSource = TISCopyCurrentKeyboardInputSource()?.takeRetainedValue() else {
            return "EN"
        }
        
        if let localizedName = TISGetInputSourceProperty(inputSource, kTISPropertyLocalizedName) {
            let name = Unmanaged<CFString>.fromOpaque(localizedName).takeUnretainedValue() as String
            
            // 简化中文输入法名称
            if name.contains("拼音") || name.contains("中文") || name.contains("简体") {
                return "中文"
            } else if name.contains("英") || name.lowercased().contains("abc") {
                return "EN"  
            } else {
                // 其他输入法，截短显示
                return String(name.prefix(6))
            }
        }
        
        return "EN"
    }
    
    // MARK: - 指示器显示
    
    private func createIndicatorWindow() {
        indicatorWindow = NSPanel(
            contentRect: NSRect(x: 0, y: 0, width: 80, height: 30),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        
        guard let window = indicatorWindow else { return }
        
        window.level = .floating
        window.backgroundColor = NSColor.controlBackgroundColor.withAlphaComponent(0.9)
        window.isOpaque = false
        window.hasShadow = true
        window.ignoresMouseEvents = true
        
        // 添加文本标签
        let label = NSTextField()
        label.isEditable = false
        label.isSelectable = false  
        label.isBezeled = false
        label.backgroundColor = .clear
        label.textColor = .labelColor
        label.font = NSFont.systemFont(ofSize: 14, weight: .medium)
        label.alignment = .center
        
        window.contentView?.addSubview(label)
        
        label.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: window.contentView!.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: window.contentView!.centerYAnchor)
        ])
        
        // 设置圆角
        window.contentView?.wantsLayer = true
        window.contentView?.layer?.cornerRadius = 6
        
        NSLog("✅ 指示器窗口已创建")
    }
    
    private func showIndicatorAtCursor() {
        guard AXIsProcessTrusted() else { return }
        
        let cursorPos = getCursorPosition() ?? NSEvent.mouseLocation
        showIndicator(at: cursorPos, text: currentInputMethod)
    }
    
    private func getCursorPosition() -> CGPoint? {
        let systemElement = AXUIElementCreateSystemWide()
        var focusedElement: CFTypeRef?
        
        guard AXUIElementCopyAttributeValue(systemElement, kAXFocusedUIElementAttribute as CFString, &focusedElement) == .success,
              let element = focusedElement else {
            return nil
        }
        
        let uiElement = element as! AXUIElement
        var position: CFTypeRef?
        
        guard AXUIElementCopyAttributeValue(uiElement, kAXPositionAttribute as CFString, &position) == .success,
              let pos = position else {
            return nil
        }
        
        var point = CGPoint.zero
        if AXValueGetValue(pos as! AXValue, .cgPoint, &point) {
            return point
        }
        
        return nil
    }
    
    private func showIndicator(at position: CGPoint, text: String) {
        guard let window = indicatorWindow,
              let label = window.contentView?.subviews.first as? NSTextField else { return }
        
        // 更新内容
        label.stringValue = text
        
        // 设置位置
        let adjustedPos = CGPoint(x: position.x + 15, y: position.y + 25)
        window.setFrameOrigin(adjustedPos)
        
        // 显示
        window.orderFront(nil)
        window.alphaValue = 1.0
        
        // 2秒后隐藏
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) {
            NSAnimationContext.runAnimationGroup({ context in
                context.duration = 0.3
                window.animator().alphaValue = 0.0
            }) {
                window.orderOut(nil)
            }
        }
        
        NSLog("📱 显示指示器: '\(text)'")
    }
} 