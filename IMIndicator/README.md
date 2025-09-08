# IMIndicator

一款专为打字重度用户设计的 Mac 输入法状态指示器应用。

## 功能特性

✨ **实时输入法状态显示**
- 在光标附近显示当前输入法状态（中文/英文/大写）
- 支持自定义图标和颜色主题
- 毛玻璃效果，融入 macOS 原生设计

🧠 **智能显示控制**
- 空闲时持续显示当前输入法状态
- 开始打字时自动隐藏，避免干扰
- 可配置隐藏延时（0.5-3秒）

⚙️ **高度自定义**
- 位置选择：光标上方/下方/左侧/右侧
- 距离调整：与光标的像素距离
- 透明度设置：20%-100%
- 大小和字体调整

⌨️ **快捷键支持**
- `Cmd+Shift+I`: 切换指示器开关
- 支持自定义快捷键
- 快速切换输入法模式

🎨 **外观定制**
- 支持深色/浅色模式自动适配
- 不同输入法状态的颜色自定义
- 多种材质效果选择

## 系统要求

- macOS 11.0 或更高版本
- 需要授予"辅助功能"权限

## 安装运行

### 方式一：Xcode 直接运行

1. 克隆项目到本地
```bash
git clone <repository-url>
cd IMIndicator
```

2. 用 Xcode 打开项目
```bash
open IMIndicator.xcodeproj
```

3. 在 Xcode 中选择目标设备并运行（Cmd+R）

4. 首次运行时会提示授予权限：
   - 点击"打开系统偏好设置"
   - 在"安全性与隐私 > 隐私 > 辅助功能"中勾选 IMIndicator

### 方式二：命令行编译

```bash
# 编译项目
xcodebuild -project IMIndicator.xcodeproj -scheme IMIndicator -configuration Release build

# 运行应用
open build/Release/IMIndicator.app
```

## 使用说明

1. **首次启动**: 应用会引导您授予必要权限
2. **菜单栏控制**: 通过菜单栏图标访问设置和控制
3. **设置调整**: 在偏好设置中自定义显示效果
4. **快捷键**: 使用 `Cmd+Shift+I` 快速开关指示器

## 权限说明

IMIndicator 需要以下权限才能正常工作：

- **辅助功能权限**: 用于获取光标位置和监听键盘事件
- **输入监控权限**: 用于检测打字状态和输入法变化

这些权限仅用于应用核心功能，不会收集或上传任何个人数据。

## 技术架构

```
IMIndicator/
├── App/                    # 应用生命周期管理
│   ├── AppDelegate.swift
│   ├── PermissionManager.swift
│   └── MenuBarController.swift
├── Core/                   # 核心功能模块
│   ├── InputMethodMonitor.swift
│   ├── CursorTracker.swift
│   ├── KeyboardMonitor.swift
│   └── IndicatorController.swift
├── UI/                     # 用户界面
│   ├── IndicatorWindow.swift
│   ├── IndicatorView.swift
│   └── PreferencesWindow.swift
├── Utils/                  # 工具类
│   ├── Settings.swift
│   └── ShortcutManager.swift
└── Resources/             # 资源文件
    └── Assets.xcassets
```

### 核心技术

- **输入法监听**: Text Input Sources API
- **光标跟踪**: Accessibility API  
- **键盘事件**: Core Graphics Event Services
- **UI框架**: AppKit (NSPanel, NSVisualEffectView)
- **快捷键**: Carbon Event Manager

## 故障排除

### 常见问题

**Q: 指示器不显示？**
A: 检查是否已授予"辅助功能"权限，并重新启动应用。

**Q: 光标位置不准确？**
A: 某些应用可能不完全支持光标位置获取，这是 macOS 系统限制。

**Q: 快捷键不生效？**
A: 确保快捷键没有与其他应用冲突，可在设置中重新配置。

### 调试模式

启动时查看控制台日志以获取详细信息：

```bash
# 查看应用日志
log stream --predicate 'subsystem contains "com.imindicator.app"'
```

## 开发计划

- [ ] 多显示器支持
- [ ] 更多输入法识别
- [ ] 主题商店
- [ ] 使用统计
- [ ] AI 智能建议

## 贡献指南

欢迎提交 Issue 和 Pull Request！

1. Fork 本仓库
2. 创建功能分支 (`git checkout -b feature/new-feature`)
3. 提交更改 (`git commit -m 'Add new feature'`)
4. 推送分支 (`git push origin feature/new-feature`)
5. 创建 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 支持

如果这个项目对您有帮助，请给个 ⭐️ 支持！

---

**注意**: 这是一个教育和开源项目，旨在演示 macOS 应用开发的最佳实践。 