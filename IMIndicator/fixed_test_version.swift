import Cocoa
import Carbon

@main
struct FixedTestIMIndicator {
    static func main() {
        let app = NSApplication.shared
        app.setActivationPolicy(.accessory)
        
        NSLog("🎉 IMIndicator 修复测试版启动！")
        
        let controller = FixedTestController()
        controller.start()
        
        app.run()
    }
}

class FixedTestController: NSObject {
    private var statusItem: NSStatusItem!
    private var testWindow: NSPanel?
    
    func start() {
        NSLog("🚀 启动修复测试控制器...")
        
        createStatusItem()
        createTestWindow()
        
        NSLog("✅ 修复测试控制器启动完成")
    }
    
    private func createStatusItem() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        
        guard let button = statusItem.button else {
            NSLog("❌ 无法创建菜单栏按钮")
            return
        }
        
        button.title = "修复测试"
        button.action = #selector(statusButtonClicked)
        button.target = self
        
        // 创建测试菜单
        let menu = NSMenu()
        
        let test1 = NSMenuItem(title: "激活应用+测试位置1", action: #selector(testWithActivation1), keyEquivalent: "")
        test1.target = self
        menu.addItem(test1)
        
        let test2 = NSMenuItem(title: "激活应用+测试位置2", action: #selector(testWithActivation2), keyEquivalent: "")
        test2.target = self
        menu.addItem(test2)
        
        let test3 = NSMenuItem(title: "激活应用+测试位置3", action: #selector(testWithActivation3), keyEquivalent: "")
        test3.target = self
        menu.addItem(test3)
        
        menu.addItem(NSMenuItem.separator())
        
        let screenTest = NSMenuItem(title: "测试屏幕信息", action: #selector(testScreenInfo), keyEquivalent: "")
        screenTest.target = self
        menu.addItem(screenTest)
        
        menu.addItem(NSMenuItem.separator())
        
        let originalTest = NSMenuItem(title: "原始固定位置测试", action: #selector(testOriginalFixed), keyEquivalent: "")
        originalTest.target = self
        menu.addItem(originalTest)
        
        let alertTest = NSMenuItem(title: "系统弹框测试", action: #selector(testAlert), keyEquivalent: "")
        alertTest.target = self
        menu.addItem(alertTest)
        
        menu.addItem(NSMenuItem.separator())
        
        let quitItem = NSMenuItem(title: "退出", action: #selector(quit), keyEquivalent: "q")
        quitItem.target = self
        menu.addItem(quitItem)
        
        statusItem.menu = menu
        
        NSLog("✅ 修复菜单栏图标已创建")
    }
    
    @objc private func statusButtonClicked() {
        NSLog("🖱️ 菜单栏按钮被点击")
    }
    
    // 激活应用后测试
    @objc private func testWithActivation1() {
        NSLog("🧪 激活应用+测试位置1")
        activateAppThenShow(at: getScreenSafePosition1(), text: "激活测试1")
    }
    
    @objc private func testWithActivation2() {
        NSLog("🧪 激活应用+测试位置2")
        activateAppThenShow(at: getScreenSafePosition2(), text: "激活测试2")
    }
    
    @objc private func testWithActivation3() {
        NSLog("🧪 激活应用+测试位置3")
        activateAppThenShow(at: getScreenSafePosition3(), text: "激活测试3")
    }
    
    @objc private func testScreenInfo() {
        NSLog("🧪 测试屏幕信息")
        
        guard let screen = NSScreen.main else {
            NSLog("❌ 无法获取主屏幕")
            return
        }
        
        let frame = screen.frame
        let visibleFrame = screen.visibleFrame
        
        NSLog("🖥️ 主屏幕信息:")
        NSLog("   完整尺寸: \(frame)")
        NSLog("   可见区域: \(visibleFrame)")
        
        let alert = NSAlert()
        alert.messageText = "屏幕信息"
        alert.informativeText = """
        主屏幕信息：
        
        完整尺寸: \(Int(frame.width))×\(Int(frame.height))
        起始位置: (\(Int(frame.origin.x)), \(Int(frame.origin.y)))
        
        可见区域: \(Int(visibleFrame.width))×\(Int(visibleFrame.height))
        可见位置: (\(Int(visibleFrame.origin.x)), \(Int(visibleFrame.origin.y)))
        
        测试位置将基于可见区域计算
        """
        alert.runModal()
        
        // 显示在可见区域中心
        let centerPos = CGPoint(
            x: visibleFrame.origin.x + visibleFrame.width / 2 - 100,
            y: visibleFrame.origin.y + visibleFrame.height / 2 - 40
        )
        showTest(at: centerPos, text: "屏幕中心")
    }
    
    @objc private func testOriginalFixed() {
        NSLog("🧪 原始固定位置测试")
        showTest(at: CGPoint(x: 200, y: 200), text: "原始200,200")
    }
    
    @objc private func testAlert() {
        NSLog("🧪 系统弹框测试")
        let alert = NSAlert()
        alert.messageText = "系统弹框测试"
        alert.informativeText = "点击确定后会显示红色测试窗口"
        alert.runModal()
        
        // 弹框后显示
        showTest(at: CGPoint(x: 400, y: 300), text: "弹框后")
    }
    
    @objc private func quit() {
        NSApp.terminate(self)
    }
    
    // 获取屏幕安全位置
    private func getScreenSafePosition1() -> CGPoint {
        guard let screen = NSScreen.main else { return CGPoint(x: 100, y: 100) }
        let frame = screen.visibleFrame
        return CGPoint(
            x: frame.origin.x + 50, 
            y: frame.origin.y + frame.height - 150 // 从顶部150像素
        )
    }
    
    private func getScreenSafePosition2() -> CGPoint {
        guard let screen = NSScreen.main else { return CGPoint(x: 300, y: 300) }
        let frame = screen.visibleFrame
        return CGPoint(
            x: frame.origin.x + frame.width / 2 - 100, 
            y: frame.origin.y + frame.height / 2 - 40 // 屏幕中心
        )
    }
    
    private func getScreenSafePosition3() -> CGPoint {
        guard let screen = NSScreen.main else { return CGPoint(x: 500, y: 500) }
        let frame = screen.visibleFrame
        return CGPoint(
            x: frame.origin.x + frame.width - 250, 
            y: frame.origin.y + 100 // 右下角
        )
    }
    
    // 激活应用后显示窗口
    private func activateAppThenShow(at position: CGPoint, text: String) {
        // 先激活应用
        NSApp.activate(ignoringOtherApps: true)
        
        // 短暂延迟后显示窗口
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
            self.showTest(at: position, text: text)
        }
    }
    
    private func createTestWindow() {
        // 创建测试窗口
        testWindow = NSPanel(
            contentRect: NSRect(x: 0, y: 0, width: 200, height: 80),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        
        guard let window = testWindow else { return }
        
        // 设置窗口属性
        window.level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.maximumWindow)))
        window.backgroundColor = NSColor.systemRed.withAlphaComponent(0.9)
        window.isOpaque = false
        window.hasShadow = true
        window.ignoresMouseEvents = true
        
        // 关键：设置窗口集合行为
        window.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
        
        // 添加标签
        let label = NSTextField()
        label.isEditable = false
        label.isSelectable = false  
        label.isBezeled = false
        label.backgroundColor = .clear
        label.textColor = .white
        label.font = NSFont.systemFont(ofSize: 24, weight: .bold)
        label.alignment = .center
        
        window.contentView?.addSubview(label)
        
        label.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: window.contentView!.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: window.contentView!.centerYAnchor)
        ])
        
        // 设置样式
        window.contentView?.wantsLayer = true
        window.contentView?.layer?.cornerRadius = 12
        window.contentView?.layer?.borderWidth = 3
        window.contentView?.layer?.borderColor = NSColor.white.cgColor
        
        NSLog("✅ 修复测试窗口已创建")
    }
    
    private func showTest(at position: CGPoint, text: String) {
        guard let window = testWindow,
              let label = window.contentView?.subviews.first as? NSTextField else { 
            NSLog("❌ 测试窗口不存在")
            return 
        }
        
        NSLog("📍 显示测试窗口 - 位置: (\(position.x), \(position.y)), 文字: '\(text)'")
        
        // 更新文字
        label.stringValue = text
        
        // 设置位置
        window.setFrameOrigin(position)
        
        // 多种方式显示窗口
        window.orderFront(nil)
        window.makeKeyAndOrderFront(nil)
        window.alphaValue = 1.0
        
        // 强制刷新
        window.display()
        
        NSLog("✅ 测试窗口已显示，使用多种显示方法")
        
        // 10秒后隐藏
        DispatchQueue.main.asyncAfter(deadline: .now() + 10.0) {
            NSLog("⏰ 隐藏测试窗口")
            window.orderOut(nil)
        }
    }
} 