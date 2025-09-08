import Cocoa
import OSLog

/// 偏好设置窗口控制器
class PreferencesWindowController: NSWindowController {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "Preferences")
    private let preferencesManager: PreferencesManager
    
    // MARK: - Initialization
    init(preferencesManager: PreferencesManager) {
        self.preferencesManager = preferencesManager
        
        // 创建窗口
        let window = NSWindow(
            contentRect: NSRect(x: 0, y: 0, width: 500, height: 400),
            styleMask: [.titled, .closable],
            backing: .buffered,
            defer: false
        )
        
        super.init(window: window)
        
        setupWindow()
        setupViewController()
    }
    
    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }
    
    // MARK: - Private Methods
    private func setupWindow() {
        guard let window = window else { return }
        
        window.title = "Input Indicator 偏好设置"
        window.center()
        window.isReleasedWhenClosed = false
        
        // 设置窗口级别
        window.level = .floating
    }
    
    private func setupViewController() {
        let viewController = PreferencesViewController(preferencesManager: preferencesManager)
        contentViewController = viewController
    }
}

/// 偏好设置视图控制器
class PreferencesViewController: NSViewController {
    
    // MARK: - Properties
    private let preferencesManager: PreferencesManager
    
    // MARK: - Initialization
    init(preferencesManager: PreferencesManager) {
        self.preferencesManager = preferencesManager
        super.init(nibName: nil, bundle: nil)
    }
    
    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }
    
    // MARK: - Lifecycle
    override func loadView() {
        view = NSView(frame: NSRect(x: 0, y: 0, width: 500, height: 400))
        view.wantsLayer = true
        view.layer?.backgroundColor = NSColor.controlBackgroundColor.cgColor
        
        setupUI()
    }
    
    // MARK: - Private Methods
    private func setupUI() {
        let stackView = NSStackView()
        stackView.orientation = .vertical
        stackView.spacing = 20
        stackView.translatesAutoresizingMaskIntoConstraints = false
        
        // 标题
        let titleLabel = NSTextField(labelWithString: "Input Indicator 偏好设置")
        titleLabel.font = NSFont.systemFont(ofSize: 16, weight: .bold)
        titleLabel.alignment = .center
        
        // 时间设置
        let timingGroup = createTimingSettingsGroup()
        
        // 外观设置
        let appearanceGroup = createAppearanceSettingsGroup()
        
        // 按钮组
        let buttonGroup = createButtonGroup()
        
        stackView.addArrangedSubview(titleLabel)
        stackView.addArrangedSubview(timingGroup)
        stackView.addArrangedSubview(appearanceGroup)
        stackView.addArrangedSubview(buttonGroup)
        
        view.addSubview(stackView)
        
        NSLayoutConstraint.activate([
            stackView.topAnchor.constraint(equalTo: view.topAnchor, constant: 20),
            stackView.leadingAnchor.constraint(equalTo: view.leadingAnchor, constant: 20),
            stackView.trailingAnchor.constraint(equalTo: view.trailingAnchor, constant: -20),
            stackView.bottomAnchor.constraint(lessThanOrEqualTo: view.bottomAnchor, constant: -20)
        ])
    }
    
    private func createTimingSettingsGroup() -> NSView {
        let groupBox = NSBox()
        groupBox.title = "时间设置"
        groupBox.boxType = .primary
        
        let contentView = NSView()
        groupBox.contentView = contentView
        
        // 暂停阈值设置
        let pauseLabel = NSTextField(labelWithString: "停止输入后显示延迟:")
        let pauseField = NSTextField()
        pauseField.stringValue = "\(preferencesManager.currentPreferences.timing.inputPauseThreshold)"
        pauseField.target = self
        pauseField.action = #selector(pauseThresholdChanged(_:))
        
        // 自动隐藏延迟
        let hideLabel = NSTextField(labelWithString: "自动隐藏延迟:")
        let hideField = NSTextField()
        hideField.stringValue = "\(preferencesManager.currentPreferences.timing.autoHideDelay)"
        hideField.target = self
        hideField.action = #selector(autoHideDelayChanged(_:))
        
        // 布局
        let stackView = NSStackView(views: [pauseLabel, pauseField, hideLabel, hideField])
        stackView.orientation = .vertical
        stackView.spacing = 8
        stackView.translatesAutoresizingMaskIntoConstraints = false
        
        contentView.addSubview(stackView)
        NSLayoutConstraint.activate([
            stackView.topAnchor.constraint(equalTo: contentView.topAnchor, constant: 10),
            stackView.leadingAnchor.constraint(equalTo: contentView.leadingAnchor, constant: 10),
            stackView.trailingAnchor.constraint(equalTo: contentView.trailingAnchor, constant: -10),
            stackView.bottomAnchor.constraint(equalTo: contentView.bottomAnchor, constant: -10)
        ])
        
        return groupBox
    }
    
    private func createAppearanceSettingsGroup() -> NSView {
        let groupBox = NSBox()
        groupBox.title = "外观设置"
        groupBox.boxType = .primary
        
        let contentView = NSView()
        groupBox.contentView = contentView
        
        // 透明度设置
        let transparencyLabel = NSTextField(labelWithString: "透明度:")
        let transparencySlider = NSSlider()
        transparencySlider.minValue = 0.3
        transparencySlider.maxValue = 1.0
        transparencySlider.doubleValue = preferencesManager.currentPreferences.appearance.transparency
        transparencySlider.target = self
        transparencySlider.action = #selector(transparencyChanged(_:))
        
        // 布局
        let stackView = NSStackView(views: [transparencyLabel, transparencySlider])
        stackView.orientation = .vertical
        stackView.spacing = 8
        stackView.translatesAutoresizingMaskIntoConstraints = false
        
        contentView.addSubview(stackView)
        NSLayoutConstraint.activate([
            stackView.topAnchor.constraint(equalTo: contentView.topAnchor, constant: 10),
            stackView.leadingAnchor.constraint(equalTo: contentView.leadingAnchor, constant: 10),
            stackView.trailingAnchor.constraint(equalTo: contentView.trailingAnchor, constant: -10),
            stackView.bottomAnchor.constraint(equalTo: contentView.bottomAnchor, constant: -10)
        ])
        
        return groupBox
    }
    
    private func createButtonGroup() -> NSView {
        let stackView = NSStackView()
        stackView.orientation = .horizontal
        stackView.spacing = 10
        
        let resetButton = NSButton(title: "恢复默认", target: self, action: #selector(resetToDefaults))
        let closeButton = NSButton(title: "关闭", target: self, action: #selector(closeWindow))
        
        stackView.addArrangedSubview(resetButton)
        stackView.addArrangedSubview(NSView()) // 占位符
        stackView.addArrangedSubview(closeButton)
        
        return stackView
    }
    
    // MARK: - Actions
    @objc private func pauseThresholdChanged(_ sender: NSTextField) {
        if let value = Double(sender.stringValue), value > 0 {
            var timing = preferencesManager.currentPreferences.timing
            timing.inputPauseThreshold = value
            preferencesManager.updateTiming(timing)
        }
    }
    
    @objc private func autoHideDelayChanged(_ sender: NSTextField) {
        if let value = Double(sender.stringValue), value > 0 {
            var timing = preferencesManager.currentPreferences.timing
            timing.autoHideDelay = value
            preferencesManager.updateTiming(timing)
        }
    }
    
    @objc private func transparencyChanged(_ sender: NSSlider) {
        var appearance = preferencesManager.currentPreferences.appearance
        appearance.transparency = sender.doubleValue
        preferencesManager.updateAppearance(appearance)
    }
    
    @objc private func resetToDefaults() {
        let alert = NSAlert()
        alert.messageText = "恢复默认设置"
        alert.informativeText = "确定要恢复所有设置为默认值吗？此操作无法撤销。"
        alert.addButton(withTitle: "恢复默认")
        alert.addButton(withTitle: "取消")
        alert.alertStyle = .warning
        
        if alert.runModal() == .alertFirstButtonReturn {
            preferencesManager.resetToDefaults()
            // 重新加载界面
            loadView()
        }
    }
    
    @objc private func closeWindow() {
        view.window?.close()
    }
}