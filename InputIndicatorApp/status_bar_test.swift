#!/usr/bin/env swift

import Cocoa

class StatusBarTest: NSObject, NSApplicationDelegate {
    var statusItem: NSStatusItem?
    
    func applicationDidFinishLaunching(_ notification: Notification) {
        print("🚀 状态栏测试开始")
        
        // 创建状态栏项目
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        
        guard let statusItem = statusItem else {
            print("❌ 状态栏创建失败")
            return
        }
        
        print("✅ 状态栏创建成功")
        
        if let button = statusItem.button {
            print("✅ 按钮存在")
            button.title = "✓"
            button.toolTip = "状态栏测试成功"
            
            let menu = NSMenu()
            menu.addItem(NSMenuItem(title: "🎉 测试成功！", action: nil, keyEquivalent: ""))
            menu.addItem(NSMenuItem.separator())
            menu.addItem(NSMenuItem(title: "退出", action: #selector(quit), keyEquivalent: "q"))
            
            statusItem.menu = menu
            print("✅ 菜单设置完成")
        } else {
            print("❌ 按钮不存在")
        }
        
        print("🎯 请检查状态栏是否显示 ✓ 图标")
    }
    
    @objc func quit() {
        NSApp.terminate(nil)
    }
}

let app = NSApplication.shared
let delegate = StatusBarTest()
app.delegate = delegate
app.run()