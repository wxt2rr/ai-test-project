import Cocoa
import OSLog

/// 简单的状态栏测试应用
@main
class SimpleTestApp: NSObject, NSApplicationDelegate {
    
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "SimpleTest")
    private var statusItem: NSStatusItem?
    
    func applicationDidFinishLaunching(_ notification: Notification) {
        logger.info("简单测试应用启动")
        print("简单测试应用启动")
        
        // 创建状态栏项目
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        
        if let statusItem = statusItem {
            logger.info("状态栏项目创建成功")
            print("状态栏项目创建成功")
            
            if let button = statusItem.button {
                logger.info("状态栏按钮存在")
                print("状态栏按钮存在")
                
                // 使用最简单的文本
                button.title = "OK"
                button.toolTip = "Simple Test"
                
                // 添加菜单
                let menu = NSMenu()
                menu.addItem(NSMenuItem(title: "测试成功", action: nil, keyEquivalent: ""))
                menu.addItem(NSMenuItem.separator())
                menu.addItem(NSMenuItem(title: "退出", action: #selector(quit), keyEquivalent: "q"))
                
                statusItem.menu = menu
                
                logger.info("状态栏设置完成")
                print("状态栏设置完成")
            } else {
                logger.error("状态栏按钮不存在")
                print("状态栏按钮不存在")
            }
        } else {
            logger.error("无法创建状态栏项目")
            print("无法创建状态栏项目")
        }
        
        // 设置为后台应用
        NSApp.setActivationPolicy(.accessory)
        
        logger.info("简单测试应用启动完成")
        print("简单测试应用启动完成")
    }
    
    @objc func quit() {
        NSApp.terminate(nil)
    }
}