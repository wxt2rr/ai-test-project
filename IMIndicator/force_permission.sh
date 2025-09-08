#!/bin/bash

echo "🔐 强制触发辅助功能权限请求"
echo "================================="

# 停止当前运行的应用
echo "1️⃣ 停止当前应用..."
killall IMIndicator 2>/dev/null || echo "应用未在运行"

# 等待一下
sleep 1

# 创建一个临时的权限测试脚本
echo "2️⃣ 创建权限测试..."
cat > /tmp/permission_test.swift << 'EOF'
import ApplicationServices
import Foundation

print("开始权限测试...")

// 立即请求权限
let options = [kAXTrustedCheckOptionPrompt.takeUnretainedValue() as String: true]
let result = AXIsProcessTrustedWithOptions(options as CFDictionary)

print("权限请求结果: \(result)")

if result {
    print("✅ 已有辅助功能权限")
} else {
    print("⚠️  需要在系统偏好设置中授予权限")
    print("应用应该已经出现在辅助功能列表中了")
}

exit(0)
EOF

# 编译并运行权限测试
echo "3️⃣ 运行权限测试..."
if command -v swift &> /dev/null; then
    swift /tmp/permission_test.swift 2>/dev/null
else
    echo "Swift 不可用，跳过测试"
fi

# 清理临时文件
rm -f /tmp/permission_test.swift

echo ""
echo "4️⃣ 重新启动 IMIndicator..."
APP_PATH=$(find /Users/$USER/Library/Developer/Xcode/DerivedData -name "IMIndicator.app" 2>/dev/null | head -1)

if [ -n "$APP_PATH" ]; then
    echo "启动: $APP_PATH"
    open "$APP_PATH"
    sleep 2
    
    if pgrep -f "IMIndicator" > /dev/null; then
        echo "✅ 应用已重新启动"
    else
        echo "❌ 应用启动失败"
    fi
else
    echo "❌ 未找到应用程序"
fi

echo ""
echo "5️⃣ 下一步操作..."
echo "📋 现在请按以下步骤操作："
echo ""
echo "   1. 打开 '系统偏好设置'"
echo "   2. 进入 '安全性与隐私'"
echo "   3. 点击 '隐私' 标签"
echo "   4. 在左侧选择 '辅助功能'"
echo "   5. 在右侧列表中查找 'IMIndicator'"
echo "   6. 如果找到，请勾选它"
echo "   7. 如果还是没有，请重新运行此脚本"
echo ""
echo "🎯 或者直接运行以下命令打开系统偏好设置："
echo "   open \"x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility\""
echo ""
echo "=================================" 