#!/bin/bash

echo "🚀 IMIndicator 启动脚本"
echo "========================"

# 停止现有进程
killall IMIndicator 2>/dev/null

echo "选择运行模式："
echo "1️⃣  测试模式 (确保基本功能工作)"
echo "2️⃣  完整模式 (尝试运行完整应用)"
echo "3️⃣  诊断模式 (详细调试信息)"
echo ""

read -p "请选择 (1/2/3): " choice

case $choice in
    1)
        echo ""
        echo "🧪 测试模式 - 运行基本功能版本"
        echo "================================"
        
        # 创建临时测试版本
        cat > temp_test_app.swift << 'EOF'
import Cocoa

@main
struct TestApp {
    static func main() {
        let app = NSApplication.shared
        app.setActivationPolicy(.accessory)
        
        NSLog("🎉 IMIndicator 测试版启动成功！")
        
        let statusItem = NSStatusBar.system.statusItem(withLength: 50)
        statusItem.button?.title = "输入法测试"
        statusItem.button?.action = #selector(TestAppController.clicked)
        statusItem.button?.target = TestAppController.shared
        
        NSLog("✅ 菜单栏图标已创建")
        
        // 3秒后申请权限
        DispatchQueue.main.asyncAfter(deadline: .now() + 3.0) {
            let options = [kAXTrustedCheckOptionPrompt.takeUnretainedValue() as String: true]
            let hasPermission = AXIsProcessTrustedWithOptions(options as CFDictionary)
            NSLog("权限状态: \(hasPermission)")
        }
        
        app.run()
    }
}

class TestAppController: NSObject {
    static let shared = TestAppController()
    
    @objc func clicked() {
        NSLog("图标被点击！")
        let alert = NSAlert()
        alert.messageText = "🎉 测试成功！"
        alert.informativeText = "IMIndicator 基本功能正常工作！"
        alert.runModal()
    }
}
EOF
        
        # 编译并运行测试版本
        mv IMIndicator/App/AppDelegate.swift IMIndicator/App/AppDelegate.swift.backup
        cp temp_test_app.swift IMIndicator/App/AppDelegate.swift
        
        echo "正在编译测试版本..."
        if xcodebuild -project IMIndicator.xcodeproj -scheme IMIndicator build -quiet; then
            echo "✅ 编译成功"
            echo "🚀 启动测试应用..."
            
            APP_PATH="/Users/wangxt/Library/Developer/Xcode/DerivedData/IMIndicator-dugdrebbujtpvsenaadaoifxsbly/Build/Products/Debug/IMIndicator.app"
            open "$APP_PATH"
            
            echo ""
            echo "🎯 测试项目："
            echo "1. 查看菜单栏是否有 '输入法测试' 图标"
            echo "2. 点击图标是否有反应"
            echo "3. 是否弹出权限申请对话框"
            echo ""
            echo "如果以上都正常，说明基础功能工作！"
        else
            echo "❌ 编译失败"
        fi
        
        # 恢复原文件
        mv IMIndicator/App/AppDelegate.swift.backup IMIndicator/App/AppDelegate.swift 2>/dev/null
        rm -f temp_test_app.swift
        ;;
        
    2)
        echo ""
        echo "🔧 完整模式 - 运行完整应用"
        echo "========================="
        
        echo "编译完整应用..."
        if xcodebuild -project IMIndicator.xcodeproj -scheme IMIndicator build -quiet; then
            echo "✅ 编译成功"
            APP_PATH="/Users/wangxt/Library/Developer/Xcode/DerivedData/IMIndicator-dugdrebbujtpvsenaadaoifxsbly/Build/Products/Debug/IMIndicator.app"
            
            echo "🚀 启动完整应用..."
            open "$APP_PATH" &
            
            echo "⏳ 等待启动..."
            sleep 3
            
            echo "🔍 检查应用状态..."
            if pgrep -f "IMIndicator" > /dev/null; then
                echo "✅ 应用正在运行"
                echo ""
                echo "📱 请检查："
                echo "1. 菜单栏是否有输入法图标"
                echo "2. 点击图标是否有反应"  
                echo "3. 是否弹出权限申请对话框"
                echo ""
                echo "💡 如果菜单栏无图标，请使用测试模式（选项1）"
            else
                echo "❌ 应用启动失败"
                echo "💡 建议使用测试模式（选项1）"
            fi
        else
            echo "❌ 编译失败"
        fi
        ;;
        
    3)
        echo ""
        echo "🔍 诊断模式 - 详细调试"
        echo "===================="
        
        ./debug_start.sh
        ;;
        
    *)
        echo "❌ 无效选择"
        exit 1
        ;;
esac

echo ""
echo "========================"
echo "🏁 脚本执行完成"
echo ""
echo "📋 下一步："
echo "• 如果看到菜单栏图标 → 点击测试功能"
echo "• 如果看到权限对话框 → 按指示授权"
echo "• 如果什么都没有 → 重新运行此脚本，选择测试模式" 