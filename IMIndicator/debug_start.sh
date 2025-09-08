#!/bin/bash

echo "🔧 IMIndicator 调试启动"
echo "=========================="

# 清理旧进程
echo "1️⃣ 清理旧进程..."
killall IMIndicator 2>/dev/null || echo "   没有运行的进程"
sleep 1

# 检查权限状态
echo ""
echo "2️⃣ 检查权限状态..."
if [[ $(sqlite3 /Library/Application\ Support/com.apple.TCC/TCC.db "SELECT client FROM access WHERE service='kTCCServiceAccessibility' AND client LIKE '%IMIndicator%';" 2>/dev/null | wc -l) -gt 0 ]]; then
    echo "   ✅ 已在辅助功能列表中"
else
    echo "   ❌ 未在辅助功能列表中"
fi

# 编译应用
echo ""
echo "3️⃣ 重新编译..."
if xcodebuild -project IMIndicator.xcodeproj -scheme IMIndicator -configuration Debug build -quiet > build.log 2>&1; then
    echo "   ✅ 编译成功"
else
    echo "   ❌ 编译失败"
    echo "   查看错误日志:"
    tail -10 build.log
    exit 1
fi

# 启动应用
echo ""
echo "4️⃣ 启动应用..."
APP_PATH="/Users/wangxt/Library/Developer/Xcode/DerivedData/IMIndicator-dugdrebbujtpvsenaadaoifxsbly/Build/Products/Debug/IMIndicator.app/Contents/MacOS/IMIndicator"

if [[ ! -x "$APP_PATH" ]]; then
    echo "   ❌ 可执行文件不存在"
    exit 1
fi

# 使用 Console 方式启动以捕获所有输出
echo "   📱 启动应用并捕获日志..."
"$APP_PATH" > debug_output.log 2>&1 &
APP_PID=$!

echo "   ✅ 应用已启动 (PID: $APP_PID)"

# 等待应用完全启动
echo ""
echo "5️⃣ 监控启动状态..."
for i in {1..5}; do
    echo "   等待 $i/5 秒..."
    sleep 1
    
    if ! kill -0 $APP_PID 2>/dev/null; then
        echo "   ❌ 应用已退出"
        break
    fi
done

# 检查应用状态
echo ""
echo "6️⃣ 应用状态检查:"
if kill -0 $APP_PID 2>/dev/null; then
    echo "   ✅ 应用正在运行"
    echo "   📱 请检查菜单栏图标"
else
    echo "   ❌ 应用已停止"
fi

# 显示日志
echo ""
echo "7️⃣ 应用输出日志:"
echo "=========================="
if [[ -f debug_output.log ]]; then
    cat debug_output.log
else
    echo "   没有日志输出"
fi
echo "=========================="

echo ""
echo "8️⃣ 系统控制台日志 (最近10条):"
echo "=========================="
log show --predicate 'process == "IMIndicator"' --last 1m --info 2>/dev/null | tail -10 || echo "   无系统日志"
echo "=========================="

if kill -0 $APP_PID 2>/dev/null; then
    echo ""
    echo "✅ 调试完成 - 应用正在运行"
    echo "💡 如果菜单栏无图标，应用可能有界面问题"
    echo "💡 如果有权限对话框请点击允许"
else
    echo ""
    echo "❌ 调试完成 - 应用启动失败"
    echo "💡 请查看上方的错误日志"
fi 