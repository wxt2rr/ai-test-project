import Cocoa

class IndicatorView: NSView {
    
    // MARK: - UI Components
    private var backgroundView: NSVisualEffectView!
    private var iconLabel: NSTextField!
    private var textLabel: NSTextField!
    private var stackView: NSStackView!
    
    // MARK: - Properties
    private var currentInputMethod: InputMethodType = .english
    private var cornerRadius: CGFloat = 8.0
    private var padding: CGFloat = 8.0
    
    // MARK: - Lifecycle
    override init(frame frameRect: NSRect) {
        super.init(frame: frameRect)
        setupUI()
        updateAppearance()
    }
    
    required init?(coder: NSCoder) {
        super.init(coder: coder)
        setupUI()
        updateAppearance()
    }
    
    // MARK: - Setup
    private func setupUI() {
        // 创建背景视图（毛玻璃效果）
        backgroundView = NSVisualEffectView()
        backgroundView.translatesAutoresizingMaskIntoConstraints = false
        backgroundView.blendingMode = .behindWindow
        backgroundView.state = .active
        backgroundView.material = .hudWindow
        backgroundView.wantsLayer = true
        backgroundView.layer?.cornerRadius = cornerRadius
        backgroundView.layer?.masksToBounds = true
        
        addSubview(backgroundView)
        
        // 创建图标标签
        iconLabel = NSTextField()
        iconLabel.translatesAutoresizingMaskIntoConstraints = false
        iconLabel.isEditable = false
        iconLabel.isSelectable = false
        iconLabel.isBezeled = false
        iconLabel.backgroundColor = .clear
        iconLabel.font = NSFont.systemFont(ofSize: 16)
        iconLabel.alignment = .center
        
        // 创建文本标签
        textLabel = NSTextField()
        textLabel.translatesAutoresizingMaskIntoConstraints = false
        textLabel.isEditable = false
        textLabel.isSelectable = false
        textLabel.isBezeled = false
        textLabel.backgroundColor = .clear
        textLabel.font = NSFont.systemFont(ofSize: 14, weight: .medium)
        textLabel.alignment = .center
        
        // 创建堆栈视图
        stackView = NSStackView(views: [iconLabel, textLabel])
        stackView.translatesAutoresizingMaskIntoConstraints = false
        stackView.orientation = .horizontal
        stackView.distribution = .fillProportionally
        stackView.alignment = .centerY
        stackView.spacing = 4
        
        backgroundView.addSubview(stackView)
        
        setupConstraints()
        updateContent()
    }
    
    private func setupConstraints() {
        NSLayoutConstraint.activate([
            // 背景视图约束
            backgroundView.topAnchor.constraint(equalTo: topAnchor),
            backgroundView.leadingAnchor.constraint(equalTo: leadingAnchor),
            backgroundView.trailingAnchor.constraint(equalTo: trailingAnchor),
            backgroundView.bottomAnchor.constraint(equalTo: bottomAnchor),
            
            // 堆栈视图约束
            stackView.centerXAnchor.constraint(equalTo: backgroundView.centerXAnchor),
            stackView.centerYAnchor.constraint(equalTo: backgroundView.centerYAnchor),
            stackView.leadingAnchor.constraint(greaterThanOrEqualTo: backgroundView.leadingAnchor, constant: padding),
            stackView.trailingAnchor.constraint(lessThanOrEqualTo: backgroundView.trailingAnchor, constant: -padding),
            stackView.topAnchor.constraint(greaterThanOrEqualTo: backgroundView.topAnchor, constant: padding/2),
            stackView.bottomAnchor.constraint(lessThanOrEqualTo: backgroundView.bottomAnchor, constant: -padding/2),
        ])
    }
    
    // MARK: - Content Updates
    func updateInputMethod(_ inputMethod: InputMethodType) {
        guard currentInputMethod != inputMethod else { return }
        
        currentInputMethod = inputMethod
        updateContent()
        invalidateIntrinsicContentSize()
    }
    
    private func updateContent() {
        iconLabel.stringValue = currentInputMethod.emoji
        textLabel.stringValue = currentInputMethod.displayText
        
        // 根据输入法类型调整颜色
        updateColors()
    }
    
    private func updateColors() {
        let settings = Settings.shared
        
        switch currentInputMethod {
        case .chinese:
            textLabel.textColor = settings.chineseTextColor
            backgroundView.material = settings.chineseMaterial
        case .english:
            textLabel.textColor = settings.englishTextColor  
            backgroundView.material = settings.englishMaterial
        case .capsLock:
            textLabel.textColor = settings.capsLockTextColor
            backgroundView.material = settings.capsLockMaterial
        }
        
        // 图标颜色与文字保持一致
        iconLabel.textColor = textLabel.textColor
    }
    
    func updateAppearance() {
        let settings = Settings.shared
        
        // 更新字体
        iconLabel.font = NSFont.systemFont(ofSize: settings.iconSize)
        textLabel.font = NSFont.systemFont(ofSize: settings.textSize, weight: .medium)
        
        // 更新圆角
        cornerRadius = settings.cornerRadius
        backgroundView.layer?.cornerRadius = cornerRadius
        
        // 更新边距
        padding = settings.padding
        
        // 更新透明度
        backgroundView.alphaValue = settings.backgroundAlpha
        
        // 重新计算约束
        setupConstraints()
        updateColors()
        invalidateIntrinsicContentSize()
    }
    
    // MARK: - Size Calculation
    override var intrinsicContentSize: NSSize {
        let iconSize = iconLabel.intrinsicContentSize
        let textSize = textLabel.intrinsicContentSize
        let spacing = stackView.spacing
        
        let width = iconSize.width + textSize.width + spacing + (padding * 2)
        let height = max(iconSize.height, textSize.height) + padding
        
        return NSSize(width: max(width, 50), height: max(height, 24))
    }
    
    // MARK: - Drawing
    override func draw(_ dirtyRect: NSRect) {
        super.draw(dirtyRect)
        
        // 添加额外的阴影效果（如果设置中启用）
        let settings = Settings.shared
        if settings.showShadow {
            addShadowEffect()
        }
    }
    
    private func addShadowEffect() {
        backgroundView.shadow = NSShadow()
        backgroundView.shadow?.shadowColor = NSColor.black.withAlphaComponent(0.3)
        backgroundView.shadow?.shadowOffset = NSSize(width: 0, height: -2)
        backgroundView.shadow?.shadowBlurRadius = 4
    }
    
    // MARK: - Animation Support
    func animateContentChange() {
        // 添加内容变化时的动画效果
        NSAnimationContext.runAnimationGroup { context in
            context.duration = 0.2
            context.timingFunction = CAMediaTimingFunction(name: .easeInEaseOut)
            
            // 缩放动画
            stackView.layer?.transform = CATransform3DMakeScale(1.1, 1.1, 1.0)
        } completionHandler: {
            NSAnimationContext.runAnimationGroup { context in
                context.duration = 0.1
                self.stackView.layer?.transform = CATransform3DIdentity
            }
        }
    }
    
    // MARK: - Accessibility
    override func accessibilityLabel() -> String? {
        return "输入法指示器: \(currentInputMethod.displayText)"
    }
    
    override func accessibilityRole() -> NSAccessibility.Role? {
        return .staticText
    }
    
    override func accessibilityValue() -> Any? {
        return currentInputMethod.displayText
    }
} 