import Cocoa
import Foundation
import OSLog

@main
class AppDelegate: NSObject, NSApplicationDelegate {
    
    override init() {
        super.init()
        
        // 多种方式输出，确保能被看到
        print("🔥 AppDelegate init() 被调用 - print")
        NSLog("🔥 AppDelegate init() 被调用 - NSLog")
        fwrite("🔥 AppDelegate init() 被调用 - fwrite\n", 1, 40, stderr)
        
        // 写入文件确认代码执行
        let testMessage = "🔥 AppDelegate init() 被调用 - 时间: \(Date())\n"
        if let data = testMessage.data(using: .utf8) {
            let url = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("AppDelegate_Test.log")
            try? data.write(to: url, options: [.atomic, .noFileProtection])
        }
        
        print("🔥 AppDelegate init() 完成")
    }
    
    func applicationDidFinishLaunching(_ aNotification: Notification) {
        // 使用所有可能的输出方式
        print("🚀 HELLO FROM SWIFT - print")
        NSLog("🚀 HELLO FROM SWIFT - NSLog")
        
        fwrite("🚀 HELLO FROM SWIFT - fwrite\n", 1, 30, stderr)
        
        // 强制刷新输出
        fflush(stdout)
        fflush(stderr)
        
        print("应用启动测试成功")
        NSLog("应用启动测试成功")
        
        // 写入文件确认代码执行
        let testMessage = "🚀 applicationDidFinishLaunching 被调用 - 时间: \(Date())\n"
        if let data = testMessage.data(using: .utf8) {
            let url = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("AppDelegate_Test.log")
            try? data.append(to: url)
        }
        
        // 创建一个简单的状态栏项目测试
        let statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        if let button = statusItem.button {
            button.title = "✓"
            button.toolTip = "测试状态栏图标"
            print("✅ 状态栏图标创建成功")
            NSLog("✅ 状态栏图标创建成功")
        } else {
            print("❌ 状态栏按钮创建失败")
            NSLog("❌ 状态栏按钮创建失败")
        }
    }
    
    func applicationWillTerminate(_ aNotification: Notification) {
        print("应用即将退出")
        NSLog("应用即将退出")
    }
}

// 扩展用于写入文件
extension Data {
    func append(to url: URL) throws {
        if FileManager.default.fileExists(atPath: url.path) {
            let fileHandle = try FileHandle(forWritingTo: url)
            defer { fileHandle.closeFile() }
            fileHandle.seekToEndOfFile()
            fileHandle.write(self)
        } else {
            try write(to: url, options: [.atomic, .noFileProtection])
        }
    }
}