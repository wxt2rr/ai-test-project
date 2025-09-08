import Cocoa
import Carbon

protocol InputMethodMonitorDelegate: AnyObject {
    func inputMethodDidChange(to type: InputMethodType)
}

class InputMethodMonitor {
    
    // MARK: - Properties
    weak var delegate: InputMethodMonitorDelegate?
    private var observer: Any?
    private var currentInputMethod: InputMethodType = .english
    
    // MARK: - Lifecycle
    init() {
        // 延迟启动监听，避免初始化时的权限问题
        updateCurrentInputMethod()
    }
    
    deinit {
        stopMonitoring()
    }
    
    // MARK: - Monitoring
    func startMonitoring() {
        // 监听输入法切换通知
        observer = DistributedNotificationCenter.default().addObserver(
            forName: NSNotification.Name(kTISNotifySelectedKeyboardInputSourceChanged as String),
            object: nil,
            queue: .main
        ) { [weak self] _ in
            self?.handleInputMethodChange()
        }
        
        // 同时监听文本输入上下文的变化
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(textInputContextDidChange),
            name: NSTextInputContext.keyboardSelectionDidChangeNotification,
            object: nil
        )
        
        print("输入法监听器已启动")
    }
    
    func stopMonitoring() {
        if let observer = observer {
            DistributedNotificationCenter.default().removeObserver(observer)
            self.observer = nil
        }
        
        NotificationCenter.default.removeObserver(self)
        print("输入法监听器已停止")
    }
    
    // MARK: - Private Methods
    private func handleInputMethodChange() {
        updateCurrentInputMethod()
    }
    
    @objc private func textInputContextDidChange() {
        // 延迟一小段时间以确保输入法状态已更新
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) {
            self.updateCurrentInputMethod()
        }
    }
    
    private func updateCurrentInputMethod() {
        let newInputMethod = getCurrentInputMethodType()
        
        if newInputMethod != currentInputMethod {
            currentInputMethod = newInputMethod
            delegate?.inputMethodDidChange(to: newInputMethod)
            
            // 发送通知
            NotificationCenter.default.post(
                name: .inputMethodChanged,
                object: newInputMethod
            )
            
            print("输入法已切换为: \(newInputMethod.displayText)")
        }
    }
    
    private func getCurrentInputMethodType() -> InputMethodType {
        // 检查 Caps Lock 状态
        if isCapsLockOn() {
            return .capsLock
        }
        
        // 获取当前输入法源
        guard let inputSource = TISCopyCurrentKeyboardInputSource()?.takeRetainedValue() else {
            return .english
        }
        
        // 获取输入法 ID
        guard let inputSourceID = TISGetInputSourceProperty(
            inputSource,
            kTISPropertyInputSourceID
        ) else {
            return .english
        }
        
        let sourceID = Unmanaged<CFString>.fromOpaque(inputSourceID).takeUnretainedValue() as String
        
        // 检查输入法类型
        if isChineseInputMethod(sourceID) {
            return .chinese
        }
        
        // 检查本地化名称
        if let localizedName = TISGetInputSourceProperty(
            inputSource,
            kTISPropertyLocalizedName
        ) {
            let name = Unmanaged<CFString>.fromOpaque(localizedName).takeUnretainedValue() as String
            if isChineseInputMethodByName(name) {
                return .chinese
            }
        }
        
        return .english
    }
    
    private func isChineseInputMethod(_ sourceID: String) -> Bool {
        let chineseInputMethods = [
            "com.apple.inputmethod.SCIM.ITABC",           // 简体拼音
            "com.apple.inputmethod.SCIM.Shuangpin",       // 简体双拼
            "com.apple.inputmethod.TCIM.Cangjie",         // 仓颉
            "com.apple.inputmethod.TCIM.Zhuyin",          // 注音
            "com.apple.inputmethod.TCIM.Pinyin",          // 拼音
            "com.sogou.inputmethod.sogou",                // 搜狗输入法
            "com.baidu.inputmethod.BaiduIM",              // 百度输入法
            "im.rime.inputmethod.Squirrel",               // 鼠须管
            "com.tencent.inputmethod.QQInput",            // QQ输入法
        ]
        
        // 检查完整匹配
        if chineseInputMethods.contains(sourceID) {
            return true
        }
        
        // 检查包含关系
        let chineseKeywords = [
            "chinese", "pinyin", "zhuyin", "cangjie", 
            "shuangpin", "wubi", "sogou", "baidu", 
            "rime", "squirrel"
        ]
        
        let lowerSourceID = sourceID.lowercased()
        return chineseKeywords.contains { lowerSourceID.contains($0) }
    }
    
    private func isChineseInputMethodByName(_ name: String) -> Bool {
        let chineseNames = [
            "简体拼音", "简体双拼", "繁体拼音", "注音",
            "仓颉", "速成", "笔画", "搜狗", "百度",
            "鼠须管", "QQ输入法", "微信输入法", "讯飞",
            "拼音", "五笔", "郑码", "智能ABC"
        ]
        
        return chineseNames.contains { name.contains($0) }
    }
    
    private func isCapsLockOn() -> Bool {
        let flags = NSEvent.modifierFlags
        return flags.contains(.capsLock)
    }
    
    // MARK: - Public Methods
    func getCurrentInputMethod() -> InputMethodType {
        return currentInputMethod
    }
    
    func refreshInputMethodStatus() {
        updateCurrentInputMethod()
    }
}

// MARK: - Notifications
extension Notification.Name {
    static let inputMethodChanged = Notification.Name("inputMethodChanged")
} 