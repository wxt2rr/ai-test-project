import Foundation
import ApplicationServices
import Cocoa
import OSLog

/// 权限管理器 - 处理应用所需的系统权限
class PermissionManager {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "PermissionManager")
    
    // 权限状态
    enum PermissionStatus {
        case granted
        case denied
        case unknown
        case restricted
    }
    
    // 权限类型
    enum PermissionType: String, CaseIterable {
        case accessibility = "辅助功能"
        case inputMonitoring = "输入监听"
        case screenRecording = "屏幕录制"
        
        var description: String {
            switch self {
            case .accessibility:
                return "需要辅助功能权限以获取光标位置和监听输入状态"
            case .inputMonitoring:
                return "需要输入监听权限以检测键盘输入活动"
            case .screenRecording:
                return "需要屏幕录制权限以在某些应用中获取光标位置（可选）"
            }
        }
    }
    
    // MARK: - Public Methods
    func checkAndRequestPermissions(completion: @escaping (Bool) -> Void) {
        logger.info("开始检查权限")
        
        // 检查必需权限
        let accessibilityStatus = checkAccessibilityPermission()
        
        logger.info("权限状态 - 辅助功能: \(accessibilityStatus)")
        
        // 如果已经有权限，直接返回成功
        if accessibilityStatus == .granted {
            completion(true)
            return
        }
        
        // 如果没有权限，显示申请对话框（但不阻塞）
        DispatchQueue.main.async { [weak self] in
            self?.requestAccessibilityPermissionNonBlocking { granted in
                completion(granted)
            }
        }
    }
    
    func checkAccessibilityPermission() -> PermissionStatus {
        let trusted = AXIsProcessTrusted()
        return trusted ? .granted : .denied
    }
    
    func checkInputMonitoringPermission() -> PermissionStatus {
        // 在 macOS 10.15+ 中，输入监听权限通常与辅助功能权限绑定
        // 这里提供一个简化的检查
        return checkAccessibilityPermission()
    }
    
    func checkScreenRecordingPermission() -> PermissionStatus {
        // 屏幕录制权限检查（可选功能）
        if #available(macOS 10.15, *) {
            let hasPermission = CGPreflightScreenCaptureAccess()
            return hasPermission ? .granted : .denied
        } else {
            return .granted // 旧版本不需要此权限
        }
    }
    
    func requestAccessibilityPermission(completion: @escaping (Bool) -> Void) {
        logger.info("请求辅助功能权限")
        
        // 显示权限说明对话框
        DispatchQueue.main.async {
            self.showAccessibilityPermissionDialog { userResponse in
                if userResponse {
                    self.openAccessibilityPreferences()
                    
                    // 启动权限检查循环
                    self.startPermissionCheckLoop(completion: completion)
                } else {
                    completion(false)
                }
            }
        }
    }
    
    func requestAccessibilityPermissionNonBlocking(completion: @escaping (Bool) -> Void) {
        logger.info("非阻塞式请求辅助功能权限")
        
        // 直接检查权限状态，不显示对话框
        let currentStatus = checkAccessibilityPermission()
        if currentStatus == .granted {
            completion(true)
            return
        }
        
        // 如果没有权限，记录日志但不阻塞
        logger.warning("缺少辅助功能权限，应用将以限制模式运行")
        
        // 延迟 3 秒后显示权限提示（不阻塞启动）
        DispatchQueue.main.asyncAfter(deadline: .now() + 3.0) { [weak self] in
            self?.showDelayedPermissionPrompt()
        }
        
        completion(false)
    }
    
    func openAccessibilityPreferences() {
        logger.info("打开辅助功能偏好设置")
        
        let url = URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_Accessibility")!
        NSWorkspace.shared.open(url)
    }
    
    func openInputMonitoringPreferences() {
        logger.info("打开输入监听偏好设置")
        
        let url = URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_ListenEvent")!
        NSWorkspace.shared.open(url)
    }
    
    func openScreenRecordingPreferences() {
        logger.info("打开屏幕录制偏好设置")
        
        let url = URL(string: "x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture")!
        NSWorkspace.shared.open(url)
    }
    
    // MARK: - Private Methods
    private func showAccessibilityPermissionDialog(completion: @escaping (Bool) -> Void) {
        let alert = NSAlert()
        alert.messageText = "需要辅助功能权限"
        alert.informativeText = """
        Input Indicator 需要辅助功能权限来：
        
        • 获取光标位置以正确显示输入法状态
        • 监听输入活动以智能显示/隐藏指示器
        • 检测文本框焦点状态
        
        点击"打开系统偏好设置"后，请在"隐私与安全性 > 辅助功能"中勾选 Input Indicator。
        """
        
        alert.addButton(withTitle: "打开系统偏好设置")
        alert.addButton(withTitle: "稍后设置")
        alert.addButton(withTitle: "了解更多")
        
        alert.alertStyle = .informational
        
        // 设置图标
        if let appIcon = NSApp.applicationIconImage {
            alert.icon = appIcon
        }
        
        let response = alert.runModal()
        
        switch response {
        case .alertFirstButtonReturn:
            completion(true)
        case .alertSecondButtonReturn:
            completion(false)
        case .alertThirdButtonReturn:
            showDetailedPermissionInfo()
            showAccessibilityPermissionDialog(completion: completion)
        default:
            completion(false)
        }
    }
    
    private func showDetailedPermissionInfo() {
        let alert = NSAlert()
        alert.messageText = "关于权限使用"
        alert.informativeText = """
        Input Indicator 是一个输入法状态显示工具，需要以下权限：
        
        🔐 辅助功能权限
        • 用途：获取当前光标位置和输入框状态
        • 重要性：核心功能，必需
        • 隐私：仅读取光标位置信息，不记录输入内容
        
        📝 输入监听权限
        • 用途：检测用户是否正在输入
        • 重要性：智能显示逻辑，必需
        • 隐私：仅检测输入活动，不获取具体内容
        
        📺 屏幕录制权限（可选）
        • 用途：在某些特殊应用中获取更准确的光标位置
        • 重要性：增强功能，可选
        • 隐私：不进行实际屏幕录制，仅用于位置检测
        
        ✅ 隐私承诺
        • 所有处理都在本地进行
        • 不收集或上传任何用户数据
        • 不记录用户输入内容
        • 开源代码，可审查
        """
        
        alert.addButton(withTitle: "我明白了")
        alert.alertStyle = .informational
        alert.runModal()
    }
    
    private func startPermissionCheckLoop(completion: @escaping (Bool) -> Void) {
        // 每秒检查一次权限状态，持续 60 秒
        var checkCount = 0
        let maxChecks = 60
        
        let timer = Timer.scheduledTimer(withTimeInterval: 1.0, repeats: true) { [weak self] timer in
            checkCount += 1
            
            if self?.checkAccessibilityPermission() == .granted {
                timer.invalidate()
                self?.logger.info("辅助功能权限已获得")
                completion(true)
            } else if checkCount >= maxChecks {
                timer.invalidate()
                self?.logger.warning("权限检查超时")
                self?.showPermissionTimeoutDialog()
                completion(false)
            }
        }
        
        // 保存计时器引用避免被释放
        RunLoop.current.add(timer, forMode: .common)
    }
    
    private func showPermissionTimeoutDialog() {
        let alert = NSAlert()
        alert.messageText = "权限设置超时"
        alert.informativeText = """
        看起来您还没有在系统偏好设置中授予权限。
        
        请按以下步骤操作：
        1. 打开系统偏好设置
        2. 前往"安全性与隐私" > "隐私"
        3. 在左侧列表中选择"辅助功能"
        4. 点击锁图标并输入密码
        5. 勾选"Input Indicator"
        
        完成后请重启应用。
        """
        
        alert.addButton(withTitle: "重新检查")
        alert.addButton(withTitle: "稍后设置")
        alert.alertStyle = .warning
        
        let response = alert.runModal()
        if response == .alertFirstButtonReturn {
            requestAccessibilityPermission { _ in }
        }
    }
    
    func getAllPermissionStatus() -> [PermissionType: PermissionStatus] {
        return [
            .accessibility: checkAccessibilityPermission(),
            .inputMonitoring: checkInputMonitoringPermission(),
            .screenRecording: checkScreenRecordingPermission()
        ]
    }
    
    func hasAllRequiredPermissions() -> Bool {
        return checkAccessibilityPermission() == .granted
    }
    
    private func showDelayedPermissionPrompt() {
        logger.info("显示延迟权限提示")
        
        let alert = NSAlert()
        alert.messageText = "Input Indicator 需要权限"
        alert.informativeText = "为了正常工作，Input Indicator 需要辅助功能权限。\n\n点击状态栏图标 > “设置权限” 可以随时授权。"
        alert.addButton(withTitle: "立即设置")
        alert.addButton(withTitle: "稍后设置")
        alert.alertStyle = .informational
        
        let response = alert.runModal()
        if response == .alertFirstButtonReturn {
            openAccessibilityPreferences()
        }
    }
}

// MARK: - Permission Status Extension
extension PermissionManager.PermissionStatus: CustomStringConvertible {
    var description: String {
        switch self {
        case .granted: return "已授权"
        case .denied: return "已拒绝"
        case .unknown: return "未知"
        case .restricted: return "受限制"
        }
    }
}