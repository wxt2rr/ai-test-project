import Cocoa
import OSLog

/// 浮动指示器视图 - 显示输入法状态的主视图
class FloatingIndicatorView: NSView {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "IndicatorView")
    
    // UI 组件
    private var backgroundView: NSVisualEffectView!
    private var iconLabel: NSTextField!
    private var textLabel: NSTextField!
    private var stackView: NSStackView!
    
    // 状态属性
    private var currentInputMethod: InputMethod = .english
    private var appearanceSettings: AppearanceSettings = .default
    
    // 动画属性
    private var isAnimating = false
    
    // MARK: - Initialization
    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        setupView()
    }
    
    required init?(coder: NSCoder) {
        super.init(coder: coder)
        setupView()
    }
    
    // MARK: - Public Methods
    func updateInputMethod(_ inputMethod: InputMethod) {
        logger.debug("更新输入法显示: \(inputMethod.displayText)")
        
        currentInputMethod = inputMethod
        updateLabels()
        animateUpdate()
    }
    
    func updateAppearance(_ settings: AppearanceSettings) {
        logger.debug("更新外观设置")
        
        appearanceSettings = settings
        updateStyling()
    }
    
    func showWithAnimation() {
        logger.debug("显示指示器动画")
        
        guard !isAnimating else { return }
        isAnimating = true
        
        // 重置状态
        self.alphaValue = 0.0
        self.layer?.setAffineTransform(CGAffineTransform(scaleX: 0.8, y: 0.8))
        
        // 动画显示
        NSAnimationContext.runAnimationGroup({ context in
            context.duration = 0.3
            context.timingFunction = CAMediaTimingFunction(name: .easeOut)
            
            self.animator().alphaValue = self.appearanceSettings.transparency
            // 使用NSView的transform属性
            self.animator().layer?.setAffineTransform(CGAffineTransform.identity)
        }) {
            self.isAnimating = false
        }
    }
    
    func hideWithAnimation(completion: (() -> Void)? = nil) {
        logger.debug("隐藏指示器动画")
        
        guard !isAnimating else {
            completion?()
            return
        }
        isAnimating = true
        
        NSAnimationContext.runAnimationGroup({ context in
            context.duration = 0.2
            context.timingFunction = CAMediaTimingFunction(name: .easeIn)
            
            self.animator().alphaValue = 0.0
            self.animator().layer?.setAffineTransform(CGAffineTransform(scaleX: 0.9, y: 0.9))
        }) {
            self.isAnimating = false
            completion?()
        }
    }
    
    // MARK: - Private Methods
    private func setupView() {
        wantsLayer = true
        
        // 创建背景视图
        backgroundView = NSVisualEffectView()
        backgroundView.translatesAutoresizingMaskIntoConstraints = false
        backgroundView.material = .hudWindow
        backgroundView.blendingMode = .behindWindow
        backgroundView.state = .active
        backgroundView.wantsLayer = true
        backgroundView.layer?.cornerRadius = 12
        backgroundView.layer?.masksToBounds = true
        
        addSubview(backgroundView)
        
        // 创建标签
        setupLabels()
        
        // 创建布局
        setupLayout()
        
        // 初始化样式
        updateStyling()
        
        // 初始化内容
        updateLabels()
        
        logger.debug("指示器视图初始化完成")
    }
    
    private func setupLabels() {
        // 图标标签
        iconLabel = NSTextField(labelWithString: "")
        iconLabel.translatesAutoresizingMaskIntoConstraints = false
        iconLabel.font = NSFont.systemFont(ofSize: 20)
        iconLabel.alignment = .center
        iconLabel.textColor = .controlTextColor
        
        // 文本标签
        textLabel = NSTextField(labelWithString: "")
        textLabel.translatesAutoresizingMaskIntoConstraints = false
        textLabel.font = NSFont.systemFont(ofSize: 14, weight: .medium)
        textLabel.alignment = .center
        textLabel.textColor = .controlTextColor
        
        // 堆栈视图
        stackView = NSStackView(views: [iconLabel, textLabel])
        stackView.translatesAutoresizingMaskIntoConstraints = false
        stackView.orientation = .horizontal
        stackView.spacing = 8
        stackView.alignment = .centerY
        stackView.distribution = .fillProportionally
        
        backgroundView.addSubview(stackView)
    }
    
    private func setupLayout() {
        NSLayoutConstraint.activate([
            // 背景视图约束
            backgroundView.topAnchor.constraint(equalTo: topAnchor),
            backgroundView.leadingAnchor.constraint(equalTo: leadingAnchor),
            backgroundView.trailingAnchor.constraint(equalTo: trailingAnchor),
            backgroundView.bottomAnchor.constraint(equalTo: bottomAnchor),
            
            // 堆栈视图约束
            stackView.topAnchor.constraint(equalTo: backgroundView.topAnchor, constant: 8),
            stackView.leadingAnchor.constraint(equalTo: backgroundView.leadingAnchor, constant: 12),
            stackView.trailingAnchor.constraint(equalTo: backgroundView.trailingAnchor, constant: -12),
            stackView.bottomAnchor.constraint(equalTo: backgroundView.bottomAnchor, constant: -8),
            
            // 最小尺寸约束
            backgroundView.widthAnchor.constraint(greaterThanOrEqualToConstant: 60),
            backgroundView.heightAnchor.constraint(greaterThanOrEqualToConstant: 36)
        ])
    }
    
    private func updateLabels() {
        // 更新图标
        let parts = currentInputMethod.displayText.components(separatedBy: " ")
        if parts.count >= 2 {
            iconLabel.stringValue = parts[0]
            textLabel.stringValue = parts[1]
        } else {
            iconLabel.stringValue = parts.first ?? ""
            textLabel.stringValue = ""
        }
        
        // 根据大小设置调整字体
        let fontSize = appearanceSettings.indicatorSize.fontSize
        iconLabel.font = NSFont.systemFont(ofSize: fontSize * 1.2)
        textLabel.font = NSFont.systemFont(ofSize: fontSize, weight: .medium)
    }
    
    private func updateStyling() {
        // 更新透明度
        alphaValue = appearanceSettings.transparency
        
        // 更新背景材质
        switch appearanceSettings.indicatorSize {
        case .small:
            backgroundView.material = .hudWindow
        case .medium:
            backgroundView.material = .popover
        case .large:
            backgroundView.material = .sheet
        }
        
        // 更新颜色
        let textColor: NSColor
        if NSApp.effectiveAppearance.bestMatch(from: [.aqua, .darkAqua]) == .darkAqua {
            textColor = .white
        } else {
            textColor = .black
        }
        
        iconLabel.textColor = textColor
        textLabel.textColor = textColor
        
        // 添加边框效果
        backgroundView.layer?.borderWidth = 1.0
        backgroundView.layer?.borderColor = NSColor.separatorColor.cgColor
        
        // 添加阴影
        layer?.shadowColor = NSColor.black.cgColor
        layer?.shadowOpacity = 0.2
        layer?.shadowOffset = CGSize(width: 0, height: -2)
        layer?.shadowRadius = 8
    }
    
    private func animateUpdate() {
        // 简单的弹跳动画
        NSAnimationContext.runAnimationGroup { context in
            context.duration = 0.2
            context.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
            
            self.animator().layer?.setAffineTransform(CGAffineTransform(scaleX: 1.1, y: 1.1))
        } completionHandler: {
            NSAnimationContext.runAnimationGroup { context in
                context.duration = 0.2
                context.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
                
                self.animator().layer?.setAffineTransform(CGAffineTransform.identity)
            }
        }
    }
}

// MARK: - AppearanceSettings Extension
extension AppearanceSettings.IndicatorSize {
    var fontSize: CGFloat {
        switch self {
        case .small:
            return 12
        case .medium:
            return 14
        case .large:
            return 16
        }
    }
}