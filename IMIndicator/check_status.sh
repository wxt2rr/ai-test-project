#!/bin/bash

echo "🔍 IMIndicator 状态检查"
echo "=========================="

# 检查应用是否在运行
echo "1️⃣ 检查应用运行状态..."
if pgrep -f "IMIndicator" > /dev/null; then
    echo "✅ IMIndicator 正在运行"
    echo "   进程ID: $(pgrep -f IMIndicator)"
else
    echo "❌ IMIndicator 未运行"
fi

echo ""
echo "2️⃣ 应用设计说明..."
echo "📱 IMIndicator 是后台应用，设计特点："
echo "   • 不在 Dock 栏显示图标（这是正常的）"
echo "   • 在菜单栏右上角显示小图标"
echo "   • 在光标附近显示输入法状态"

echo ""
echo "3️⃣ 查找菜单栏图标..."
echo "👀 请查看屏幕右上角菜单栏是否有以下图标之一："
echo "   🔤 (中文输入法)"
echo "   🔠 (英文输入法)" 
echo "   ⌨️ (键盘图标)"
echo "   输 (文字图标)"

echo ""
echo "4️⃣ 权限设置指导..."
echo "🔐 如果图标存在但功能不工作，需要设置权限："
echo "   1. 打开 '系统偏好设置'"
echo "   2. 进入 '安全性与隐私'"
echo "   3. 点击 '隐私' 标签"
echo "   4. 在左侧选择 '辅助功能'"
echo "   5. 查看右侧列表中是否有 'IMIndicator'"
echo "   6. 如果有，请勾选它"
echo "   7. 如果没有，请重新启动应用"

echo ""
echo "5️⃣ 测试功能..."
echo "⌨️ 如果权限已设置，功能测试："
echo "   • 打开任意文本编辑器"
echo "   • 点击输入框，光标附近应显示输入法状态"
echo "   • 切换输入法，状态应实时更新"
echo "   • 开始打字时，状态指示器应自动隐藏"

echo ""
echo "6️⃣ 快捷键..."
echo "⚡ 快捷键控制："
echo "   Cmd+Shift+I: 开关指示器"
echo ""
echo "==========================" 