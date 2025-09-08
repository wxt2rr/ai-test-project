import Cocoa
import Cocoa
import QuartzCore
import OSLog

/// 悬浮指示器窗口 - 显示输入法状态的现代化 UI
class FloatingIndicatorWindow: NSWindow {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "FloatingIndicator")
    
    // UI 组件
    private var backgroundView: NSVisualEffectView!
    private var contentLabel: NSTextField!
    private var iconImageView: NSImageView!
    private var gradientLayer: CAGradientLayer!
    
    // 当前状态
    private var currentInputMethod: InputMethod = .english
    private var _isIndicatorVisible = false
    
    // 配置设置
    private var indicatorSize: CGSize = CGSize(width: 80, height: 28)
    private var cornerRadius: CGFloat = 8.0
    private var transparency: CGFloat = 0.85
    
    // 动画设置
    private let showAnimationDuration: TimeInterval = 0.2
    private let hideAnimationDuration: TimeInterval = 0.3
    private let moveAnimationDuration: TimeInterval = 0.1
    
    // MARK: - Initialization
    override init(contentRect: NSRect, styleMask style: NSWindow.StyleMask, backing backingStoreType: NSWindow.BackingStoreType, defer flag: Bool) {
        super.init(contentRect: NSRect(origin: .zero, size: indicatorSize), styleMask: [.borderless], backing: .buffered, defer: false)
        setupWindow()
        setupViews()
        setupGestures()
    }
    
    convenience init() {
        self.init(contentRect: NSRect(origin: .zero, size: CGSize(width: 80, height: 28)), styleMask: [.borderless], backing: .buffered, defer: false)
    }
    
    // MARK: - Public Methods
    func updateContent(for inputMethod: InputMethod) {
        currentInputMethod = inputMethod
        updateUI()
    }
    
    func updateAppearance(_ settings: AppearanceSettings) {
        indicatorSize = settings.indicatorSize.dimensions
        cornerRadius = settings.cornerRadius
        transparency = settings.transparency
        
        // 重新配置窗口
        setContentSize(indicatorSize)
        updateWindowAppearance()
        updateUI()
    }
    
    func showWithAnimation() {
        guard !_isIndicatorVisible else { return }
        
        logger.debug("显示指示器动画")
        _isIndicatorVisible = true
        
        // 确保窗口位置正确
        updateWindowLevel()
        
        // 初始状态
        alphaValue = 0
        let initialTransform = CATransform3DMakeScale(0.8, 0.8, 1.0)
        backgroundView.layer?.transform = initialTransform
        
        orderFront(nil)
        
        // 执行显示动画
        NSAnimationContext.runAnimationGroup({ context in
            context.duration = showAnimationDuration
            context.timingFunction = CAMediaTimingFunction(name: .easeOut)
            
            // 透明度动画
            animator().alphaValue = 1.0
            
            // 缩放动画
            CATransaction.begin()
            CATransaction.setAnimationDuration(showAnimationDuration)
            CATransaction.setAnimationTimingFunction(CAMediaTimingFunction(name: .easeOut))
            backgroundView.layer?.transform = CATransform3DIdentity
            CATransaction.commit()
        })
        
        // 添加轻微的弹跳效果
        DispatchQueue.main.asyncAfter(deadline: .now() + showAnimationDuration * 0.7) {
            NSAnimationContext.runAnimationGroup({ context in
                context.duration = 0.1
                let bounceTransform = CATransform3DMakeScale(1.05, 1.05, 1.0)
                self.backgroundView.layer?.transform = bounceTransform
            }) {
                NSAnimationContext.runAnimationGroup({ context in
                    context.duration = 0.1
                    self.backgroundView.layer?.transform = CATransform3DIdentity
                })
            }
        }
    }
    
    func hideWithAnimation() {
        guard _isIndicatorVisible else { return }
        
        logger.debug("隐藏指示器动画")
        _isIndicatorVisible = false
        
        NSAnimationContext.runAnimationGroup({ context in
            context.duration = hideAnimationDuration
            context.timingFunction = CAMediaTimingFunction(name: .easeIn)
            
            // 透明度动画
            animator().alphaValue = 0
            
            // 缩放动画
            CATransaction.begin()
            CATransaction.setAnimationDuration(hideAnimationDuration)
            CATransaction.setAnimationTimingFunction(CAMediaTimingFunction(name: .easeIn))
            let finalTransform = CATransform3DMakeScale(0.9, 0.9, 1.0)
            backgroundView.layer?.transform = finalTransform
            CATransaction.commit()
            
        }) {
            self.orderOut(nil)
            // 重置变换
            self.backgroundView.layer?.transform = CATransform3DIdentity
        }
    }
    
    func updatePosition(for cursorPosition: CGPoint) {
        let newPosition = calculateOptimalPosition(for: cursorPosition)
        
        if _isIndicatorVisible {
            // 如果正在显示，使用平滑动画
            NSAnimationContext.runAnimationGroup { context in
                context.duration = moveAnimationDuration
                context.timingFunction = CAMediaTimingFunction(name: .easeOut)
                animator().setFrameOrigin(newPosition)
            }
        } else {
            // 如果未显示，直接设置位置
            setFrameOrigin(newPosition)
        }
    }
    
    // MARK: - Private Methods
    private func setupWindow() {
        // 窗口基本设置
        level = .floating
        isOpaque = false
        backgroundColor = NSColor.clear
        hasShadow = true
        ignoresMouseEvents = false
        collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
        
        // 设置窗口为不可聚焦
        styleMask.remove(.resizable)
        styleMask.remove(.miniaturizable)
        styleMask.remove(.closable)
        
        logger.info("悬浮窗口初始化完成")
    }
    
    private func setupViews() {
        guard let contentView = contentView else { return }
        
        // 毛玻璃背景视图
        backgroundView = NSVisualEffectView(frame: contentView.bounds)
        backgroundView.autoresizingMask = [.width, .height]
        backgroundView.material = .hudWindow
        backgroundView.blendingMode = .behindWindow
        backgroundView.state = .active
        backgroundView.wantsLayer = true
        backgroundView.layer?.cornerRadius = cornerRadius
        backgroundView.layer?.masksToBounds = true
        
        // 设置阴影
        backgroundView.shadow = NSShadow()
        backgroundView.shadow?.shadowBlurRadius = 8
        backgroundView.shadow?.shadowOffset = CGSize(width: 0, height: -2)
        backgroundView.shadow?.shadowColor = NSColor.black.withAlphaComponent(0.3)
        
        // 图标视图
        iconImageView = NSImageView(frame: NSRect(x: 8, y: 6, width: 16, height: 16))
        iconImageView.imageScaling = .scaleProportionallyUpOrDown
        iconImageView.wantsLayer = true
        
        // 文本标签
        let labelFrame = NSRect(x: 28, y: 0, width: indicatorSize.width - 36, height: indicatorSize.height)
        contentLabel = NSTextField(frame: labelFrame)
        contentLabel.isEditable = false
        contentLabel.isBordered = false
        contentLabel.backgroundColor = NSColor.clear
        contentLabel.alignment = .left
        contentLabel.font = NSFont.systemFont(ofSize: 12, weight: .medium)
        contentLabel.textColor = NSColor.white
        contentLabel.lineBreakMode = .byTruncatingTail
        
        // 添加到视图层次
        backgroundView.addSubview(iconImageView)
        backgroundView.addSubview(contentLabel)
        contentView.addSubview(backgroundView)
        
        // 设置渐变层
        setupGradientLayer()
        
        // 初始更新 UI
        updateUI()
        
        logger.info("悬浮窗口视图设置完成")
    }
    
    private func setupGradientLayer() {
        gradientLayer = CAGradientLayer()
        gradientLayer.frame = backgroundView.bounds
        gradientLayer.cornerRadius = cornerRadius
        gradientLayer.startPoint = CGPoint(x: 0, y: 0)
        gradientLayer.endPoint = CGPoint(x: 1, y: 1)
        
        backgroundView.layer?.insertSublayer(gradientLayer, at: 0)
    }
    
    private func setupGestures() {
        // 添加点击手势来隐藏指示器
        let clickGesture = NSClickGestureRecognizer(target: self, action: #selector(handleClick))
        backgroundView.addGestureRecognizer(clickGesture)
        
        // 添加右键菜单
        let rightClickGesture = NSClickGestureRecognizer(target: self, action: #selector(handleRightClick))
        rightClickGesture.buttonMask = 0x2 // 右键
        backgroundView.addGestureRecognizer(rightClickGesture)
    }
    
    private func updateUI() {
        // 更新文本和图标
        contentLabel.stringValue = getDisplayText()
        iconImageView.image = getIconImage()
        
        // 更新渐变色
        updateGradientColors()
        
        // 更新系统外观适配
        updateSystemAppearance()
    }
    
    private func getDisplayText() -> String {
        switch currentInputMethod {
        case .english:
            return "EN"
        case .englishUppercase:
            return "EN"
        case .chinese(let type):
            return type.rawValue
        case .other(_, let displayName):
            return String(displayName.prefix(4)) // 限制长度
        }
    }
    
    private func getIconImage() -> NSImage? {
        let iconName: String
        
        switch currentInputMethod {
        case .english:
            iconName = "textformat.abc"
        case .englishUppercase:
            iconName = "textformat.abc.dottedunderline"
        case .chinese:
            iconName = "character.textbox"
        case .other:
            iconName = "globe"
        }
        
        let image = NSImage(systemSymbolName: iconName, accessibilityDescription: nil)
        image?.isTemplate = true
        return image
    }
    
    private func updateGradientColors() {
        let baseColor = currentInputMethod.color
        let colors = [
            baseColor.withAlphaComponent(transparency).cgColor,
            baseColor.withAlphaComponent(transparency * 0.7).cgColor
        ]
        
        CATransaction.begin()
        CATransaction.setDisableActions(!isVisible) // 只有在显示时才使用动画
        gradientLayer.colors = colors
        CATransaction.commit()
    }
    
    private func updateSystemAppearance() {
        let isDark = NSApp.effectiveAppearance.name == .darkAqua
        
        if isDark {
            backgroundView.material = .hudWindow
            contentLabel.textColor = .white
            iconImageView.contentTintColor = .white
        } else {
            backgroundView.material = .popover
            contentLabel.textColor = .black
            iconImageView.contentTintColor = .black
        }
    }
    
    private func updateWindowAppearance() {
        backgroundView.layer?.cornerRadius = cornerRadius
        gradientLayer.cornerRadius = cornerRadius
        
        // 更新框架
        backgroundView.frame = NSRect(origin: .zero, size: indicatorSize)
        gradientLayer.frame = backgroundView.bounds
        
        // 更新子视图位置
        iconImageView.frame = NSRect(x: 8, y: (indicatorSize.height - 16) / 2, width: 16, height: 16)
        contentLabel.frame = NSRect(x: 28, y: 0, width: indicatorSize.width - 36, height: indicatorSize.height)
    }
    
    private func updateWindowLevel() {
        // 确保窗口在最前面，但不干扰全屏应用
        if NSWorkspace.shared.frontmostApplication?.bundleIdentifier?.contains("com.apple.") == true {
            level = .normal
        } else {
            level = .floating
        }
    }
    
    private func calculateOptimalPosition(for cursorPosition: CGPoint) -> CGPoint {
        let windowSize = frame.size
        var newOrigin = CGPoint(
            x: cursorPosition.x - windowSize.width / 2,
            y: cursorPosition.y + 10  // 光标上方 10px
        )
        
        // 获取当前屏幕
        guard let screen = NSScreen.screens.first(where: { NSMouseInRect(cursorPosition, $0.frame, false) }) ??
                           NSScreen.main else {
            return newOrigin
        }
        
        let screenFrame = screen.visibleFrame
        
        // 水平边界调整
        if newOrigin.x < screenFrame.minX {
            newOrigin.x = screenFrame.minX + 5
        } else if newOrigin.x + windowSize.width > screenFrame.maxX {
            newOrigin.x = screenFrame.maxX - windowSize.width - 5
        }
        
        // 垂直边界调整
        if newOrigin.y + windowSize.height > screenFrame.maxY {
            // 如果上方空间不够，显示在光标下方
            newOrigin.y = cursorPosition.y - windowSize.height - 10
        }
        
        // 确保不会显示在屏幕外
        if newOrigin.y < screenFrame.minY {
            newOrigin.y = screenFrame.minY + 5
        }
        
        return newOrigin
    }
    
    // MARK: - Event Handlers
    @objc private func handleClick() {
        logger.debug("用户点击指示器")
        hideWithAnimation()
    }
    
    @objc private func handleRightClick() {
        logger.debug("用户右键点击指示器")
        showContextMenu()
    }
    
    private func showContextMenu() {
        let menu = NSMenu()
        
        let hideItem = NSMenuItem(title: "隐藏", action: #selector(handleClick), keyEquivalent: "")
        hideItem.target = self
        
        let preferencesItem = NSMenuItem(title: "偏好设置...", action: #selector(showPreferences), keyEquivalent: "")
        preferencesItem.target = self
        
        menu.addItem(hideItem)
        menu.addItem(NSMenuItem.separator())
        menu.addItem(preferencesItem)
        
        // 在光标位置显示菜单
        let location = NSEvent.mouseLocation
        menu.popUp(positioning: nil, at: location, in: nil)
    }
    
    @objc private func showPreferences() {
        NotificationCenter.default.post(name: .showPreferences, object: nil)
    }
}

// MARK: - Notification Names
extension Notification.Name {
    static let showPreferences = Notification.Name("ShowPreferences")
}