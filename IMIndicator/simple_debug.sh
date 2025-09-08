#!/bin/bash

echo "🔍 IMIndicator 简单调试"
echo "========================"

# 1. 先查看菜单栏
echo "1️⃣ 菜单栏检查:"
echo "   👀 请现在就查看屏幕右上角菜单栏"
echo "   📍 在 WiFi、蓝牙、音量图标附近"
echo "   🔍 寻找: '输' 或 ⌨️ 或任何新图标"
echo ""

read -p "❓ 您看到菜单栏有新图标了吗? (y/n): " -r
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "✅ 好的！菜单栏图标正常"
    echo "   请点击该图标，应该能看到菜单选项"
else
    echo "❌ 菜单栏图标未显示，需要重新启动"
fi

echo ""
echo "2️⃣ 重新启动应用以触发权限申请:"
echo "   🛑 正在停止应用..."
killall IMIndicator 2>/dev/null
sleep 1

echo "   🚀 重新启动应用..."
APP_PATH="/Users/wangxt/Library/Developer/Xcode/DerivedData/IMIndicator-dugdrebbujtpvsenaadaoifxsbly/Build/Products/Debug/IMIndicator.app"
open "$APP_PATH"

echo "   ⏳ 等待3秒..."
sleep 3

echo ""
echo "3️⃣ 现在应该发生的事情:"
echo "   ✅ 弹出权限申请对话框"
echo "   ✅ 显示 'IMIndicator 想要控制此电脑'"
echo "   ✅ 菜单栏出现图标"
echo ""

# 检查应用是否启动
if pgrep -f "IMIndicator" > /dev/null; then
    echo "✅ 应用已重新启动"
    echo ""
    echo "4️⃣ 如果看到权限对话框："
    echo "   1. 点击 '打开系统偏好设置'"
    echo "   2. 在辅助功能列表找到 'IMIndicator'"
    echo "   3. 勾选 IMIndicator"
    echo "   4. 输入管理员密码"
    echo ""
    echo "5️⃣ 如果没有看到权限对话框："
    echo "   手动打开系统偏好设置："
    echo "   open 'x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility'"
else
    echo "❌ 应用启动失败"
fi

echo ""
echo "========================" 