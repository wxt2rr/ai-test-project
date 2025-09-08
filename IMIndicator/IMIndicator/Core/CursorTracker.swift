import Cocoa
import ApplicationServices

protocol CursorTrackerDelegate: AnyObject {
    func cursorPositionDidChange(to position: CGPoint)
    func cursorTrackingFailed(with error: CursorTrackingError)
}

enum CursorTrackingError: Error, LocalizedError {
    case accessibilityNotEnabled
    case cannotGetFocusedElement
    case cannotGetCursorPosition
    case unsupportedApplication
    
    var errorDescription: String? {
        switch self {
        case .accessibilityNotEnabled:
            return "辅助功能权限未启用"
        case .cannotGetFocusedElement:
            return "无法获取当前焦点元素"
        case .cannotGetCursorPosition:
            return "无法获取光标位置"
        case .unsupportedApplication:
            return "当前应用不支持光标位置获取"
        }
    }
}

class CursorTracker {
    
    // MARK: - Properties
    weak var delegate: CursorTrackerDelegate?
    private var timer: Timer?
    private var lastCursorPosition: CGPoint = .zero
    private var isTracking = false
    
    // 更新间隔（秒）
    var updateInterval: TimeInterval = 0.1
    
    // MARK: - Lifecycle
    deinit {
        stopTracking()
    }
    
    // MARK: - Tracking Control
    func startTracking() {
        guard !isTracking else { return }
        
        // 检查辅助功能权限
        guard AXIsProcessTrusted() else {
            delegate?.cursorTrackingFailed(with: .accessibilityNotEnabled)
            return
        }
        
        isTracking = true
        
        // 启动定时器
        timer = Timer.scheduledTimer(withTimeInterval: updateInterval, repeats: true) { [weak self] _ in
            self?.updateCursorPosition()
        }
        
        // 立即更新一次
        updateCursorPosition()
        
        print("光标跟踪已启动，更新间隔: \(updateInterval)s")
    }
    
    func stopTracking() {
        guard isTracking else { return }
        
        isTracking = false
        timer?.invalidate()
        timer = nil
        
        print("光标跟踪已停止")
    }
    
    // MARK: - Position Tracking
    private func updateCursorPosition() {
        do {
            let position = try getCurrentCursorPosition()
            
            // 检查位置是否有变化
            if !position.equalTo(lastCursorPosition) {
                lastCursorPosition = position
                delegate?.cursorPositionDidChange(to: position)
            }
        } catch {
            delegate?.cursorTrackingFailed(with: error as? CursorTrackingError ?? .cannotGetCursorPosition)
        }
    }
    
    private func getCurrentCursorPosition() throws -> CGPoint {
        // 获取系统范围的辅助功能元素
        let systemWideElement = AXUIElementCreateSystemWide()
        
        // 获取当前焦点元素
        var focusedElement: CFTypeRef?
        let focusResult = AXUIElementCopyAttributeValue(
            systemWideElement,
            kAXFocusedUIElementAttribute as CFString,
            &focusedElement
        )
        
        guard focusResult == .success,
              let element = focusedElement else {
            throw CursorTrackingError.cannotGetFocusedElement
        }
        
        let focusedUIElement = element as! AXUIElement
        
        // 尝试多种方法获取光标位置
        if let position = try? getInsertionPointPosition(from: focusedUIElement) {
            return position
        }
        
        if let position = try? getSelectedTextRangePosition(from: focusedUIElement) {
            return position
        }
        
        if let position = try? getCaretPosition(from: focusedUIElement) {
            return position
        }
        
        // 如果都失败了，尝试获取元素的位置作为备用
        if let position = try? getElementPosition(from: focusedUIElement) {
            return position
        }
        
        throw CursorTrackingError.cannotGetCursorPosition
    }
    
    // MARK: - Position Extraction Methods
    private func getInsertionPointPosition(from element: AXUIElement) throws -> CGPoint {
        var insertionPoint: CFTypeRef?
        let result = AXUIElementCopyAttributeValue(
            element,
            kAXInsertionPointLineNumberAttribute as CFString,
            &insertionPoint
        )
        
        if result == .success {
            // 尝试获取插入点的屏幕坐标
            var position: CFTypeRef?
            let posResult = AXUIElementCopyAttributeValue(
                element,
                kAXPositionAttribute as CFString,
                &position
            )
            
            if posResult == .success, let pos = position {
                var point = CGPoint.zero
                if AXValueGetValue(pos as! AXValue, .cgPoint, &point) {
                    return point
                }
            }
        }
        
        throw CursorTrackingError.cannotGetCursorPosition
    }
    
    private func getSelectedTextRangePosition(from element: AXUIElement) throws -> CGPoint {
        var selectedRange: CFTypeRef?
        let rangeResult = AXUIElementCopyAttributeValue(
            element,
            kAXSelectedTextRangeAttribute as CFString,
            &selectedRange
        )
        
        guard rangeResult == .success,
              let range = selectedRange else {
            throw CursorTrackingError.cannotGetCursorPosition
        }
        
        // 获取选中文本范围的边界
        var bounds: CFTypeRef?
        let boundsResult = AXUIElementCopyParameterizedAttributeValue(
            element,
            kAXBoundsForRangeParameterizedAttribute as CFString,
            range,
            &bounds
        )
        
        guard boundsResult == .success,
              let boundsCF = bounds else {
            throw CursorTrackingError.cannotGetCursorPosition
        }
        
        var rect = CGRect.zero
        if AXValueGetValue(boundsCF as! AXValue, .cgRect, &rect) {
            // 返回矩形的左上角坐标作为光标位置
            return rect.origin
        }
        
        throw CursorTrackingError.cannotGetCursorPosition
    }
    
    private func getCaretPosition(from element: AXUIElement) throws -> CGPoint {
        // 对于一些应用，可能需要查找子元素
        var children: CFTypeRef?
        let childrenResult = AXUIElementCopyAttributeValue(
            element,
            kAXChildrenAttribute as CFString,
            &children
        )
        
        if childrenResult == .success,
           let childArray = children as? [AXUIElement] {
            
            for child in childArray {
                // 递归查找文本输入相关的元素
                if let position = try? getElementPosition(from: child) {
                    return position
                }
            }
        }
        
        throw CursorTrackingError.cannotGetCursorPosition
    }
    
    private func getElementPosition(from element: AXUIElement) throws -> CGPoint {
        var position: CFTypeRef?
        let result = AXUIElementCopyAttributeValue(
            element,
            kAXPositionAttribute as CFString,
            &position
        )
        
        guard result == .success,
              let pos = position else {
            throw CursorTrackingError.cannotGetCursorPosition
        }
        
        var point = CGPoint.zero
        if AXValueGetValue(pos as! AXValue, .cgPoint, &point) {
            return point
        }
        
        throw CursorTrackingError.cannotGetCursorPosition
    }
    
    // MARK: - Public Methods
    func getCurrentPosition() -> CGPoint? {
        do {
            return try getCurrentCursorPosition()
        } catch {
            print("获取光标位置失败: \(error.localizedDescription)")
            return nil
        }
    }
    
    func setUpdateInterval(_ interval: TimeInterval) {
        updateInterval = max(0.05, interval) // 最小间隔 50ms
        
        if isTracking {
            stopTracking()
            startTracking()
        }
    }
    
    var lastKnownPosition: CGPoint {
        return lastCursorPosition
    }
} 