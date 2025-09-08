import Cocoa
import Foundation

protocol MenuBarControllerDelegate: AnyObject {
    func showPreferences()
    func quitApplication()
    func toggleIndicator()
}

class MenuBarController {
    
    // MARK: - Properties
    private var statusItem: NSStatusItem!
    weak var delegate: MenuBarControllerDelegate?
    
    init() {
        setupStatusItem()
        setupMenu()
    }
    
    deinit {
        NSStatusBar.system.removeStatusItem(statusItem)
    }
    
    // MARK: - Setup
    private func setupStatusItem() {
        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        NSLog("📱 创建菜单栏状态项...")
        
        guard let button = statusItem.button else {
            NSLog("❌ 无法获取菜单栏按钮")
            return
        }
        
        // 强制使用文本，确保一定能显示
        button.title = "输"
        button.font = NSFont.systemFont(ofSize: 14, weight: .medium)
        
        button.toolTip = "IMIndicator - 输入法状态指示器"
        button.action = #selector(statusItemClicked)
        button.target = self
        
        // 强制显示状态项
        statusItem.isVisible = true
        
        NSLog("✅ 菜单栏图标设置完成: \(button.title ?? "no title")")
        
        // 延迟验证图标是否可见
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
            if let statusButton = self.statusItem.button {
                NSLog("🔍 菜单栏图标验证 - 标题: '\(statusButton.title ?? "nil")', 可见: \(self.statusItem.isVisible)")
            }
        }
    }
    
    @objc private func statusItemClicked() {
        NSLog("菜单栏图标被点击")
        // 显示简单的测试对话框
        let alert = NSAlert()
        alert.messageText = "IMIndicator 正在运行"
        alert.informativeText = "菜单栏图标正常工作！"
        alert.runModal()
    }
    
    private func setupMenu() {
        let menu = NSMenu()
        
        // 标题项
        let titleItem = NSMenuItem(title: "IMIndicator", action: nil, keyEquivalent: "")
        titleItem.isEnabled = false
        menu.addItem(titleItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 开关指示器
        let toggleItem = NSMenuItem(
            title: "开关指示器",
            action: #selector(toggleIndicator),
            keyEquivalent: "t"
        )
        toggleItem.target = self
        menu.addItem(toggleItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 偏好设置
        let preferencesItem = NSMenuItem(
            title: "偏好设置...",
            action: #selector(showPreferences),
            keyEquivalent: ","
        )
        preferencesItem.target = self
        menu.addItem(preferencesItem)
        
        // 关于
        let aboutItem = NSMenuItem(
            title: "关于 IMIndicator",
            action: #selector(showAbout),
            keyEquivalent: ""
        )
        aboutItem.target = self
        menu.addItem(aboutItem)
        
        menu.addItem(NSMenuItem.separator())
        
        // 退出
        let quitItem = NSMenuItem(
            title: "退出",
            action: #selector(quitApplication),
            keyEquivalent: "q"
        )
        quitItem.target = self
        menu.addItem(quitItem)
        
        statusItem.menu = menu
    }
    
    // MARK: - Actions
    @objc private func toggleIndicator() {
        delegate?.toggleIndicator()
    }
    
    @objc private func showPreferences() {
        delegate?.showPreferences()
    }
    
    @objc private func quitApplication() {
        delegate?.quitApplication()
    }
    
    @objc private func showAbout() {
        let alert = NSAlert()
        alert.messageText = "关于 IMIndicator"
        alert.informativeText = """
        IMIndicator v1.0
        
        输入法状态指示器 - 在光标附近显示当前输入法状态
        
        特性：
        • 实时显示输入法状态（中文/英文/大写）
        • 智能显示/隐藏控制
        • 自定义位置和外观
        • 快捷键支持
        
        Copyright © 2024 IMIndicator. All rights reserved.
        """
        alert.alertStyle = .informational
        alert.addButton(withTitle: "确定")
        alert.runModal()
    }
    
    // MARK: - Public Methods
    func updateIcon(for inputMethodType: InputMethodType) {
        guard let button = statusItem.button else { return }
        
        DispatchQueue.main.async {
            switch inputMethodType {
            case .chinese:
                if let image = NSImage(systemSymbolName: "character.textbox", accessibilityDescription: "中文") {
                    image.size = NSSize(width: 18, height: 18)
                    button.image = image
                } else {
                    button.title = "中"
                }
            case .english:
                if let image = NSImage(systemSymbolName: "keyboard", accessibilityDescription: "英文") {
                    image.size = NSSize(width: 18, height: 18)
                    button.image = image
                } else {
                    button.title = "EN"
                }
            case .capsLock:
                if let image = NSImage(systemSymbolName: "capslock", accessibilityDescription: "大写") {
                    image.size = NSSize(width: 18, height: 18)
                    button.image = image
                } else {
                    button.title = "CAP"
                }
            }
        }
    }
}

// MARK: - Input Method Type
enum InputMethodType {
    case chinese
    case english
    case capsLock
    
    var displayText: String {
        switch self {
        case .chinese: return "中"
        case .english: return "EN"
        case .capsLock: return "CAP"
        }
    }
    
    var emoji: String {
        switch self {
        case .chinese: return "🔤"
        case .english: return "🔠"
        case .capsLock: return "��"
        }
    }
} 