import Cocoa
import Carbon

@main
struct FixedFinalIMIndicator {
    static func main() {
        let app = NSApplication.shared
        app.setActivationPolicy(.accessory)
        
        NSLog("🎉 IMIndicator 修复版启动成功！")
        
        let controller = FixedFinalIMController()
        controller.start()
        
        app.run()
    }
}

class FixedFinalIMController: NSObject {
    private var statusItem: NSStatusItem!
    private var currentInputMethod = "EN"
    private var isEnabled = true
    private var indicatorWindow: NSPanel?
    
    func start() {
        NSLog("🚀 启动修复版输入法控制器...")
        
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
        
        NSLog("✅ 修复版输入法控制器启动完成")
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
        
        // 创建完整功能菜单
        let menu = NSMenu()
        
        // 开关功能
        let toggleItem = NSMenuItem(title: "暂停/恢复指示器", action: #selector(toggleIndicator), keyEquivalent: "")
        toggleItem.target = self
        menu.addItem(toggleItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 测试功能
        let testCursorItem = NSMenuItem(title: "测试指示器(光标位置)", action: #selector(testIndicatorAtCursor), keyEquivalent: "")
        testCursorItem.target = self
        menu.addItem(testCursorItem)
        
        let testMouseItem = NSMenuItem(title: "测试指示器(鼠标位置)", action: #selector(testIndicatorAtMouse), keyEquivalent: "")
        testMouseItem.target = self
        menu.addItem(testMouseItem)
        
        let testCenterItem = NSMenuItem(title: "测试指示器(屏幕中央)", action: #selector(testIndicatorAtCenter), keyEquivalent: "")
        testCenterItem.target = self
        menu.addItem(testCenterItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 状态信息
        let statusMenuItem = NSMenuItem(title: "当前输入法: \(currentInputMethod)", action: nil, keyEquivalent: "")
        statusMenuItem.isEnabled = false
        menu.addItem(statusMenuItem)
        
        // 权限检查
        let permissionItem = NSMenuItem(title: "检查权限", action: #selector(checkPermissions), keyEquivalent: "")
        permissionItem.target = self
        menu.addItem(permissionItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 退出
        let quitItem = NSMenuItem(title: "退出", action: #selector(quit), keyEquivalent: "q")
        quitItem.target = self
        menu.addItem(quitItem)
        
        statusItem.menu = menu
        
        NSLog("✅ 完整功能菜单栏图标已创建")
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
        // 更新菜单中的状态信息
        if let menu = statusItem.menu,
           let statusMenuItem = menu.items.first(where: { $0.title.hasPrefix("当前输入法") }) {
            statusMenuItem.title = "当前输入法: \(currentInputMethod)"
        }
    }
    
    @objc private func toggleIndicator() {
        isEnabled.toggle()
        updateStatusButton()
        NSLog("指示器\(isEnabled ? "已启用" : "已暂停")")
        
        // 显示状态变化提示 - 使用非干扰模式
        let message = isEnabled ? "✅ 已启用" : "⏸️ 已暂停"
        showIndicatorNonIntrusive(text: message, duration: 2.0)
    }
    
    @objc private func testIndicatorAtCursor() {
        NSLog("🧪 测试指示器 - 光标位置")
        showIndicatorAtCursor(text: "测试@光标", duration: 5.0)
    }
    
    @objc private func testIndicatorAtMouse() {
        NSLog("🧪 测试指示器 - 鼠标位置")
        let mousePos = NSEvent.mouseLocation
        showIndicatorNonIntrusive(at: mousePos, text: "测试@鼠标", duration: 5.0)
    }
    
    @objc private func testIndicatorAtCenter() {
        NSLog("🧪 测试指示器 - 屏幕中央")
        guard let screen = NSScreen.main else { return }
        let centerPos = CGPoint(
            x: screen.visibleFrame.origin.x + screen.visibleFrame.width / 2 - 60,
            y: screen.visibleFrame.origin.y + screen.visibleFrame.height / 2 - 25
        )
        showIndicatorNonIntrusive(at: centerPos, text: "测试@中央", duration: 5.0)
    }
    
    @objc private func checkPermissions() {
        let hasPermission = AXIsProcessTrusted()
        NSLog("权限状态: \(hasPermission)")
        
        let alert = NSAlert()
        if hasPermission {
            alert.messageText = "✅ 权限正常"
            alert.informativeText = "IMIndicator 已获得辅助功能权限，可以正常显示光标指示器。"
        } else {
            alert.messageText = "⚠️ 需要权限"
            alert.informativeText = "IMIndicator 需要辅助功能权限来获取光标位置。\n\n请在系统偏好设置中启用辅助功能权限。"
            alert.addButton(withTitle: "打开设置")
            alert.addButton(withTitle: "稍后")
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
    
    // MARK: - 输入法监控（修复版）
    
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
        
        // ✅ 修复：减少定期检查频率，避免过度干扰
        Timer.scheduledTimer(withTimeInterval: 5.0, repeats: true) { _ in
            self.updateCurrentInputMethod()
        }
        
        NSLog("✅ 输入法监控已启动")
    }
    
    @objc private func inputMethodDidChange() {
        NSLog("📝 检测到输入法变化通知")
        
        // ✅ 修复：添加短暂延迟，避免与系统UI冲突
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
                
                // ✅ 修复：使用非干扰模式显示指示器
                if self.isEnabled {
                    NSLog("💫 显示输入法变化指示器（非干扰模式）...")
                    self.showIndicatorAtCursor(text: newMethod, duration: 3.0)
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
    
    // MARK: - 指示器显示（完全修复版，不干扰系统）
    
    private func createIndicatorWindow() {
        indicatorWindow = NSPanel(
            contentRect: NSRect(x: 0, y: 0, width: 120, height: 50),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        
        guard let window = indicatorWindow else { return }
        
        // ✅ 修复：使用适中的层级，不会干扰系统UI
        window.level = NSWindow.Level.floating
        window.backgroundColor = NSColor.controlBackgroundColor.withAlphaComponent(0.95)
        window.isOpaque = false
        window.hasShadow = true
        window.ignoresMouseEvents = true
        
        // ✅ 修复：设置窗口集合行为，避免干扰系统
        window.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
        
        // 添加文本标签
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
        
        // 设置圆角和边框
        window.contentView?.wantsLayer = true
        window.contentView?.layer?.cornerRadius = 8
        window.contentView?.layer?.borderWidth = 1
        window.contentView?.layer?.borderColor = NSColor.separatorColor.cgColor
        
        NSLog("✅ 修复版指示器窗口已创建")
    }
    
    // ✅ 修复：非干扰模式的光标指示器
    private func showIndicatorAtCursor(text: String, duration: TimeInterval = 3.0) {
        guard AXIsProcessTrusted() else { 
            NSLog("❌ 无辅助功能权限，使用鼠标位置")
            showIndicatorNonIntrusive(at: NSEvent.mouseLocation, text: text, duration: duration)
            return 
        }
        
        let cursorPos = getCursorPosition()
        if let pos = cursorPos {
            NSLog("📍 使用光标位置: (\(pos.x), \(pos.y))")
            showIndicatorNonIntrusive(at: pos, text: text, duration: duration)
        } else {
            NSLog("❌ 无法获取光标位置，使用鼠标位置")
            showIndicatorNonIntrusive(at: NSEvent.mouseLocation, text: text, duration: duration)
        }
    }
    
    private func showIndicatorNonIntrusive(text: String, duration: TimeInterval = 3.0) {
        // 使用屏幕中央作为默认位置
        guard let screen = NSScreen.main else { return }
        let centerPos = CGPoint(
            x: screen.visibleFrame.origin.x + screen.visibleFrame.width / 2 - 60,
            y: screen.visibleFrame.origin.y + screen.visibleFrame.height / 2 - 25
        )
        showIndicatorNonIntrusive(at: centerPos, text: text, duration: duration)
    }
    
    // ✅ 核心修复：完全非干扰的显示模式
    private func showIndicatorNonIntrusive(at position: CGPoint, text: String, duration: TimeInterval = 3.0) {
        // ❌ 删除：不再强制激活应用，避免干扰系统
        // NSApp.activate(ignoringOtherApps: true)
        
        // 直接显示，不抢夺焦点
        showIndicator(at: position, text: text, duration: duration)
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
    
    private func showIndicator(at position: CGPoint, text: String, duration: TimeInterval = 3.0) {
        guard let window = indicatorWindow,
              let label = window.contentView?.subviews.first as? NSTextField else { 
            NSLog("❌ 指示器窗口不存在")
            return 
        }
        
        NSLog("📱 显示指示器: '\(text)' 在位置 (\(Int(position.x)), \(Int(position.y)))")
        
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
        
        // ✅ 修复：位置调整为光标正上方
        let adjustedPos = CGPoint(x: position.x - 60, y: position.y + 20)
        window.setFrameOrigin(adjustedPos)
        
        // ✅ 修复：使用非干扰的显示方法
        window.orderFront(nil)  // 不使用 makeKeyAndOrderFront
        window.alphaValue = 1.0
        // 不调用 display() 避免强制刷新
        
        NSLog("✅ 指示器已显示（非干扰模式）")
        
        // 指定时间后隐藏
        DispatchQueue.main.asyncAfter(deadline: .now() + duration) {
            NSLog("⏰ 隐藏指示器")
            NSAnimationContext.runAnimationGroup({ context in
                context.duration = 0.3
                window.animator().alphaValue = 0.0
            }) {
                window.orderOut(nil)
            }
        }
    }
} 