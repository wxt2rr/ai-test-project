import Cocoa
import Carbon

@main
struct SimpleTestIMIndicator {
    static func main() {
        let app = NSApplication.shared
        app.setActivationPolicy(.accessory)
        
        NSLog("🎉 IMIndicator 简化测试版启动！")
        
        let controller = SimpleTestController()
        controller.start()
        
        app.run()
    }
}

class SimpleTestController: NSObject {
    private var statusItem: NSStatusItem!
    private var testWindow: NSPanel?
    
    func start() {
        NSLog("🚀 启动简化测试控制器...")
        
        createStatusItem()
        createTestWindow()
        
        NSLog("✅ 简化测试控制器启动完成")
    }
    
    private func createStatusItem() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        
        guard let button = statusItem.button else {
            NSLog("❌ 无法创建菜单栏按钮")
            return
        }
        
        button.title = "测试指示器"
        button.action = #selector(statusButtonClicked)
        button.target = self
        
        // 创建简单菜单
        let menu = NSMenu()
        
        let test1 = NSMenuItem(title: "测试 - 固定位置 (100,100)", action: #selector(testFixed100), keyEquivalent: "")
        test1.target = self
        menu.addItem(test1)
        
        let test2 = NSMenuItem(title: "测试 - 固定位置 (500,300)", action: #selector(testFixed500), keyEquivalent: "")
        test2.target = self
        menu.addItem(test2)
        
        let test3 = NSMenuItem(title: "测试 - 固定位置 (1000,500)", action: #selector(testFixed1000), keyEquivalent: "")
        test3.target = self
        menu.addItem(test3)
        
        menu.addItem(NSMenuItem.separator())
        
        let alertTest = NSMenuItem(title: "测试 - 系统弹框", action: #selector(testAlert), keyEquivalent: "")
        alertTest.target = self
        menu.addItem(alertTest)
        
        menu.addItem(NSMenuItem.separator())
        
        let quitItem = NSMenuItem(title: "退出", action: #selector(quit), keyEquivalent: "q")
        quitItem.target = self
        menu.addItem(quitItem)
        
        statusItem.menu = menu
        
        NSLog("✅ 简化菜单栏图标已创建")
    }
    
    @objc private func statusButtonClicked() {
        NSLog("🖱️ 菜单栏按钮被点击")
    }
    
    @objc private func testFixed100() {
        NSLog("🧪 测试固定位置 (100, 100)")
        showTest(at: CGPoint(x: 100, y: 100), text: "位置100")
    }
    
    @objc private func testFixed500() {
        NSLog("🧪 测试固定位置 (500, 300)")
        showTest(at: CGPoint(x: 500, y: 300), text: "位置500")
    }
    
    @objc private func testFixed1000() {
        NSLog("🧪 测试固定位置 (1000, 500)")
        showTest(at: CGPoint(x: 1000, y: 500), text: "位置1000")
    }
    
    @objc private func testAlert() {
        NSLog("🧪 测试系统弹框")
        let alert = NSAlert()
        alert.messageText = "系统弹框测试"
        alert.informativeText = "如果您能看到这个弹框，说明系统界面显示正常。\n现在测试我们的自定义窗口..."
        alert.runModal()
        
        // 弹框后立即显示我们的窗口
        showTest(at: CGPoint(x: 300, y: 400), text: "弹框后测试")
    }
    
    @objc private func quit() {
        NSApp.terminate(self)
    }
    
    private func createTestWindow() {
        // 创建更大、更明显的测试窗口
        testWindow = NSPanel(
            contentRect: NSRect(x: 0, y: 0, width: 200, height: 80),
            styleMask: [.borderless],
            backing: .buffered,
            defer: false
        )
        
        guard let window = testWindow else { return }
        
        // 使用最高层级
        window.level = NSWindow.Level(rawValue: Int(CGWindowLevelForKey(.maximumWindow)))
        window.backgroundColor = NSColor.systemRed.withAlphaComponent(0.9) // 红色更明显
        window.isOpaque = false
        window.hasShadow = true
        window.ignoresMouseEvents = true
        
        // 添加大字体标签
        let label = NSTextField()
        label.isEditable = false
        label.isSelectable = false  
        label.isBezeled = false
        label.backgroundColor = .clear
        label.textColor = .white
        label.font = NSFont.systemFont(ofSize: 24, weight: .bold) // 更大的字体
        label.alignment = .center
        
        window.contentView?.addSubview(label)
        
        label.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            label.centerXAnchor.constraint(equalTo: window.contentView!.centerXAnchor),
            label.centerYAnchor.constraint(equalTo: window.contentView!.centerYAnchor)
        ])
        
        // 设置边框
        window.contentView?.wantsLayer = true
        window.contentView?.layer?.cornerRadius = 12
        window.contentView?.layer?.borderWidth = 3
        window.contentView?.layer?.borderColor = NSColor.white.cgColor
        
        NSLog("✅ 测试窗口已创建 - 尺寸: 200x80, 红色背景, 白色边框")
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
        
        // 强制显示
        window.makeKeyAndOrderFront(nil)
        window.alphaValue = 1.0
        
        NSLog("✅ 测试窗口已显示")
        
        // 8秒后隐藏（更长时间）
        DispatchQueue.main.asyncAfter(deadline: .now() + 8.0) {
            NSLog("⏰ 隐藏测试窗口")
            window.orderOut(nil)
        }
    }
} 