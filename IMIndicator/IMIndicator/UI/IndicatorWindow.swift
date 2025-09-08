import Cocoa

class IndicatorWindow: NSPanel {
    
    // MARK: - Properties
    private var indicatorView: IndicatorView!
    private var isCurrentlyVisible = false
    private var animationDuration: TimeInterval = 0.2
    
    // MARK: - Lifecycle
    override init(contentRect: NSRect, styleMask: NSWindow.StyleMask, backing: NSWindow.BackingStoreType, defer flag: Bool) {
        super.init(
            contentRect: NSRect(x: 0, y: 0, width: 80, height: 30),
            styleMask: [.borderless, .nonactivatingPanel],
            backing: .buffered,
            defer: false
        )
        
        setupWindow()
        setupIndicatorView()
    }
    
    convenience init() {
        self.init(
            contentRect: NSRect(x: 0, y: 0, width: 80, height: 30),
            styleMask: [.borderless, .nonactivatingPanel],
            backing: .buffered,
            defer: false
        )
    }
    
    // MARK: - Setup
    private func setupWindow() {
        // 窗口属性设置
        self.level = .floating  // 保持在所有窗口之上
        self.backgroundColor = .clear
        self.isOpaque = false
        self.hasShadow = true
        self.ignoresMouseEvents = true  // 不响应鼠标事件
        self.collectionBehavior = [.canJoinAllSpaces, .stationary]
        
        // 隐藏标题栏按钮
        self.titlebarAppearsTransparent = true
        self.titleVisibility = .hidden
        
        // 初始状态为隐藏
        self.alphaValue = 0.0
    }
    
    private func setupIndicatorView() {
        indicatorView = IndicatorView()
        
        // 设置约束
        self.contentView = indicatorView
        
        // 更新窗口大小以匹配视图
        updateWindowSize()
    }
    
    // MARK: - Display Methods
    func showIndicator(at position: CGPoint, inputMethod: InputMethodType, animated: Bool = true) {
        DispatchQueue.main.async {
            self.updateIndicatorContent(inputMethod: inputMethod)
            self.setFrameOrigin(position)
            
            if animated && !self.isCurrentlyVisible {
                self.animateShow()
            } else {
                self.alphaValue = 1.0
                self.orderFront(nil)
            }
            
            self.isCurrentlyVisible = true
        }
    }
    
    func hideIndicator(animated: Bool = true) {
        DispatchQueue.main.async {
            guard self.isCurrentlyVisible else { return }
            
            if animated {
                self.animateHide()
            } else {
                self.alphaValue = 0.0
                self.orderOut(nil)
            }
            
            self.isCurrentlyVisible = false
        }
    }
    
    // MARK: - Animation
    private func animateShow() {
        self.alphaValue = 0.0
        self.orderFront(nil)
        
        NSAnimationContext.runAnimationGroup { context in
            context.duration = animationDuration
            context.timingFunction = CAMediaTimingFunction(name: .easeOut)
            self.animator().alphaValue = 1.0
        }
    }
    
    private func animateHide() {
        NSAnimationContext.runAnimationGroup({ context in
            context.duration = animationDuration
            context.timingFunction = CAMediaTimingFunction(name: .easeIn)
            self.animator().alphaValue = 0.0
        }) {
            self.orderOut(nil)
        }
    }
    
    // MARK: - Content Updates
    private func updateIndicatorContent(inputMethod: InputMethodType) {
        indicatorView.updateInputMethod(inputMethod)
        updateWindowSize()
    }
    
    private func updateWindowSize() {
        let viewSize = indicatorView.intrinsicContentSize
        let currentFrame = self.frame
        let newFrame = NSRect(
            x: currentFrame.origin.x,
            y: currentFrame.origin.y,
            width: viewSize.width,
            height: viewSize.height
        )
        
        self.setFrame(newFrame, display: true)
    }
    
    // MARK: - Settings Update
    func updateSettings() {
        let settings = Settings.shared
        animationDuration = settings.animationDuration
        indicatorView.updateAppearance()
        updateWindowSize()
    }
    
    // MARK: - Public Properties
    var indicatorSize: CGSize {
        return indicatorView.intrinsicContentSize
    }
    
    override var isVisible: Bool {
        return isCurrentlyVisible
    }
    
    // MARK: - Window Behavior Overrides
    override var canBecomeKey: Bool {
        return false
    }
    
    override var canBecomeMain: Bool {
        return false
    }
    
    override func awakeFromNib() {
        super.awakeFromNib()
        // 确保窗口不会成为第一响应者
        self.acceptsMouseMovedEvents = false
    }
} 