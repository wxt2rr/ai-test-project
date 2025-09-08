import Cocoa
import Carbon

@main
struct FixedActivationIMIndicator {
    static func main() {
        let app = NSApplication.shared
        app.setActivationPolicy(.accessory)
        
        NSLog("🎉 IMIndicator 激活修复版启动成功！")
        
        let controller = FixedActivationIMController()
        controller.start()
        
        app.run()
    }
}

class FixedActivationIMController: NSObject {
    private var statusItem: NSStatusItem!
    private var currentInputMethod = "EN"
    private var isEnabled = true
    private var indicatorWindow: NSPanel?
    
    func start() {
        NSLog("🚀 启动激活修复版输入法控制器...")
        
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
        
        NSLog("✅ 激活修复版输入法控制器启动完成")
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
        
        // 创建修复版菜单
        let menu = NSMenu()
        
        // 测试功能
        let testSuperVisibleItem = NSMenuItem(title: "🔴 超明显测试（激活版）", action: #selector(testSuperVisibleWithActivation), keyEquivalent: "")
        testSuperVisibleItem.target = self
        menu.addItem(testSuperVisibleItem)
        
        let testScreenCenterItem = NSMenuItem(title: "测试屏幕中央（激活版）", action: #selector(testScreenCenterWithActivation), keyEquivalent: "")
        testScreenCenterItem.target = self
        menu.addItem(testScreenCenterItem)
        
        let testCursorItem = NSMenuItem(title: "测试光标位置（激活版）", action: #selector(testCursorWithActivation), keyEquivalent: "")
        testCursorItem.target = self
        menu.addItem(testCursorItem)
        
        let testMouseItem = NSMenuItem(title: "测试鼠标位置（激活版）", action: #selector(testMouseWithActivation), keyEquivalent: "")
        testMouseItem.target = self
        menu.addItem(testMouseItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 开关功能
        let toggleItem = NSMenuItem(title: "暂停/恢复指示器", action: #selector(toggleIndicator), keyEquivalent: "")
        toggleItem.target = self
        menu.addItem(toggleItem)
        
        // 退出
        let quitItem = NSMenuItem(title: "退出", action: #selector(quit), keyEquivalent: "q")
        quitItem.target = self
        menu.addItem(quitItem)
        
        statusItem.menu = menu
        
        NSLog("✅ 激活修复版菜单栏图标已创建")
    }
    
    private func updateStatusButton() {
        guard let button = statusItem.button else { return }
        
        let status = isEnabled ? "激活修复: \(currentInputMethod)" : "已暂停"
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
    
    // MARK: - 带激活的测试方法
    
    @objc private func testSuperVisibleWithActivation() {
        NSLog("🔴 测试超明显指示器（带激活）")
        
        // ✅ 关键修复：先激活应用获得窗口显示权限
        activateAppForWindowDisplay {
            self.showSuperVisibleWindow()
        }
    }
    
    @objc private func testScreenCenterWithActivation() {
        NSLog("🎯 测试屏幕中央（带激活）")
        
        activateAppForWindowDisplay {
            guard let screen = NSScreen.main else { return }
            let centerPos = CGPoint(
                x: screen.visibleFrame.origin.x + screen.visibleFrame.width / 2 - 60,
                y: screen.visibleFrame.origin.y + screen.visibleFrame.height / 2 - 25
            )
            NSLog("🎯 计算的中央位置: (\(centerPos.x), \(centerPos.y))")
            self.showIndicatorWithActivation(at: centerPos, text: "屏幕中央", duration: 8.0)
        }
    }
    
    @objc private func testCursorWithActivation() {
        NSLog("🖱️ 测试光标位置（带激活）")
        
        let cursorPos = getCursorPosition()
        if let pos = cursorPos {
            NSLog("✅ 获取到光标位置: (\(pos.x), \(pos.y))")
            activateAppForWindowDisplay {
                // 显示在光标正上方
                let adjustedPos = CGPoint(x: pos.x - 60, y: pos.y + 30)
                NSLog("📍 调整后位置: (\(adjustedPos.x), \(adjustedPos.y))")
                self.showIndicatorWithActivation(at: adjustedPos, text: "光标上方", duration: 8.0)
            }
        } else {
            NSLog("❌ 无法获取光标位置")
            // 这个对话框会激活应用
            showAlert(title: "无法获取光标位置", message: "可能需要辅助功能权限，或者当前没有文本焦点。") {
                // 对话框关闭后，应用已被激活，现在可以显示窗口
                NSLog("📱 对话框已关闭，应用已激活，使用鼠标位置")
                let mousePos = NSEvent.mouseLocation
                let adjustedPos = CGPoint(x: mousePos.x - 60, y: mousePos.y + 30)
                self.showIndicatorWithActivation(at: adjustedPos, text: "鼠标上方", duration: 8.0)
            }
        }
    }
    
    @objc private func testMouseWithActivation() {
        NSLog("🖱️ 测试鼠标位置（带激活）")
        
        activateAppForWindowDisplay {
            let mousePos = NSEvent.mouseLocation
            NSLog("🖱️ 鼠标位置: (\(mousePos.x), \(mousePos.y))")
            // 显示在鼠标上方
            let adjustedPos = CGPoint(x: mousePos.x - 60, y: mousePos.y + 30)
            self.showIndicatorWithActivation(at: adjustedPos, text: "鼠标上方", duration: 8.0)
        }
    }
    
    @objc private func toggleIndicator() {
        isEnabled.toggle()
        updateStatusButton()
        NSLog("指示器\(isEnabled ? "已启用" : "已暂停")")
        
        // 显示状态变化提示 - 使用激活版本
        let message = isEnabled ? "✅ 已启用" : "⏸️ 已暂停"
        activateAppForWindowDisplay {
            self.showIndicatorWithActivation(text: message, duration: 2.0)
        }
    }
    
    @objc private func quit() {
        NSApp.terminate(self)
    }
    
    // MARK: - 关键修复：应用激活方法
    
    private func activateAppForWindowDisplay(completion: @escaping () -> Void) {
        NSLog("🚀 激活应用以获得窗口显示权限")
        
        // 临时激活应用
        NSApp.activate(ignoringOtherApps: true)
        
        // 短暂延迟确保激活生效
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
            NSLog("✅ 应用已激活，执行窗口显示")
            completion()
            
            // 显示完成后，恢复后台状态（可选）
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) {
                // 让应用回到后台，但不影响已显示的窗口
                // 注意：这里不调用 hide()，让窗口保持显示
                NSLog("🔄 窗口显示完成")
            }
        }
    }
    
    private func showAlert(title: String, message: String, completion: (() -> Void)? = nil) {
        let alert = NSAlert()
        alert.messageText = title
        alert.informativeText = message
        alert.runModal()
        
        // 对话框自动激活了应用
        NSLog("✅ 对话框已关闭，应用已被激活")
        completion?()
    }
    
    // MARK: - 输入法监控
    
    private func startInputMethodMonitoring() {
        NSLog("🔍 启动输入法监控")
        updateCurrentInputMethod()
        
        // 监听输入法变化
        DistributedNotificationCenter.default().addObserver(
            self,
            selector: #selector(inputMethodDidChange),
            name: NSNotification.Name(kTISNotifySelectedKeyboardInputSourceChanged as String),
            object: nil
        )
        
        NSLog("✅ 输入法监控已启动")
    }
    
    @objc private func inputMethodDidChange() {
        NSLog("📝 检测到输入法变化通知")
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) {
            self.updateCurrentInputMethod()
        }
    }
    
    private func updateCurrentInputMethod() {
        let newMethod = getCurrentInputMethodName()
        
        if newMethod != currentInputMethod {
            NSLog("🔄 输入法变化: \(currentInputMethod) → \(newMethod)")
            currentInputMethod = newMethod
            
            DispatchQueue.main.async {
                self.updateStatusButton()
                
                // 使用激活版本显示指示器
                if self.isEnabled {
                    NSLog("💫 显示输入法变化指示器（激活版）...")
                    self.activateAppForWindowDisplay {
                        self.testCursorWithActivation()
                    }
                }
            }
        }
    }
    
    private func getCurrentInputMethodName() -> String {
        if NSEvent.modifierFlags.contains(.capsLock) {
            return "Caps"
        }
        
        guard let inputSource = TISCopyCurrentKeyboardInputSource()?.takeRetainedValue() else {
            return "EN"
        }
        
        if let localizedName = TISGetInputSourceProperty(inputSource, kTISPropertyLocalizedName) {
            let name = Unmanaged<CFString>.fromOpaque(localizedName).takeUnretainedValue() as String
            
            if name.contains("拼音") || name.contains("中文") || name.contains("简体") {
                return "中文"
            } else if name.contains("英") || name.lowercased().contains("abc") {
                return "EN"  
            } else {
                return String(name.prefix(6))
            }
        }
        
        return "EN"
    }
    
    // MARK: - 指示器显示（激活修复版）
    
    private func createIndicatorWindow() {
        indicatorWindow = NSPanel(
            contentRect: NSRect(x: 0, y: 0, width: 120, height: 50),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        
        guard let window = indicatorWindow else { return }
        
        // 使用适当的层级
        window.level = NSWindow.Level.floating
        window.backgroundColor = NSColor.systemBlue.withAlphaComponent(0.95)
        window.isOpaque = false
        window.hasShadow = true
        window.ignoresMouseEvents = true
        
        window.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
        
        // 添加文本标签
        let label = NSTextField()
        label.isEditable = false
        label.isSelectable = false  
        label.isBezeled = false
        label.backgroundColor = .clear
        label.textColor = .white
        label.font = NSFont.systemFont(ofSize: 18, weight: .bold)
        label.alignment = .center
        
        window.contentView?.addSubview(label)
        
        label.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: window.contentView!.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: window.contentView!.centerYAnchor)
        ])
        
        // 设置边框
        window.contentView?.wantsLayer = true
        window.contentView?.layer?.cornerRadius = 8
        window.contentView?.layer?.borderWidth = 2
        window.contentView?.layer?.borderColor = NSColor.white.cgColor
        
        NSLog("✅ 激活修复版指示器窗口已创建")
    }
    
    private func showSuperVisibleWindow() {
        NSLog("🔴 显示超明显窗口")
        
        // 创建临时的超大红色窗口
        let testWindow = NSPanel(
            contentRect: NSRect(x: 0, y: 0, width: 400, height: 200),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        
        testWindow.level = NSWindow.Level.floating
        testWindow.backgroundColor = NSColor.systemRed
        testWindow.isOpaque = true
        testWindow.hasShadow = true
        testWindow.ignoresMouseEvents = true
        
        // 添加大文字
        let label = NSTextField()
        label.isEditable = false
        label.isSelectable = false
        label.isBezeled = false
        label.backgroundColor = .clear
        label.textColor = .white
        label.font = NSFont.systemFont(ofSize: 32, weight: .bold)
        label.alignment = .center
        label.stringValue = "🔴 激活成功！"
        
        testWindow.contentView?.addSubview(label)
        
        label.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: testWindow.contentView!.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: testWindow.contentView!.centerYAnchor)
        ])
        
        // 显示在主屏幕中央
        if let screen = NSScreen.main {
            let centerX = screen.visibleFrame.origin.x + (screen.visibleFrame.width - 400) / 2
            let centerY = screen.visibleFrame.origin.y + (screen.visibleFrame.height - 200) / 2
            testWindow.setFrameOrigin(CGPoint(x: centerX, y: centerY))
            NSLog("🔴 超明显窗口位置: (\(centerX), \(centerY))")
        }
        
        testWindow.orderFront(nil)
        testWindow.alphaValue = 1.0
        
        NSLog("✅ 超明显指示器已显示")
        
        // 8秒后自动关闭
        DispatchQueue.main.asyncAfter(deadline: .now() + 8.0) {
            NSLog("⏰ 关闭超明显指示器")
            testWindow.orderOut(nil)
        }
    }
    
    private func getCursorPosition() -> CGPoint? {
        let systemElement = AXUIElementCreateSystemWide()
        var focusedElement: CFTypeRef?
        
        let focusResult = AXUIElementCopyAttributeValue(systemElement, kAXFocusedUIElementAttribute as CFString, &focusedElement)
        
        guard focusResult == .success, let element = focusedElement else {
            return nil
        }
        
        let uiElement = element as! AXUIElement
        var position: CFTypeRef?
        
        let posResult = AXUIElementCopyAttributeValue(uiElement, kAXPositionAttribute as CFString, &position)
        
        guard posResult == .success, let pos = position else {
            return nil
        }
        
        var point = CGPoint.zero
        if AXValueGetValue(pos as! AXValue, .cgPoint, &point) {
            return point
        }
        
        return nil
    }
    
    private func showIndicatorWithActivation(text: String, duration: TimeInterval = 3.0) {
        // 使用屏幕中央作为默认位置
        guard let screen = NSScreen.main else { return }
        let centerPos = CGPoint(
            x: screen.visibleFrame.origin.x + screen.visibleFrame.width / 2 - 60,
            y: screen.visibleFrame.origin.y + screen.visibleFrame.height / 2 - 25
        )
        showIndicatorWithActivation(at: centerPos, text: text, duration: duration)
    }
    
    private func showIndicatorWithActivation(at position: CGPoint, text: String, duration: TimeInterval = 3.0) {
        guard let window = indicatorWindow,
              let label = window.contentView?.subviews.first as? NSTextField else { 
            NSLog("❌ 指示器窗口不存在")
            return 
        }
        
        NSLog("📱 显示激活版指示器: '\(text)' 在位置 (\(Int(position.x)), \(Int(position.y)))")
        
        // 更新内容
        label.stringValue = text
        
        // 根据输入法设置颜色
        var bgColor = NSColor.controlBackgroundColor
        if text.contains("中") || text.contains("拼音") {
            bgColor = NSColor.systemBlue.withAlphaComponent(0.9)
            label.textColor = .white
        } else if text.contains("Caps") {
            bgColor = NSColor.systemOrange.withAlphaComponent(0.9)
            label.textColor = .white
        } else {
            label.textColor = .labelColor
        }
        window.backgroundColor = bgColor.withAlphaComponent(0.95)
        
        // 设置位置
        window.setFrameOrigin(position)
        
        // 显示窗口（应用已被激活）
        window.orderFront(nil)
        window.alphaValue = 1.0
        
        NSLog("✅ 激活版指示器已显示")
        
        // 指定时间后隐藏
        DispatchQueue.main.asyncAfter(deadline: .now() + duration) {
            NSLog("⏰ 隐藏激活版指示器")
            NSAnimationContext.runAnimationGroup({ context in
                context.duration = 0.3
                window.animator().alphaValue = 0.0
            }) {
                window.orderOut(nil)
            }
        }
    }
    
    private func checkPermissions() {
        let hasPermission = AXIsProcessTrusted()
        NSLog("权限状态: \(hasPermission)")
    }
} 