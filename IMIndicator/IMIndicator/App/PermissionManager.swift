import Cocoa
import ApplicationServices

class PermissionManager {
    
    // MARK: - Accessibility Permission
    func requestAccessibilityPermission() -> Bool {
        print("开始请求辅助功能权限...")
        
        // 检查是否已经有权限
        if hasAccessibilityPermission() {
            print("已经有辅助功能权限")
            return true
        }
        
        print("没有权限，开始请求...")
        
        // 请求权限 - 这会触发系统对话框并让应用出现在辅助功能列表中
        let options = [kAXTrustedCheckOptionPrompt.takeUnretainedValue() as String: true]
        let result = AXIsProcessTrustedWithOptions(options as CFDictionary)
        
        print("权限请求结果: \(result)")
        
        // 即使结果是false，应用也应该已经出现在辅助功能列表中了
        return result
    }
    
    func hasAccessibilityPermission() -> Bool {
        return AXIsProcessTrusted()
    }
    
    // MARK: - Input Monitoring Permission
    func requestInputMonitoringPermission() -> Bool {
        // 创建一个临时的事件监听器来触发权限请求
        let eventMask: CGEventMask = 1 << CGEventType.keyDown.rawValue
        
        guard let _ = CGEvent.tapCreate(
            tap: .cgSessionEventTap,
            place: .headInsertEventTap,
            options: .listenOnly,
            eventsOfInterest: eventMask,
            callback: { _, _, _, _ in return nil },
            userInfo: nil
        ) else {
            return false
        }
        
        // CFRelease is not needed in ARC
        return true
    }
    
    // MARK: - Prompt Methods
    func showAccessibilityPermissionPrompt() {
        let alert = NSAlert()
        alert.messageText = "需要辅助功能权限"
        alert.informativeText = """
        IMIndicator 需要辅助功能权限来：
        
        • 获取当前应用的光标位置
        • 监听键盘事件以智能控制显示
        • 读取输入框的文本信息
        
        点击"系统偏好设置"按钮来授予权限。
        """
        alert.alertStyle = .warning
        alert.addButton(withTitle: "打开系统偏好设置")
        alert.addButton(withTitle: "取消")
        
        let response = alert.runModal()
        
        if response == .alertFirstButtonReturn {
            openAccessibilityPreferences()
        }
    }
    
    private func openAccessibilityPreferences() {
        // 尝试打开 macOS Ventura 及更新版本的设置
        if #available(macOS 13.0, *) {
            let url = URL(string: "x-apple.systempreferences:com.apple.Accessibility-Settings.extension")!
            if NSWorkspace.shared.open(url) {
                return
            }
        }
        
        // 回退到旧版本的系统偏好设置
        let urls = [
            "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility",
            "x-apple.systempreferences:com.apple.preferences.security?Privacy_Accessibility"
        ]
        
        for urlString in urls {
            if let url = URL(string: urlString), NSWorkspace.shared.open(url) {
                break
            }
        }
    }
    
    // MARK: - Status Check
    func checkAllPermissions() -> PermissionStatus {
        let accessibility = hasAccessibilityPermission()
        
        return PermissionStatus(
            accessibility: accessibility,
            allGranted: accessibility
        )
    }
    
    // MARK: - Periodic Check
    func startPeriodicPermissionCheck(interval: TimeInterval = 2.0) {
        Timer.scheduledTimer(withTimeInterval: interval, repeats: true) { _ in
            let status = self.checkAllPermissions()
            NotificationCenter.default.post(
                name: .permissionStatusChanged,
                object: status
            )
        }
    }
}

// MARK: - Permission Status
struct PermissionStatus {
    let accessibility: Bool
    let allGranted: Bool
    
    var description: String {
        return """
        权限状态:
        • 辅助功能: \(accessibility ? "✅ 已授权" : "❌ 未授权")
        • 整体状态: \(allGranted ? "✅ 全部已授权" : "❌ 需要更多权限")
        """
    }
}

// MARK: - Notifications
extension Notification.Name {
    static let permissionStatusChanged = Notification.Name("permissionStatusChanged")
} 