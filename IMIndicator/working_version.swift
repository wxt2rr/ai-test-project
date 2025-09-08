import Cocoa
import Carbon

@main
class WorkingIMIndicator: NSObject, NSApplicationDelegate {
    private var statusItem: NSStatusItem?
    private var indicatorWindow: NSPanel?
    private var currentInputMethod: String = "EN"
    private var isEnabled = true
    
    func applicationDidFinishLaunching(_ aNotification: Notification) {
        NSLog("🚀 IMIndicator 工作版本启动！")
        
        NSApp.setActivationPolicy(.accessory)
        
        // 创建菜单栏图标
        createStatusItem()
        
        // 创建指示器窗口
        createIndicatorWindow()
        
        // 启动输入法监控
        startInputMethodMonitoring()
        
        // 权限检查（延迟进行）
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) {
            self.checkPermissions()
        }
        
        NSLog("✅ IMIndicator 完整功能已启动！")
    }
    
    private func createStatusItem() {
        statusItem = NSStatusBar.system.statusItem(withLength: 60)
        
        guard let button = statusItem?.button else {
            NSLog("❌ 无法创建状态栏按钮")
            return
        }
        
        updateStatusItem()
        button.action = #selector(statusItemClicked)
        button.target = self
        
        NSLog("✅ 状态栏图标已创建")
    }
    
    private func updateStatusItem() {
        guard let button = statusItem?.button else { return }
        
        let displayText = isEnabled ? "输入法: \(currentInputMethod)" : "暂停"
        button.title = displayText
        
        // 根据输入法类型设置颜色
        switch currentInputMethod {
        case let method where method.contains("拼音") || method.contains("中"):
            button.attributedTitle = NSAttributedString(
                string: displayText,
                attributes: [.foregroundColor: NSColor.systemBlue]
            )
        case "Caps":
            button.attributedTitle = NSAttributedString(
                string: displayText,
                attributes: [.foregroundColor: NSColor.systemOrange]
            )
        default:
            button.attributedTitle = NSAttributedString(
                string: displayText,
                attributes: [.foregroundColor: NSColor.labelColor]
            )
        }
    }
    
    @objc private func statusItemClicked() {
        NSLog("🖱️ 状态栏被点击")
        
        let menu = NSMenu()
        
        // 开关功能
        let toggleTitle = isEnabled ? "暂停指示器" : "启用指示器"
        let toggleItem = NSMenuItem(title: toggleTitle, action: #selector(toggleIndicator), keyEquivalent: "")
        toggleItem.target = self
        menu.addItem(toggleItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 当前状态信息
        let statusItem = NSMenuItem(title: "当前输入法: \(currentInputMethod)", action: nil, keyEquivalent: "")
        statusItem.isEnabled = false
        menu.addItem(statusItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 测试功能
        let testItem = NSMenuItem(title: "测试指示器", action: #selector(testIndicator), keyEquivalent: "")
        testItem.target = self
        menu.addItem(testItem)
        
        // 权限检查
        let permissionItem = NSMenuItem(title: "检查权限", action: #selector(checkPermissions), keyEquivalent: "")
        permissionItem.target = self
        menu.addItem(permissionItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 退出
        let quitItem = NSMenuItem(title: "退出", action: #selector(quitApp), keyEquivalent: "q")
        quitItem.target = self
        menu.addItem(quitItem)
        
        statusItem?.popUpMenu(menu)
    }
    
    @objc private func toggleIndicator() {
        isEnabled.toggle()
        updateStatusItem()
        NSLog("指示器已\(isEnabled ? "启用" : "暂停")")
    }
    
    @objc private func testIndicator() {
        NSLog("🧪 测试指示器显示")
        showIndicator(at: NSEvent.mouseLocation, text: "测试: \(currentInputMethod)")
    }
    
    @objc private func checkPermissions() {
        let hasPermission = AXIsProcessTrusted()
        NSLog("权限状态检查: \(hasPermission)")
        
        if !hasPermission {
            let alert = NSAlert()
            alert.messageText = "需要辅助功能权限"
            alert.informativeText = "IMIndicator 需要辅助功能权限来获取光标位置。请在系统偏好设置中启用。"
            alert.addButton(withTitle: "打开设置")
            alert.addButton(withTitle: "取消")
            
            if alert.runModal() == .alertFirstButtonReturn {
                if let url = URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility") {
                    NSWorkspace.shared.open(url)
                }
            }
        } else {
            let alert = NSAlert()
            alert.messageText = "✅ 权限正常"
            alert.informativeText = "IMIndicator 已获得必要的辅助功能权限！"
            alert.runModal()
        }
    }
    
    @objc private func quitApp() {
        NSApp.terminate(self)
    }
    
    // MARK: - 输入法监控
    
    private func startInputMethodMonitoring() {
        NSLog("🔍 启动输入法监控...")
        
        // 立即获取当前输入法
        updateCurrentInputMethod()
        
        // 监听输入法变化
        DistributedNotificationCenter.default().addObserver(
            self,
            selector: #selector(inputMethodChanged),
            name: NSNotification.Name(kTISNotifySelectedKeyboardInputSourceChanged as String),
            object: nil
        )
        
        // 定期检查（备用机制）
        Timer.scheduledTimer(withTimeInterval: 1.0, repeats: true) { _ in
            self.updateCurrentInputMethod()
        }
        
        NSLog("✅ 输入法监控已启动")
    }
    
    @objc private func inputMethodChanged() {
        NSLog("📝 检测到输入法变化")
        updateCurrentInputMethod()
    }
    
    private func updateCurrentInputMethod() {
        let newMethod = getCurrentInputMethodName()
        
        if newMethod != currentInputMethod {
            NSLog("🔄 输入法从 '\(currentInputMethod)' 切换到 '\(newMethod)'")
            currentInputMethod = newMethod
            
            DispatchQueue.main.async {
                self.updateStatusItem()
                
                // 如果启用了指示器，显示变化
                if self.isEnabled && AXIsProcessTrusted() {
                    self.showIndicatorAtCursor()
                }
            }
        }
    }
    
    private func getCurrentInputMethodName() -> String {
        // 检查Caps Lock状态
        if NSEvent.modifierFlags.contains(.capsLock) {
            return "Caps"
        }
        
        guard let inputSource = TISCopyCurrentKeyboardInputSource()?.takeRetainedValue() else {
            return "EN"
        }
        
        // 获取输入法名称
        if let localizedName = TISGetInputSourceProperty(inputSource, kTISPropertyLocalizedName) {
            let name = Unmanaged<CFString>.fromOpaque(localizedName).takeUnretainedValue() as String
            
            // 简化显示名称
            if name.contains("拼音") || name.contains("中文") || name.contains("简体") || name.contains("繁体") {
                return "中文"
            } else if name.contains("英") || name.lowercased().contains("abc") {
                return "EN"
            } else {
                return String(name.prefix(8)) // 限制长度
            }
        }
        
        return "EN"
    }
    
    // MARK: - 指示器显示
    
    private func createIndicatorWindow() {
        indicatorWindow = NSPanel(
            contentRect: NSRect(x: 0, y: 0, width: 120, height: 40),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        
        indicatorWindow?.level = .floating
        indicatorWindow?.backgroundColor = NSColor.controlBackgroundColor.withAlphaComponent(0.9)
        indicatorWindow?.isOpaque = false
        indicatorWindow?.hasShadow = true
        indicatorWindow?.ignoresMouseEvents = true
        
        // 设置圆角
        indicatorWindow?.contentView?.wantsLayer = true
        indicatorWindow?.contentView?.layer?.cornerRadius = 8
        
        NSLog("✅ 指示器窗口已创建")
    }
    
    private func showIndicatorAtCursor() {
        guard AXIsProcessTrusted() else { return }
        
        // 尝试获取光标位置
        let cursorPosition = getCursorPosition() ?? NSEvent.mouseLocation
        showIndicator(at: cursorPosition, text: currentInputMethod)
    }
    
    private func getCursorPosition() -> CGPoint? {
        let systemElement = AXUIElementCreateSystemWide()
        var focusedElement: CFTypeRef?
        
        guard AXUIElementCopyAttributeValue(systemElement, kAXFocusedUIElementAttribute as CFString, &focusedElement) == .success,
              let element = focusedElement else {
            return nil
        }
        
        let focusedUIElement = element as! AXUIElement
        var position: CFTypeRef?
        
        guard AXUIElementCopyAttributeValue(focusedUIElement, kAXPositionAttribute as CFString, &position) == .success,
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
        guard let window = indicatorWindow else { return }
        
        // 设置位置（稍微偏移避免遮挡）
        let adjustedPosition = CGPoint(x: position.x + 10, y: position.y + 20)
        window.setFrameOrigin(adjustedPosition)
        
        // 更新内容
        let label = window.contentView?.subviews.first as? NSTextField ?? {
            let label = NSTextField()
            label.isEditable = false
            label.isSelectable = false
            label.isBezeled = false
            label.backgroundColor = .clear
            label.textColor = .labelColor
            label.font = NSFont.systemFont(ofSize: 16, weight: .medium)
            label.alignment = .center
            
            window.contentView?.addSubview(label)
            
            label.translatesAutoresizingMaskIntoConstraints = false
            NSLayoutConstraint.activate([
                label.centerXAnchor.constraint(equalTo: window.contentView!.centerXAnchor),
                label.centerYAnchor.constraint(equalTo: window.contentView!.centerYAnchor)
            ])
            
            return label
        }()
        
        label.stringValue = text
        
        // 显示窗口
        window.orderFront(nil)
        window.alphaValue = 1.0
        
        // 2秒后自动隐藏
        DispatchQueue.main.asyncAfter(deadline: .now() + 2.0) {
            NSAnimationContext.runAnimationGroup({ context in
                context.duration = 0.5
                window.animator().alphaValue = 0.0
            }) {
                window.orderOut(nil)
            }
        }
        
        NSLog("📱 显示指示器: '\(text)' 在位置 (\(Int(position.x)), \(Int(position.y)))")
    }
    
    func applicationWillTerminate(_ aNotification: Notification) {
        NSLog("👋 IMIndicator 工作版本即将退出")
    }
} 