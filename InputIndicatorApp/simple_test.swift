#!/usr/bin/env swift

import Foundation
import Cocoa

// 测试基本Swift运行
print("Swift 测试开始")
fputs("Swift 测试开始 (stderr)\n", stderr)
fflush(stdout)
fflush(stderr)

// 测试NSApplication
print("测试 NSApplication")
fputs("测试 NSApplication (stderr)\n", stderr)
fflush(stdout)
fflush(stderr)

let app = NSApplication.shared
print("NSApplication 实例创建成功")
fputs("NSApplication 实例创建成功 (stderr)\n", stderr)
fflush(stdout)
fflush(stderr)

// 测试状态栏
print("测试状态栏创建")
fputs("测试状态栏创建 (stderr)\n", stderr)
fflush(stdout)
fflush(stderr)

let statusItem = NSStatusBar.system.statusItem(withLength: 50)
print("状态栏项目创建: \(statusItem)")
fputs("状态栏项目创建: \(statusItem) (stderr)\n", stderr)
fflush(stdout)
fflush(stderr)

if let button = statusItem.button {
    button.title = "TEST"
    print("状态栏按钮设置成功")
    fputs("状态栏按钮设置成功 (stderr)\n", stderr)
} else {
    print("状态栏按钮获取失败")
    fputs("状态栏按钮获取失败 (stderr)\n", stderr)
}

fflush(stdout)
fflush(stderr)

print("测试完成，按回车退出")
fputs("测试完成，按回车退出 (stderr)\n", stderr)
fflush(stdout)
fflush(stderr)

// 等待用户输入
_ = readLine()