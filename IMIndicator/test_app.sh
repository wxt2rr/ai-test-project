#!/bin/bash

echo "🎯 IMIndicator 应用测试"
echo "========================"

# 检查新进程
NEW_PID=$(ps aux | grep "IMIndicator" | grep -v "NSDocumentRevisionsDebugMode" | grep -v grep | awk '{print $2}' | head -1)

if [[ -n "$NEW_PID" ]]; then
    echo "✅ 新应用进程正在运行 (PID: $NEW_PID)"
else
    echo "❌ 没有找到新进程"
    exit 1
fi

echo ""
echo "📱 菜单栏检查："
echo "   👀 请查看屏幕右上角菜单栏"
echo "   🔍 寻找: '输' 或 ⌨️ 图标"
echo "   📍 位置: 在 WiFi、蓝牙、音量图标附近"
echo ""

read -p "❓ 您看到菜单栏有图标吗? (y/n): " -r
echo ""

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "✅ 太好了！菜单栏图标正常显示"
    echo ""
    echo "🔐 权限测试："
    echo "   点击菜单栏图标，应该能看到菜单"
    echo "   如果应用需要权限，会自动弹出对话框"
    echo ""
    echo "📝 权限对话框应该显示："
    echo "   'IMIndicator 想要控制此电脑'"
    echo ""
    echo "✅ 如果看到权限对话框，请："
    echo "   1. 点击 '打开系统偏好设置'"
    echo "   2. 找到并勾选 'IMIndicator'"
    echo "   3. 输入管理员密码"
    echo ""
    echo "✅ 然后测试功能："
    echo "   1. 打开文本编辑器或任何文本应用"
    echo "   2. 切换输入法 (Control + Space)"
    echo "   3. 观察光标附近是否显示输入法状态"
    
else
    echo "❌ 菜单栏图标未显示"
    echo ""
    echo "🔧 可能的解决方案："
    echo "   1. 重启应用："
    echo "      killall IMIndicator"
    echo "      ./test_app.sh"
    echo ""
    echo "   2. 检查系统设置：打开'显示与亮度'，确保菜单栏未被隐藏"
    echo ""
    echo "   3. 尝试手动触发权限申请："
    echo "      开放系统偏好设置 > 安全性与隐私 > 辅助功能"
fi

echo ""
echo "========================" 