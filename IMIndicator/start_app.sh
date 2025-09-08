#!/bin/bash

APP_PATH="/Users/wangxt/Library/Developer/Xcode/DerivedData/IMIndicator-dugdrebbujtpvsenaadaoifxsbly/Build/Products/Debug/IMIndicator.app/Contents/MacOS/IMIndicator"

echo "🚀 启动 IMIndicator..."
echo "应用路径: $APP_PATH"

# 检查可执行文件是否存在
if [ ! -x "$APP_PATH" ]; then
    echo "❌ 可执行文件不存在或没有执行权限"
    exit 1
fi

# 清理之前的进程
echo "🧹 清理旧进程..."
killall IMIndicator 2>/dev/null || true
sleep 1

# 启动应用并捕获输出
echo "▶️  启动应用..."
nohup "$APP_PATH" > app_output.log 2>&1 &
APP_PID=$!

echo "✅ 应用已启动 (PID: $APP_PID)"

# 等待一会儿检查是否成功启动
sleep 2

if kill -0 $APP_PID 2>/dev/null; then
    echo "✅ 应用正在运行"
    echo "📱 请检查菜单栏是否有图标"
    echo "📋 应用输出保存在: app_output.log"
else
    echo "❌ 应用启动失败"
    echo "🔍 查看错误日志:"
    cat app_output.log
fi 