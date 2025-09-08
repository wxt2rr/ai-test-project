import Cocoa
import Carbon

@main
struct DiagnosticIMIndicator {
    static func main() {
        let app = NSApplication.shared
        app.setActivationPolicy(.accessory)
        
        NSLog("🎉 IMIndicator 诊断版启动成功！")
        
        let controller = DiagnosticIMController()
        controller.start()
        
        app.run()
    }
}

class DiagnosticIMController: NSObject {
    private var statusItem: NSStatusItem!
    private var currentInputMethod = "EN"
    private var isEnabled = true
    private var indicatorWindow: NSPanel?
    
    func start() {
        NSLog("🚀 启动诊断版输入法控制器...")
        
        // 先显示屏幕信息
        logScreenInfo()
        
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
        
        NSLog("✅ 诊断版输入法控制器启动完成")
    }
    
    private func logScreenInfo() {
        NSLog("🖥️ 诊断屏幕信息:")
        
        if let mainScreen = NSScreen.main {
            NSLog("   主屏幕: \(mainScreen.frame)")
            NSLog("   可见区域: \(mainScreen.visibleFrame)")
        }
        
        NSLog("   所有屏幕数量: \(NSScreen.screens.count)")
        for (index, screen) in NSScreen.screens.enumerated() {
            NSLog("   屏幕\(index): \(screen.frame)")
        }
        
        let mousePos = NSEvent.mouseLocation
        NSLog("   当前鼠标位置: (\(mousePos.x), \(mousePos.y))")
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
        
        // 创建诊断菜单
        let menu = NSMenu()
        
        // 诊断测试
        let testVisibleItem = NSMenuItem(title: "🔴 超明显测试 (红色大框)", action: #selector(testSuperVisible), keyEquivalent: "")
        testVisibleItem.target = self
        menu.addItem(testVisibleItem)
        
        let testScreenCenterItem = NSMenuItem(title: "测试屏幕中央", action: #selector(testScreenCenter), keyEquivalent: "")
        testScreenCenterItem.target = self
        menu.addItem(testScreenCenterItem)
        
        let testFixedPositionItem = NSMenuItem(title: "测试固定位置 (100,100)", action: #selector(testFixedPosition), keyEquivalent: "")
        testFixedPositionItem.target = self
        menu.addItem(testFixedPositionItem)
        
        menu.addItem(NSMenuItem.separator())
        
        let testCursorItem = NSMenuItem(title: "测试光标位置", action: #selector(testCursorPosition), keyEquivalent: "")
        testCursorItem.target = self
        menu.addItem(testCursorItem)
        
        let testMouseItem = NSMenuItem(title: "测试鼠标位置", action: #selector(testMousePosition), keyEquivalent: "")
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
        
        NSLog("✅ 诊断菜单栏图标已创建")
    }
    
    private func updateStatusButton() {
        guard let button = statusItem.button else { return }
        
        let status = isEnabled ? "诊断: \(currentInputMethod)" : "已暂停"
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
    
    @objc private func testSuperVisible() {
        NSLog("🔴 测试超明显指示器")
        
        // 创建一个临时的超大红色窗口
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
        label.stringValue = "🔴 看到我了吗？"
        
        testWindow.contentView?.addSubview(label)
        
        label.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: testWindow.contentView!.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: testWindow.contentView!.centerYAnchor)
        ])
        
        // 显示在屏幕中央
        if let screen = NSScreen.main {
            let centerX = screen.visibleFrame.origin.x + (screen.visibleFrame.width - 400) / 2
            let centerY = screen.visibleFrame.origin.y + (screen.visibleFrame.height - 200) / 2
            testWindow.setFrameOrigin(CGPoint(x: centerX, y: centerY))
            NSLog("🔴 超明显窗口位置: (\(centerX), \(centerY))")
        }
        
        testWindow.orderFront(nil)
        testWindow.alphaValue = 1.0
        
        NSLog("✅ 超明显指示器已显示")
        
        // 10秒后自动关闭
        DispatchQueue.main.asyncAfter(deadline: .now() + 10.0) {
            NSLog("⏰ 关闭超明显指示器")
            testWindow.orderOut(nil)
        }
    }
    
    @objc private func testScreenCenter() {
        NSLog("🎯 测试屏幕中央")
        guard let screen = NSScreen.main else { return }
        let centerPos = CGPoint(
            x: screen.visibleFrame.origin.x + screen.visibleFrame.width / 2 - 60,
            y: screen.visibleFrame.origin.y + screen.visibleFrame.height / 2 - 25
        )
        NSLog("🎯 计算的中央位置: (\(centerPos.x), \(centerPos.y))")
        showDiagnosticIndicator(at: centerPos, text: "屏幕中央", duration: 8.0)
    }
    
    @objc private func testFixedPosition() {
        NSLog("📍 测试固定位置 (100, 100)")
        showDiagnosticIndicator(at: CGPoint(x: 100, y: 100), text: "固定位置", duration: 8.0)
    }
    
    @objc private func testCursorPosition() {
        NSLog("🖱️ 测试光标位置")
        let cursorPos = getCursorPosition()
        if let pos = cursorPos {
            NSLog("✅ 获取到光标位置: (\(pos.x), \(pos.y))")
            // 显示在光标正上方
            let adjustedPos = CGPoint(x: pos.x - 60, y: pos.y + 30)
            NSLog("📍 调整后位置: (\(adjustedPos.x), \(adjustedPos.y))")
            showDiagnosticIndicator(at: adjustedPos, text: "光标上方", duration: 8.0)
        } else {
            NSLog("❌ 无法获取光标位置")
            showAlert(title: "无法获取光标位置", message: "可能需要辅助功能权限，或者当前没有文本焦点。")
        }
    }
    
    @objc private func testMousePosition() {
        NSLog("🖱️ 测试鼠标位置")
        let mousePos = NSEvent.mouseLocation
        NSLog("🖱️ 鼠标位置: (\(mousePos.x), \(mousePos.y))")
        // 显示在鼠标上方
        let adjustedPos = CGPoint(x: mousePos.x - 60, y: mousePos.y + 30)
        showDiagnosticIndicator(at: adjustedPos, text: "鼠标上方", duration: 8.0)
    }
    
    @objc private func toggleIndicator() {
        isEnabled.toggle()
        updateStatusButton()
        NSLog("指示器\(isEnabled ? "已启用" : "已暂停")")
    }
    
    @objc private func quit() {
        NSApp.terminate(self)
    }
    
    private func showAlert(title: String, message: String) {
        let alert = NSAlert()
        alert.messageText = title
        alert.informativeText = message
        alert.runModal()
    }
    
    // MARK: - 输入法监控（简化版）
    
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
                
                // 测试时暂时禁用自动显示
                // if self.isEnabled {
                //     self.testCursorPosition()
                // }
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
    
    // MARK: - 诊断版指示器显示
    
    private func createIndicatorWindow() {
        indicatorWindow = NSPanel(
            contentRect: NSRect(x: 0, y: 0, width: 120, height: 50),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        
        guard let window = indicatorWindow else { return }
        
        // 使用更高的层级确保可见
        window.level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.modalPanelWindow)))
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
        
        // 设置更明显的边框
        window.contentView?.wantsLayer = true
        window.contentView?.layer?.cornerRadius = 8
        window.contentView?.layer?.borderWidth = 3
        window.contentView?.layer?.borderColor = NSColor.white.cgColor
        
        NSLog("✅ 诊断版指示器窗口已创建")
    }
    
    private func getCursorPosition() -> CGPoint? {
        let systemElement = AXUIElementCreateSystemWide()
        var focusedElement: CFTypeRef?
        
        let focusResult = AXUIElementCopyAttributeValue(systemElement, kAXFocusedUIElementAttribute as CFString, &focusedElement)
        NSLog("🔍 获取焦点元素结果: \(focusResult.rawValue)")
        
        guard focusResult == .success, let element = focusedElement else {
            NSLog("❌ 无法获取焦点元素")
            return nil
        }
        
        let uiElement = element as! AXUIElement
        var position: CFTypeRef?
        
        let posResult = AXUIElementCopyAttributeValue(uiElement, kAXPositionAttribute as CFString, &position)
        NSLog("🔍 获取位置属性结果: \(posResult.rawValue)")
        
        guard posResult == .success, let pos = position else {
            NSLog("❌ 无法获取位置属性")
            return nil
        }
        
        var point = CGPoint.zero
        if AXValueGetValue(pos as! AXValue, .cgPoint, &point) {
            NSLog("✅ 成功获取光标位置: (\(point.x), \(point.y))")
            return point
        }
        
        NSLog("❌ 无法提取位置坐标")
        return nil
    }
    
    private func showDiagnosticIndicator(at position: CGPoint, text: String, duration: TimeInterval = 8.0) {
        guard let window = indicatorWindow,
              let label = window.contentView?.subviews.first as? NSTextField else { 
            NSLog("❌ 诊断指示器窗口不存在")
            return 
        }
        
        NSLog("📱 显示诊断指示器: '\(text)' 在位置 (\(Int(position.x)), \(Int(position.y)))")
        
        // 检查位置是否在屏幕范围内
        if let screen = NSScreen.main {
            let screenBounds = screen.frame
            NSLog("🖥️ 屏幕边界: \(screenBounds)")
            
            if position.x < screenBounds.minX || position.x > screenBounds.maxX ||
               position.y < screenBounds.minY || position.y > screenBounds.maxY {
                NSLog("⚠️ 位置可能超出屏幕范围！")
            }
        }
        
        // 更新内容
        label.stringValue = text
        
        // 设置位置
        window.setFrameOrigin(position)
        
        // 强制显示
        window.orderFront(nil)
        window.alphaValue = 1.0
        
        NSLog("✅ 诊断指示器已显示，窗口层级: \(window.level.rawValue)")
        
        // 指定时间后隐藏
        DispatchQueue.main.asyncAfter(deadline: .now() + duration) {
            NSLog("⏰ 隐藏诊断指示器")
            window.orderOut(nil)
        }
    }
    
    private func checkPermissions() {
        let hasPermission = AXIsProcessTrusted()
        NSLog("权限状态: \(hasPermission)")
    }
} 