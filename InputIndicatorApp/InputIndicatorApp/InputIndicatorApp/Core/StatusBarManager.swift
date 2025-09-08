import Cocoa
import OSLog

/// 状态栏管理器 - 管理状态栏图标和菜单
class StatusBarManager {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "StatusBar")
    private var statusItem: NSStatusItem?
    private var statusMenu: NSMenu?
    
    // 回调闭包
    var onShowPreferences: (() -> Void)?
    var onQuit: (() -> Void)?
    
    // MARK: - Public Methods
    func setupStatusBar() {
        logger.info("🔧 开始设置状态栏")
        
        // 检查当前应用状态
        let activationPolicy = NSApp.activationPolicy()
        logger.info("当前应用激活策略: \(activationPolicy.rawValue)")
        
        // 创建状态栏项目
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.squareLength)
        
        guard let statusItem = statusItem else {
            logger.error("❌ 无法创建状态栏项目 - NSStatusBar.system.statusItem 返回 nil")
            return
        }
        
        logger.info("✅ 状态栏项目创建成功")
        
        // 设置图标
        if let button = statusItem.button {
            logger.info("✅ 状态栏按钮存在，开始设置图标")
            
            // 设置按钮基本属性
            button.imagePosition = .imageOnly
            
            // 创建并设置图标
            let image = createFallbackStatusBarImage()
            button.image = image
            let imageSize = image.size
            logger.info("✅ 状态栏图标已设置，图标大小: \(imageSize.width)x\(imageSize.height)")
            
            button.toolTip = "Input Indicator - 输入法状态指示器"
            logger.info("✅ 状态栏工具提示已设置")
            
            // 强制刷新状态栏显示
            button.needsDisplay = true
            if let window = button.window {
                window.orderFrontRegardless()
            }
            
            logger.info("✅ 状态栏显示已刷新")
        } else {
            logger.error("❌ 状态栏按钮不存在 - statusItem.button 为 nil")
            return
        }
        
        // 创建菜单
        setupMenu()
        statusItem.menu = statusMenu
        logger.info("✅ 状态栏菜单已创建")
        
        // 验证状态栏是否可见
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) { [weak self] in
            self?.verifyStatusBarVisibility()
        }
        
        logger.info("🎉 状态栏设置完成")
    }
    
    private func verifyStatusBarVisibility() {
        guard let statusItem = statusItem else {
            logger.warning("状态栏验证失败：statusItem 为 nil")
            return
        }
        
        if let button = statusItem.button {
            let isVisible = button.window?.isVisible ?? false
            let frame = button.frame
            logger.info("状态栏可见性验证 - 可见: \(isVisible), frame: x=\(frame.origin.x) y=\(frame.origin.y) w=\(frame.size.width) h=\(frame.size.height)")
            
            if !isVisible {
                logger.warning("⚠️ 状态栏按钮不可见，尝试强制显示")
                button.window?.orderFrontRegardless()
                button.needsDisplay = true
            }
        } else {
            logger.error("状态栏验证失败：button 为 nil")
        }
    }
    
    func removeStatusBar() {
        logger.info("移除状态栏")
        
        if let statusItem = statusItem {
            NSStatusBar.system.removeStatusItem(statusItem)
            self.statusItem = nil
            self.statusMenu = nil
        }
    }
    
    func updateStatusIcon(for inputMethod: InputMethod) {
        guard let button = statusItem?.button else { return }
        
        // 根据输入法更新图标
        button.image = createStatusBarImage(for: inputMethod)
    }
    
    // MARK: - Private Methods
    private func setupMenu() {
        statusMenu = NSMenu()
        
        // 应用名称
        let titleItem = NSMenuItem(title: "Input Indicator", action: nil, keyEquivalent: "")
        titleItem.isEnabled = false
        statusMenu?.addItem(titleItem)
        
        statusMenu?.addItem(NSMenuItem.separator())
        
        // 偏好设置
        let preferencesItem = NSMenuItem(
            title: "偏好设置...",
            action: #selector(showPreferencesAction),
            keyEquivalent: ","
        )
        preferencesItem.target = self
        statusMenu?.addItem(preferencesItem)
        
        statusMenu?.addItem(NSMenuItem.separator())
        
        // 关于
        let aboutItem = NSMenuItem(
            title: "关于 Input Indicator",
            action: #selector(showAboutAction),
            keyEquivalent: ""
        )
        aboutItem.target = self
        statusMenu?.addItem(aboutItem)
        
        // 退出
        let quitItem = NSMenuItem(
            title: "退出",
            action: #selector(quitAction),
            keyEquivalent: "q"
        )
        quitItem.target = self
        statusMenu?.addItem(quitItem)
    }
    
    private func createStatusBarImage(for inputMethod: InputMethod? = nil) -> NSImage? {
        let size = NSSize(width: 18, height: 18)
        
        // 尝试使用现代的图像创建方式
        let image = NSImage(size: size, flipped: false) { rect in
            // 清除背景
            NSColor.clear.setFill()
            rect.fill()
            
            // 绘制圆形背景
            let circleRect = NSRect(x: 1, y: 1, width: 16, height: 16)
            let path = NSBezierPath(ovalIn: circleRect)
            NSColor.controlAccentColor.setFill()
            path.fill()
            
            // 文字
            let text: String
            switch inputMethod {
            case .english:
                text = "EN"
            case .englishUppercase:
                text = "EN"
            case .chinese(.pinyin):
                text = "拼"
            case .chinese(.wubi):
                text = "五"
            case .chinese(.cangjie):
                text = "仓"
            case .chinese(.zhuyin):
                text = "注"
            case .chinese(.shuangpin):
                text = "双"
            case .chinese(.other):
                text = "中"
            case .other(_, let displayName):
                text = String(displayName.prefix(1))
            case nil:
                text = "IM"
            }
            
            let attributes: [NSAttributedString.Key: Any] = [
                .font: NSFont.systemFont(ofSize: 9, weight: .medium),
                .foregroundColor: NSColor.white
            ]
            
            let textSize = text.size(withAttributes: attributes)
            let textRect = NSRect(
                x: (size.width - textSize.width) / 2,
                y: (size.height - textSize.height) / 2 - 1,
                width: textSize.width,
                height: textSize.height
            )
            
            text.draw(in: textRect, withAttributes: attributes)
            
            return true
        }
        
        // 如果上面的方法失败，使用备用方法
        if image.size.width == 0 || image.size.height == 0 {
            logger.warning("现代图像创建失败，使用备用方法")
            return createFallbackStatusBarImage(for: inputMethod)
        }
        
        // 不设置为模板图像，使用我们自定义的颜色
        image.isTemplate = false
        
        logger.debug("状态栏图标创建成功")
        return image
    }
    
    private func createFallbackStatusBarImage(for inputMethod: InputMethod? = nil) -> NSImage {
        logger.info("使用备用图标创建方法")
        
        // 优先尝试使用系统内置图标
        if #available(macOS 11.0, *) {
            if let systemIcon = NSImage(systemSymbolName: "textformat", accessibilityDescription: "Input Method") {
                let size = NSSize(width: 16, height: 16)
                systemIcon.size = size
                logger.info("使用系统符号图标")
                return systemIcon
            }
        }
        
        // 如果系统符号不可用，创建一个简单的文本图标
        logger.info("创建简单文本图标")
        
        let size = NSSize(width: 18, height: 18)
        let image = NSImage(size: size)
        
        image.lockFocus()
        
        // 绘制背景
        NSColor.systemBlue.setFill()
        let backgroundRect = NSRect(x: 1, y: 1, width: 16, height: 16)
        NSBezierPath(roundedRect: backgroundRect, xRadius: 3, yRadius: 3).fill()
        
        // 绘制文本
        let text = "IM"
        let attributes: [NSAttributedString.Key: Any] = [
            .font: NSFont.systemFont(ofSize: 8, weight: .bold),
            .foregroundColor: NSColor.white
        ]
        
        let textSize = text.size(withAttributes: attributes)
        let textRect = NSRect(
            x: (size.width - textSize.width) / 2,
            y: (size.height - textSize.height) / 2,
            width: textSize.width,
            height: textSize.height
        )
        
        text.draw(in: textRect, withAttributes: attributes)
        
        image.unlockFocus()
        
        logger.info("备用图标创建成功")
        return image
    }
    
    // MARK: - Actions
    @objc private func showPreferencesAction() {
        logger.debug("显示偏好设置")
        onShowPreferences?()
    }
    
    @objc private func showAboutAction() {
        logger.debug("显示关于")
        NSApp.orderFrontStandardAboutPanel(nil)
    }
    
    @objc private func quitAction() {
        logger.debug("退出应用")
        onQuit?()
    }
}