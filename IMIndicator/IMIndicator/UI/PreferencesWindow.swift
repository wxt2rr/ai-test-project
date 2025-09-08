import Cocoa

class PreferencesWindow: NSWindow {
    
    // MARK: - Properties
    private var preferencesViewController: PreferencesViewController!
    
    // MARK: - Lifecycle
    init() {
        super.init(
            contentRect: NSRect(x: 0, y: 0, width: 480, height: 360),
            styleMask: [.titled, .closable, .miniaturizable],
            backing: .buffered,
            defer: false
        )
        
        setupWindow()
        setupContent()
    }
    
    // MARK: - Setup
    private func setupWindow() {
        self.title = "IMIndicator 偏好设置"
        self.isReleasedWhenClosed = false
        self.center()
        
        // 设置窗口样式
        self.titlebarAppearsTransparent = false
        self.titleVisibility = .visible
    }
    
    private func setupContent() {
        preferencesViewController = PreferencesViewController()
        self.contentViewController = preferencesViewController
    }
    
    // MARK: - Public Methods
    func showPreferences() {
        self.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }
}

// MARK: - Preferences View Controller
class PreferencesViewController: NSViewController {
    
    // MARK: - UI Components
    @IBOutlet private var hideWhenTypingCheckbox: NSButton!
    @IBOutlet private var positionPopUp: NSPopUpButton!
    @IBOutlet private var offsetSlider: NSSlider!
    @IBOutlet private var offsetLabel: NSTextField!
    @IBOutlet private var launchAtLoginCheckbox: NSButton!
    
    private var tabView: NSTabView!
    
    // MARK: - Lifecycle
    override func loadView() {
        self.view = NSView(frame: NSRect(x: 0, y: 0, width: 480, height: 360))
    }
    
    override func viewDidLoad() {
        super.viewDidLoad()
        setupUI()
        updateControls()
    }
    
    // MARK: - Setup
    private func setupUI() {
        setupTabView()
        setupGeneralTab()
        setupAppearanceTab()
    }
    
    private func setupTabView() {
        tabView = NSTabView(frame: view.bounds)
        tabView.autoresizingMask = [.width, .height]
        view.addSubview(tabView)
        
        // 创建标签页
        let generalTab = NSTabViewItem(identifier: "general")
        generalTab.label = "常规"
        tabView.addTabViewItem(generalTab)
        
        let appearanceTab = NSTabViewItem(identifier: "appearance")
        appearanceTab.label = "外观"
        tabView.addTabViewItem(appearanceTab)
    }
    
    private func setupGeneralTab() {
        let tabItem = tabView.tabViewItem(at: 0)
        
        let containerView = NSView(frame: NSRect(x: 20, y: 20, width: 440, height: 300))
        tabItem.view = containerView
        
        var yPosition: CGFloat = 260
        
        // 启动设置标题
        let startupLabel = NSTextField(labelWithString: "启动设置")
        startupLabel.font = NSFont.boldSystemFont(ofSize: 13)
        startupLabel.frame = NSRect(x: 0, y: yPosition, width: 200, height: 20)
        containerView.addSubview(startupLabel)
        yPosition -= 35
        
        // 开机启动选项
        launchAtLoginCheckbox = NSButton(checkboxWithTitle: "开机时自动启动", target: self, action: #selector(launchAtLoginChanged))
        launchAtLoginCheckbox.frame = NSRect(x: 20, y: yPosition, width: 200, height: 20)
        containerView.addSubview(launchAtLoginCheckbox)
        yPosition -= 40
        
        // 行为设置标题
        let behaviorLabel = NSTextField(labelWithString: "行为设置")
        behaviorLabel.font = NSFont.boldSystemFont(ofSize: 13)
        behaviorLabel.frame = NSRect(x: 0, y: yPosition, width: 200, height: 20)
        containerView.addSubview(behaviorLabel)
        yPosition -= 35
        
        // 打字时隐藏选项
        hideWhenTypingCheckbox = NSButton(checkboxWithTitle: "打字时自动隐藏指示器", target: self, action: #selector(hideWhenTypingChanged))
        hideWhenTypingCheckbox.frame = NSRect(x: 20, y: yPosition, width: 200, height: 20)
        containerView.addSubview(hideWhenTypingCheckbox)
        yPosition -= 35
        
        // 位置设置
        let positionLabel = NSTextField(labelWithString: "显示位置:")
        positionLabel.frame = NSRect(x: 20, y: yPosition, width: 80, height: 20)
        containerView.addSubview(positionLabel)
        
        positionPopUp = NSPopUpButton(frame: NSRect(x: 110, y: yPosition - 2, width: 150, height: 24))
        positionPopUp.target = self
        positionPopUp.action = #selector(positionChanged)
        
        for position in IndicatorPosition.allCases {
            positionPopUp.addItem(withTitle: position.displayName)
        }
        containerView.addSubview(positionPopUp)
        yPosition -= 35
        
        // 距离设置
        let distanceLabel = NSTextField(labelWithString: "距离光标:")
        distanceLabel.frame = NSRect(x: 20, y: yPosition, width: 80, height: 20)
        containerView.addSubview(distanceLabel)
        
        offsetSlider = NSSlider(frame: NSRect(x: 110, y: yPosition, width: 200, height: 20))
        offsetSlider.minValue = 5
        offsetSlider.maxValue = 50
        offsetSlider.target = self
        offsetSlider.action = #selector(offsetChanged)
        containerView.addSubview(offsetSlider)
        
        offsetLabel = NSTextField(labelWithString: "10 px")
        offsetLabel.frame = NSRect(x: 320, y: yPosition, width: 50, height: 20)
        containerView.addSubview(offsetLabel)
    }
    
    private func setupAppearanceTab() {
        let tabItem = tabView.tabViewItem(at: 1)
        
        let containerView = NSView(frame: NSRect(x: 20, y: 20, width: 440, height: 300))
        tabItem.view = containerView
        
        // 预览区域
        let previewLabel = NSTextField(labelWithString: "预览")
        previewLabel.font = NSFont.boldSystemFont(ofSize: 13)
        previewLabel.frame = NSRect(x: 0, y: 260, width: 100, height: 20)
        containerView.addSubview(previewLabel)
        
        // 创建一个简单的预览视图
        let previewView = IndicatorView()
        previewView.frame = NSRect(x: 20, y: 200, width: 80, height: 30)
        previewView.updateInputMethod(.chinese)
        containerView.addSubview(previewView)
        
        // 待实现：颜色选择、字体大小等设置控件
        let comingSoonLabel = NSTextField(labelWithString: "更多外观设置即将推出...")
        comingSoonLabel.textColor = .secondaryLabelColor
        comingSoonLabel.frame = NSRect(x: 20, y: 150, width: 200, height: 20)
        containerView.addSubview(comingSoonLabel)
    }
    
    // MARK: - Actions
    @objc private func hideWhenTypingChanged() {
        Settings.shared.hideWhenTyping = hideWhenTypingCheckbox.state == .on
    }
    
    @objc private func positionChanged() {
        let selectedIndex = positionPopUp.indexOfSelectedItem
        if selectedIndex >= 0 && selectedIndex < IndicatorPosition.allCases.count {
            Settings.shared.indicatorPosition = IndicatorPosition.allCases[selectedIndex]
        }
    }
    
    @objc private func offsetChanged() {
        let value = CGFloat(offsetSlider.doubleValue)
        Settings.shared.offsetDistance = value
        offsetLabel.stringValue = "\(Int(value)) px"
    }
    
    @objc private func launchAtLoginChanged() {
        Settings.shared.launchAtLogin = launchAtLoginCheckbox.state == .on
    }
    
    // MARK: - Update Controls
    private func updateControls() {
        let settings = Settings.shared
        
        hideWhenTypingCheckbox.state = settings.hideWhenTyping ? .on : .off
        launchAtLoginCheckbox.state = settings.launchAtLogin ? .on : .off
        
        // 设置位置选择
        if let index = IndicatorPosition.allCases.firstIndex(of: settings.indicatorPosition) {
            positionPopUp.selectItem(at: index)
        }
        
        // 设置距离滑块
        offsetSlider.doubleValue = Double(settings.offsetDistance)
        offsetLabel.stringValue = "\(Int(settings.offsetDistance)) px"
    }
} 