# Input Indicator - 开发与调试指南

## 📋 项目概述

Input Indicator 是一个现代化的 macOS 输入法状态显示工具，在光标附近实时显示当前输入法状态，支持智能显示逻辑和快捷键操作。

## 🏗️ 项目架构

### 核心架构模式
- **MVC + Coordinator 模式**: 清晰的职责分离和流程管理
- **观察者模式**: 模块间松耦合通信
- **单例模式**: 管理器类的全局访问

### 主要模块
```
InputIndicator/
├── AppDelegate.swift                    # 应用主入口
├── Core/                               # 核心功能模块
│   ├── MainCoordinator.swift           # 主协调器
│   ├── InputMethodMonitor.swift        # 输入法监听
│   ├── CursorTracker.swift             # 光标跟踪
│   ├── InputActivityMonitor.swift      # 输入活动检测
│   ├── PermissionManager.swift         # 权限管理
│   ├── HotkeyManager.swift             # 快捷键管理
│   └── PreferencesManager.swift        # 偏好设置
├── UI/                                 # 用户界面
│   ├── FloatingIndicatorWindow.swift   # 悬浮指示器
│   ├── StatusMenuController.swift      # 状态栏菜单
│   └── PreferencesWindowController.swift # 偏好设置界面
├── Models/                             # 数据模型
│   └── InputModels.swift               # 输入法相关模型
└── Resources/                          # 资源文件
```

## 🛠️ 开发环境设置

### 系统要求
- macOS 10.15 (Catalina) 或更高版本
- Xcode 12.0 或更高版本
- Swift 5.0 或更高版本

### 依赖项
- **系统框架**: Cocoa, Carbon, ApplicationServices
- **权限**: 辅助功能权限 (Accessibility)

### 开发工具
```bash
# 检查 Swift 版本
swift --version

# 检查 Xcode 版本
xcodebuild -version
```

## 🚀 构建和运行

### 方法 1: 使用 Xcode
1. 打开项目目录：
   ```bash
   cd /Users/wangxt/myspace/aaa
   ```

2. 创建 Xcode 项目：
   ```bash
   # 创建新的 Xcode 项目
   # 项目类型: macOS App
   # Bundle Identifier: com.moderntools.inputindicator
   # 语言: Swift
   # 界面: AppKit
   ```

3. 将所有源文件添加到项目中
4. 配置 Info.plist 文件
5. 设置签名和权限
6. 构建并运行 (Cmd+R)

### 方法 2: 使用 Swift Package Manager
```bash
# 构建项目
swift build

# 运行项目
swift run

# 运行测试
swift test
```

### 方法 3: 使用命令行构建
```bash
# 编译所有 Swift 文件
swiftc -o InputIndicator \
  InputIndicator/*.swift \
  InputIndicator/Core/*.swift \
  InputIndicator/UI/*.swift \
  InputIndicator/Models/*.swift \
  -framework Cocoa \
  -framework Carbon \
  -framework ApplicationServices

# 运行应用
./InputIndicator
```

## 🔧 调试指南

### 1. 权限调试
```bash
# 检查辅助功能权限
sqlite3 ~/Library/Application\ Support/com.apple.TCC/TCC.db \
  "SELECT client,auth_value FROM access WHERE service='kTCCServiceAccessibility';"

# 重置权限 (需要重新授权)
sudo tccutil reset Accessibility com.moderntools.inputindicator
```

### 2. 日志调试
```swift
# 启用详细日志
Logger.init(subsystem: "com.moderntools.inputindicator", category: "Debug")

# 在控制台查看日志
log show --predicate 'subsystem == "com.moderntools.inputindicator"' --info
```

### 3. 内存调试
```bash
# 使用 Instruments 进行内存分析
instruments -t "Leaks" -D trace.trace ./InputIndicator

# 检查内存泄漏
leaks InputIndicator
```

### 4. 性能调试
```swift
# 性能测试代码示例
import os.signpost

let log = OSLog(subsystem: "com.moderntools.inputindicator", category: .pointsOfInterest)
os_signpost(.begin, log: log, name: "cursor-tracking")
// 执行光标跟踪代码
os_signpost(.end, log: log, name: "cursor-tracking")
```

## 🧪 测试

### 运行单元测试
```bash
# 运行所有测试
swift test

# 运行特定测试
swift test --filter InputIndicatorTests.testInputMethodIdentification

# 生成测试覆盖率报告
swift test --enable-code-coverage
```

### 测试用例覆盖
- ✅ 输入法识别和转换
- ✅ 按键组合处理
- ✅ 偏好设置序列化
- ✅ 活动监控逻辑
- ✅ 权限检查机制
- ✅ 性能基准测试

### 手动测试清单
- [ ] 权限申请流程
- [ ] 输入法切换检测
- [ ] 光标位置跟踪
- [ ] 指示器显示/隐藏逻辑
- [ ] 快捷键响应
- [ ] 偏好设置保存/加载
- [ ] 多显示器支持
- [ ] 系统兼容性

## 🐛 常见问题排查

### 1. 应用无法启动
```bash
# 检查权限
sudo spctl --assess --type execute InputIndicator.app

# 查看系统日志
log show --predicate 'eventMessage contains "InputIndicator"' --last 1h
```

### 2. 无法获取光标位置
```swift
// 检查辅助功能权限
let trusted = AXIsProcessTrusted()
print("Accessibility permission: \(trusted)")

// 测试基本的辅助功能调用
let systemElement = AXUIElementCreateSystemWide()
var focusedElement: CFTypeRef?
let result = AXUIElementCopyAttributeValue(systemElement, kAXFocusedUIElementAttribute, &focusedElement)
print("Focus result: \(result)")
```

### 3. 输入法监听失效
```swift
// 检查 Carbon Events 注册
let status = InstallEventHandler(...)
print("Carbon Events status: \(status)")

// 验证 TIS 输入源
let currentSource = TISCopyCurrentKeyboardInputSource().takeRetainedValue()
let sourceID = TISGetInputSourceProperty(currentSource, kTISPropertyInputSourceID)
print("Current input source: \(String(describing: sourceID))")
```

### 4. 快捷键冲突
```swift
// 检查快捷键注册状态
let hotkeyStatus = RegisterEventHotKey(...)
print("Hotkey registration: \(hotkeyStatus)")

// 列出已注册的快捷键
for (action, registration) in registeredHotkeys {
    print("\(action): \(registration.keyCombo.displayString)")
}
```

## 📊 性能优化

### 1. 内存优化
- 使用弱引用避免循环引用
- 及时释放不需要的对象
- 优化图像和视图缓存

### 2. CPU 优化
- 限制光标跟踪频率 (60 FPS)
- 使用异步队列处理耗时操作
- 减少不必要的计算

### 3. 电池优化
- 智能启停监听服务
- 优化定时器使用
- 避免不必要的系统调用

## 🔒 安全考虑

### 1. 权限最小化
- 只申请必需的权限
- 明确说明权限用途
- 提供权限撤销选项

### 2. 数据保护
- 不记录用户输入内容
- 本地存储敏感配置
- 使用沙盒机制

### 3. 代码签名
```bash
# 签名应用
codesign --force --deep --sign "Developer ID Application: Your Name" InputIndicator.app

# 验证签名
codesign --verify --deep --strict InputIndicator.app
spctl --assess --type execute InputIndicator.app
```

## 📦 分发准备

### 1. 创建分发包
```bash
# 创建 DMG 文件
hdiutil create -volname "Input Indicator" -srcfolder InputIndicator.app -ov -format UDZO InputIndicator.dmg

# 创建 ZIP 文件
ditto -c -k --sequesterRsrc --keepParent InputIndicator.app InputIndicator.zip
```

### 2. 公证流程
```bash
# 上传到 Apple 进行公证
xcrun altool --notarize-app --primary-bundle-id "com.moderntools.inputindicator" \
  --username "your-apple-id" --password "@keychain:AC_PASSWORD" --file InputIndicator.dmg

# 检查公证状态
xcrun altool --notarization-info [RequestUUID] \
  --username "your-apple-id" --password "@keychain:AC_PASSWORD"

# 装订公证票据
xcrun stapler staple InputIndicator.dmg
```

## 📝 开发最佳实践

### 1. 代码规范
- 使用 Swift 官方代码风格
- 添加详细的注释和文档
- 遵循 SOLID 原则

### 2. 错误处理
- 使用结构化的错误处理
- 提供用户友好的错误信息
- 记录详细的错误日志

### 3. 版本控制
- 使用语义化版本号
- 维护详细的变更日志
- 定期进行代码审查

## 🎯 进一步改进

### 短期目标
- [ ] 添加更多输入法支持
- [ ] 优化动画性能
- [ ] 增加主题定制选项

### 长期目标
- [ ] 支持多语言界面
- [ ] 云同步设置
- [ ] 插件系统
- [ ] 跨平台支持

---

## 📞 支持和反馈

如果在开发过程中遇到问题，请：
1. 查看此文档的相关章节
2. 检查系统日志和错误信息
3. 运行单元测试验证功能
4. 参考 Apple 官方文档

祝开发顺利！🚀