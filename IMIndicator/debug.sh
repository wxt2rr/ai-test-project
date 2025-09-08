#!/bin/bash

echo "🔍 IMIndicator 调试信息"
echo "========================"

# 检查应用是否运行
echo "1️⃣ 应用运行状态:"
if pgrep -f "IMIndicator" > /dev/null; then
    PID=$(pgrep -f "IMIndicator")
    echo "   ✅ IMIndicator 正在运行 (PID: $PID)"
    
    # 检查应用路径
    APP_PATH=$(ps -p $PID -o comm= 2>/dev/null)
    echo "   📁 应用路径: $APP_PATH"
else
    echo "   ❌ IMIndicator 未运行"
fi

echo ""
echo "2️⃣ 菜单栏图标检查:"
echo "   👀 请检查屏幕右上角菜单栏是否有以下图标:"
echo "      - 'ਅ' 或 '输' (文字)"
echo "      - ⌨️ (键盘图标)"
echo "      - 任何新出现的小图标"
echo ""

echo "3️⃣ 权限状态测试:"
echo "   🔐 现在会触发权限申请对话框..."
echo "   ⚠️  重要：这次应该是 'IMIndicator' 申请权限"
echo "   ⚠️  不应该是 'Terminal' 或 'iTerm' 申请权限"
echo ""

# 等待用户准备
read -p "👆 按回车键继续权限测试..." -r

# 使用 osascript 通过 IMIndicator 应用触发权限申请
osascript << 'EOF'
tell application "IMIndicator"
    activate
end tell
EOF

sleep 2

echo ""
echo "4️⃣ 预期结果:"
echo "   ✅ 应该弹出权限申请对话框"
echo "   ✅ 对话框应该显示 'IMIndicator 想要控制此电脑'"
echo "   ✅ 不应该是其他应用名称"
echo ""
echo "5️⃣ 下一步操作:"
echo "   如果看到正确的权限对话框:"
echo "   1. 点击 '打开系统偏好设置'"
echo "   2. 在辅助功能列表中找到并勾选 'IMIndicator'"
echo ""
echo "   如果没有看到权限对话框或者应用名称不对:"
echo "   1. 重新运行: ./debug.sh"
echo "   2. 或者手动打开系统偏好设置"
echo ""
echo "========================" 