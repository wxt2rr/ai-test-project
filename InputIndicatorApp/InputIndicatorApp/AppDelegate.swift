import Cocoa
import Foundation
import OSLog

@main
class AppDelegate: NSObject, NSApplicationDelegate {
    
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "AppDelegate")
    private var coordinator: MainCoordinator!
    
    func applicationDidFinishLaunching(_ aNotification: Notification) {
        logger.info("🚀 INPUT INDICATOR APP 启动")
        print("🚀 INPUT INDICATOR APP 启动 - 这应该在终端显示")
        NSLog("🚀 INPUT INDICATOR APP 启动")
        
        // 检查应用程序类型
        let activationPolicy = NSApp.activationPolicy()
        print("应用程序激活策略: \(activationPolicy.rawValue)")
        logger.info("应用程序激活策略: \(activationPolicy.rawValue)")
        
        // 确保应用程序显示在Dock中
        print("设置应用程序为常规应用...")
        NSApp.setActivationPolicy(.regular)
        print("激活策略设置完成")
        
        // 创建基本菜单栏
        setupMenuBar()
        
        // 初始化主协调器
        coordinator = MainCoordinator()
        
        // 启动协调器（将处理所有功能）
        coordinator.start()
        
        logger.info("应用启动完成")
        print("应用启动完成 - AppDelegate")
        
        // 显式激活应用程序
        NSApp.activate(ignoringOtherApps: true)
        print("应用程序已激活")
    }
    
    func setupMenuBar() {
        print("创建菜单栏...")
        
        // 创建主菜单栏
        let mainMenu = NSMenu()
        
        // 创建应用程序菜单
        let appMenuItem = NSMenuItem()
        mainMenu.addItem(appMenuItem)
        
        let appMenu = NSMenu()
        appMenuItem.submenu = appMenu
        
        // 添加"偏好设置"菜单项
        let preferencesItem = NSMenuItem(
            title: "偏好设置...",
            action: #selector(showPreferencesFromMenu),
            keyEquivalent: ","
        )
        preferencesItem.target = self
        appMenu.addItem(preferencesItem)
        
        // 添加分隔符
        appMenu.addItem(NSMenuItem.separator())
        
        // 添加"退出"菜单项
        let quitItem = NSMenuItem(
            title: "退出 Input Indicator",
            action: #selector(NSApplication.terminate(_:)),
            keyEquivalent: "q"
        )
        appMenu.addItem(quitItem)
        
        // 设置主菜单
        NSApp.mainMenu = mainMenu
        
        print("菜单栏创建完成")
    }
    
    @objc func showPreferencesFromMenu() {
        print("菜单栏偏好设置被点击")
        coordinator?.showPreferences()
    }
    
    func applicationWillTerminate(_ aNotification: Notification) {
        logger.info("应用即将终止")
        print("应用即将终止")
        // 清理资源
        coordinator?.stop()
    }
    
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows flag: Bool) -> Bool {
        // 添加调试日志
        logger.info("🖱️ Dock 图标被点击 - hasVisibleWindows: \(flag)")
        print("🖱️ Dock 图标被点击 - hasVisibleWindows: \(flag)")
        NSLog("🖱️ Dock 图标被点击 - hasVisibleWindows: \(flag)")
        
        // 当用户点击Dock图标时，显示应用程序
        if !flag {
            logger.info("没有可见窗口，显示偏好设置")
            print("没有可见窗口，显示偏好设置")
            // 如果没有可见窗口，显示偏好设置
            coordinator?.showPreferences()
        } else {
            logger.info("已有可见窗口")
            print("已有可见窗口")
        }
        return true
    }
    
    // 添加更多委托方法进行调试
    func applicationDidBecomeActive(_ aNotification: Notification) {
        print("🎯 应用程序变为活跃状态")
        logger.info("应用程序变为活跃状态")
    }
    
    func applicationDidResignActive(_ aNotification: Notification) {
        print("😴 应用程序失去活跃状态")
        logger.info("应用程序失去活跃状态")
    }
} 