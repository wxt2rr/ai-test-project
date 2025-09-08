# IMIndicator - Mac 输入法状态指示器

## 项目概述

IMIndicator 是一款专为打字重度用户设计的 Mac 应用，在光标附近实时显示当前输入法状态，支持快捷键切换，提升打字体验和效率。

## 一、技术可行性分析

### ✅ 可实现功能
1. **输入法状态监听**: 通过 `NSTextInputContext` 和 `TISCopyCurrentKeyboardInputSource` API
2. **光标位置获取**: 通过 Accessibility API 获取当前应用的光标位置  
3. **浮动窗口显示**: 使用 `NSPanel` 创建无边框、置顶窗口
4. **全局快捷键**: 使用 `MASShortcut` 或 Carbon Event Manager
5. **键盘事件监听**: 通过 `CGEventTap` 监听全局键盘事件

### ⚠️  技术挑战
1. **系统权限**: 需要"辅助功能"权限获取光标位置和监听键盘事件
2. **光标位置精确度**: 不同应用的光标位置获取方式可能不同
3. **性能优化**: 需要避免频繁的 API 调用影响系统性能
4. **系统兼容性**: 需要适配不同版本的 macOS

### 🔧 核心技术栈
- **开发语言**: Swift + Objective-C (部分系统 API)
- **UI框架**: AppKit (NSPanel, NSView)
- **权限管理**: Accessibility API
- **事件监听**: Core Graphics Event Services
- **输入法API**: Text Input Sources API

## 二、功能需求

### 2.1 核心功能
1. **状态显示**
   - 实时显示当前输入法状态（中文/英文/大写）
   - 支持自定义图标和颜色主题
   - 位置可配置（光标上方/下方）

2. **智能显示控制**
   - 空闲时持续显示
   - 开始打字时自动隐藏
   - 可配置隐藏延时（0.5-3秒）

3. **快捷键支持**
   - 支持自定义快捷键快速切换中英文
   - 支持临时显示/隐藏指示器

### 2.2 设置功能
1. **显示设置**
   - 位置选择：光标上方/下方
   - 距离调整：与光标的像素距离
   - 透明度设置：20%-100%
   - 大小调整：小/中/大

2. **图标设置**
   - 中文输入法图标自定义
   - 英文输入法图标自定义  
   - 大写锁定状态图标自定义
   - 预设主题选择

3. **行为设置**
   - 启动时自动运行
   - 隐藏延时设置
   - 快捷键自定义

## 三、UI 设计

### 3.1 指示器界面
```
┌─────────────────┐
│  🔤  中          │  <- 中文模式
└─────────────────┘

┌─────────────────┐
│  🔠  EN         │  <- 英文模式  
└─────────────────┘

┌─────────────────┐
│  🔡  EN         │  <- 大写模式
└─────────────────┘
```

**设计要点:**
- 采用 macOS 原生毛玻璃效果 (NSVisualEffectView)
- 圆角设计，边距 8px
- 图标 16x16px，文字使用系统字体 SF Pro
- 支持深色/浅色模式自动适配

### 3.2 设置界面
主窗口采用 macOS 偏好设置风格，包含以下标签页：

**常规设置**
- [ ] 开机启动
- [ ] 显示位置: ○ 光标上方 ○ 光标下方  
- 距离调整: [滑块 5-50px]
- 透明度: [滑块 20-100%]

**外观设置**  
- 主题选择: [下拉菜单]
- 自定义图标上传区域
- 预览区域

**快捷键设置**
- 中英文切换: [快捷键录入框]
- 临时隐藏: [快捷键录入框]

## 四、交互设计

### 4.1 显示逻辑流程图

```mermaid
graph TD
    A[应用启动] --> B[获取当前输入法状态]
    B --> C{用户是否在输入?}
    C -->|否| D[显示指示器]
    C -->|是| E[隐藏指示器]
    D --> F[监听输入法变化]
    E --> F
    F --> G{输入法状态改变?}
    G -->|是| H[更新指示器内容]
    G -->|否| I[监听键盘事件]
    H --> C
    I --> J{开始打字?}
    J -->|是| K[延时隐藏指示器]
    J -->|否| L[显示指示器]
    K --> M[等待停止打字]
    L --> C
    M --> N{停止打字?}
    N -->|是| O[延时后显示指示器]
    N -->|否| M
    O --> C
```

### 4.2 用户交互流程

1. **首次使用**
   - 引导用户授予辅助功能权限
   - 快速设置向导（位置、主题选择）

2. **日常使用**
   - 后台运行，实时显示输入法状态
   - 通过快捷键快速切换输入法
   - 打字时自动隐藏，提升专注度

3. **设置调整**
   - 通过菜单栏图标访问设置
   - 实时预览设置效果

## 五、技术实现方案

### 5.1 项目架构

```
IMIndicator/
├── App/
│   ├── AppDelegate.swift          # 应用生命周期
│   ├── MenuBarController.swift    # 菜单栏控制
│   └── PermissionManager.swift    # 权限管理
├── Core/
│   ├── InputMethodMonitor.swift   # 输入法监听
│   ├── CursorTracker.swift       # 光标位置跟踪  
│   ├── KeyboardMonitor.swift     # 键盘事件监听
│   └── IndicatorController.swift # 指示器控制逻辑
├── UI/
│   ├── IndicatorWindow.swift     # 指示器窗口
│   ├── IndicatorView.swift       # 指示器视图
│   ├── PreferencesWindow.swift   # 设置窗口
│   └── Views/                    # 各种UI组件
├── Utils/
│   ├── Settings.swift            # 设置管理
│   ├── ShortcutManager.swift     # 快捷键管理
│   └── Extensions/               # 扩展工具
└── Resources/
    ├── Assets.xcassets          # 图标资源
    └── Localizable.strings      # 本地化文件
```

### 5.2 核心模块实现

#### 5.2.1 输入法监听 (InputMethodMonitor)

```swift
class InputMethodMonitor {
    private var observer: Any?
    
    func startMonitoring() {
        observer = DistributedNotificationCenter.default().addObserver(
            forName: NSNotification.Name(kTISNotifySelectedKeyboardInputSourceChanged),
            object: nil,
            queue: .main
        ) { [weak self] _ in
            self?.handleInputMethodChange()
        }
    }
    
    private func handleInputMethodChange() {
        let inputSource = TISCopyCurrentKeyboardInputSource().takeUnretainedValue()
        // 解析输入法类型并通知UI更新
    }
}
```

#### 5.2.2 光标位置跟踪 (CursorTracker)

```swift
class CursorTracker {
    func getCurrentCursorPosition() -> CGPoint? {
        // 使用 AX API 获取当前应用的文本输入位置
        let systemWideElement = AXUIElementCreateSystemWide()
        var focusedElement: AXUIElement?
        
        AXUIElementCopyAttributeValue(
            systemWideElement,
            kAXFocusedUIElementAttribute,
            &focusedElement
        )
        
        // 获取光标位置坐标
        return extractCursorPosition(from: focusedElement)
    }
}
```

#### 5.2.3 指示器窗口 (IndicatorWindow)

```swift
class IndicatorWindow: NSPanel {
    override init(contentRect: NSRect, styleMask: NSWindow.StyleMask, 
                  backing: NSWindow.BackingStoreType, defer flag: Bool) {
        super.init(contentRect: contentRect, 
                  styleMask: [.borderless, .nonactivatingPanel],
                  backing: backing, defer: flag)
        
        // 配置窗口属性
        self.level = .floating
        self.backgroundColor = .clear
        self.isOpaque = false
        self.hasShadow = true
        self.ignoresMouseEvents = true
        
        setupVisualEffectView()
    }
    
    private func setupVisualEffectView() {
        let visualEffectView = NSVisualEffectView()
        visualEffectView.blendingMode = .behindWindow
        visualEffectView.state = .active
        visualEffectView.material = .hudWindow
        self.contentView = visualEffectView
    }
}
```

### 5.3 权限处理

应用需要请求以下权限：
1. **辅助功能权限**: 用于获取光标位置和监听键盘事件
2. **输入监控权限**: 用于监听键盘输入状态

```swift
class PermissionManager {
    static func requestAccessibilityPermission() -> Bool {
        let options = [kAXTrustedCheckOptionPrompt.takeUnretainedValue() as String: true]
        return AXIsProcessTrustedWithOptions(options as CFDictionary)
    }
}
```

### 5.4 性能优化策略

1. **事件监听优化**
   - 使用 `DispatchQueue` 异步处理事件
   - 设置合理的事件过滤和节流机制

2. **UI更新优化**  
   - 使用 `CADisplayLink` 优化动画
   - 实现窗口复用避免频繁创建销毁

3. **内存管理**
   - 合理使用 `weak` 引用避免循环引用
   - 及时释放系统资源和监听器

## 六、开发计划

### Phase 1: 核心功能 (2-3周)
- [ ] 输入法状态监听
- [ ] 基础指示器UI
- [ ] 光标位置跟踪
- [ ] 权限管理

### Phase 2: 高级功能 (2周)  
- [ ] 智能显示/隐藏逻辑
- [ ] 快捷键支持
- [ ] 设置界面

### Phase 3: 优化完善 (1-2周)
- [ ] 性能优化
- [ ] 多语言支持
- [ ] 用户体验优化
- [ ] 测试和修复

## 七、风险评估

### 高风险
1. **系统权限限制**: macOS 对辅助功能权限要求严格
2. **API兼容性**: 不同版本macOS的API可能存在差异

### 中等风险  
1. **光标位置精确性**: 部分应用可能无法准确获取光标位置
2. **性能影响**: 持续监听可能影响系统性能

### 低风险
1. **用户接受度**: 需要用户适应新的交互方式
2. **竞品对比**: 市场上类似产品的竞争

## 八、后续扩展

1. **多显示器支持**: 适配多显示器环境
2. **更多输入法**: 支持第三方输入法识别
3. **主题商店**: 提供更多自定义主题
4. **统计功能**: 输入法使用情况统计
5. **AI 建议**: 基于使用习惯的智能建议

---

## 结论

IMIndicator 项目在技术上完全可行，主要依赖 macOS 的 Accessibility API 和 Text Input Sources API。虽然存在权限获取和光标位置精确性的挑战，但这些都有成熟的解决方案。

项目的核心价值在于提升重度打字用户的效率，通过简洁直观的UI设计和智能的显示逻辑，让用户始终清楚当前的输入法状态，避免输入错误，提升工作效率。

建议采用敏捷开发方式，先实现MVP版本验证用户需求，再逐步完善功能。 