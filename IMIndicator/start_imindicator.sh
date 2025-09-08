#!/bin/bash

# IMIndicator 启动脚本
# 使用方法: ./start_imindicator.sh

echo "🎉 启动 IMIndicator 输入法指示器（修复版）..."
echo "=============================================="

# 检查是否有正在运行的实例
existing_pid=$(ps aux | grep "IMIndicator.app/Contents/MacOS/IMIndicator" | grep -v grep | awk '{print $2}')

if [ ! -z "$existing_pid" ]; then
    echo "⚠️  检测到正在运行的 IMIndicator (PID: $existing_pid)"
    echo "是否要停止现有实例？ (y/n)"
    read -r response
    if [[ "$response" == "y" || "$response" == "Y" ]]; then
        echo "🛑 停止现有实例..."
        kill $existing_pid
        sleep 2
    else
        echo "ℹ️  保持现有实例继续运行"
        exit 0
    fi
fi

# 编译并启动
echo "🔧 编译 IMIndicator..."
if xcodebuild -project IMIndicator.xcodeproj -scheme IMIndicator build -quiet; then
    echo "✅ 编译成功"
    
    echo "🚀 启动 IMIndicator..."
    APP_PATH="/Users/wangxt/Library/Developer/Xcode/DerivedData/IMIndicator-dugdrebbujtpvsenaadaoifxsbly/Build/Products/Debug/IMIndicator.app/Contents/MacOS/IMIndicator"
    
    "$APP_PATH" > imindicator.log 2>&1 &
    APP_PID=$!
    
    echo "✅ IMIndicator 已启动 (PID: $APP_PID)"
    echo ""
    echo "📱 使用说明："
    echo "• 查看菜单栏右上角的输入法状态"
    echo "• 尝试切换输入法 (Cmd+空格)"
    echo "• 右键菜单栏图标查看更多选项"
    echo "• 日志文件: imindicator.log"
    echo ""
    echo "🎯 享受您的输入法指示器！"
    
else
    echo "❌ 编译失败"
    exit 1
fi 