import Foundation
import ApplicationServices
import Cocoa
import OSLog

/// 光标跟踪器 - 使用 Accessibility API 获取光标位置
class CursorTracker {
    
    // MARK: - Properties
    private let logger = Logger(subsystem: "com.moderntools.inputindicator", category: "CursorTracker")
    
    // 回调闭包
    var onCursorPositionChanged: ((CGPoint) -> Void)?
    var onTextFieldFocusChanged: ((Bool) -> Void)?
    
    // 跟踪状态
    private var isTracking = false
    private var lastCursorPosition: CGPoint = .zero
    private var lastFocusedElement: AXUIElement?
    private var hasTextFieldFocus = false
    
    // 定时器
    private var trackingTimer: Timer?
    private var focusCheckTimer: Timer?
    
    // 性能优化
    private let trackingInterval: TimeInterval = 1.0 / 60.0 // 60 FPS
    private let focusCheckInterval: TimeInterval = 0.1 // 100ms
    private let positionChangeThreshold: CGFloat = 2.0 // 像素阈值
    
    // MARK: - Public Methods
    func startTracking() {
        guard !isTracking else {
            logger.warning("光标跟踪已经在运行")
            return
        }
        
        logger.info("开始光标位置跟踪")
        
        // 检查权限
        if !checkAccessibilityPermission() {
            logger.error("没有辅助功能权限，无法跟踪光标")
            return
        }
        
        // 启动跟踪定时器
        startTrackingTimer()
        startFocusCheckTimer()
        
        isTracking = true
        logger.info("光标跟踪启动成功")
    }
    
    func stopTracking() {
        guard isTracking else { return }
        
        logger.info("停止光标位置跟踪")
        
        trackingTimer?.invalidate()
        trackingTimer = nil
        
        focusCheckTimer?.invalidate()
        focusCheckTimer = nil
        
        isTracking = false
        logger.info("光标跟踪停止完成")
    }
    
    func getCurrentCursorPosition() -> CGPoint {
        return getCursorPosition() ?? lastCursorPosition
    }
    
    func hasTextFieldFocused() -> Bool {
        return hasTextFieldFocus
    }
    
    // MARK: - Private Methods
    private func checkAccessibilityPermission() -> Bool {
        return AXIsProcessTrusted()
    }
    
    private func startTrackingTimer() {
        trackingTimer = Timer.scheduledTimer(withTimeInterval: trackingInterval, repeats: true) { [weak self] _ in
            self?.updateCursorPosition()
        }
    }
    
    private func startFocusCheckTimer() {
        focusCheckTimer = Timer.scheduledTimer(withTimeInterval: focusCheckInterval, repeats: true) { [weak self] _ in
            self?.checkTextFieldFocus()
        }
    }
    
    private func updateCursorPosition() {
        guard let newPosition = getCursorPosition() else { return }
        
        // 检查位置变化是否足够大
        let distance = sqrt(pow(newPosition.x - lastCursorPosition.x, 2) + 
                          pow(newPosition.y - lastCursorPosition.y, 2))
        
        if distance >= positionChangeThreshold {
            lastCursorPosition = newPosition
            onCursorPositionChanged?(newPosition)
        }
    }
    
    private func checkTextFieldFocus() {
        let currentFocus = hasActiveTextInput()
        
        if currentFocus != hasTextFieldFocus {
            hasTextFieldFocus = currentFocus
            onTextFieldFocusChanged?(currentFocus)
            logger.debug("文本框焦点状态变化: \(currentFocus)")
        }
    }
    
    private func getCursorPosition() -> CGPoint? {
        // 获取系统级别的 UI 元素
        let systemElement = AXUIElementCreateSystemWide()
        
        // 尝试多种方法获取光标位置
        if let position = getCursorPositionFromFocusedElement(systemElement) {
            return position
        }
        
        if let position = getCursorPositionFromSelection(systemElement) {
            return position
        }
        
        if let position = getCursorPositionFromInsertionPoint(systemElement) {
            return position
        }
        
        return nil
    }
    
    private func getCursorPositionFromFocusedElement(_ systemElement: AXUIElement) -> CGPoint? {
        // 获取当前有焦点的元素
        var focusedElement: CFTypeRef?
        let result = AXUIElementCopyAttributeValue(systemElement, kAXFocusedUIElementAttribute as CFString, &focusedElement)
        
        guard result == .success,
              CFGetTypeID(focusedElement!) == AXUIElementGetTypeID() else {
            return nil
        }
        
        let element = focusedElement as! AXUIElement
        
        lastFocusedElement = element
        
        // 尝试获取插入点位置
        return getInsertionPointPosition(element)
    }
    
    private func getCursorPositionFromSelection(_ systemElement: AXUIElement) -> CGPoint? {
        guard let focusedElement = lastFocusedElement else { return nil }
        
        // 获取选中范围
        var selectedTextRange: CFTypeRef?
        let result = AXUIElementCopyAttributeValue(focusedElement, kAXSelectedTextRangeAttribute as CFString, &selectedTextRange)
        
        guard result == .success,
              CFGetTypeID(selectedTextRange!) == AXValueGetTypeID() else {
            return nil
        }
        
        let range = selectedTextRange as! AXValue
        
        // 获取选中文本的边界
        var rangeValue = CFRange()
        if AXValueGetValue(range, .cfRange, &rangeValue) {
            return getRangePosition(focusedElement, range: rangeValue)
        }
        
        return nil
    }
    
    private func getCursorPositionFromInsertionPoint(_ systemElement: AXUIElement) -> CGPoint? {
        guard let focusedElement = lastFocusedElement else { return nil }
        return getInsertionPointPosition(focusedElement)
    }
    
    private func getInsertionPointPosition(_ element: AXUIElement) -> CGPoint? {
        // 方法1: 直接获取插入点
        var insertionPoint: CFTypeRef?
        let result1 = AXUIElementCopyAttributeValue(element, kAXInsertionPointLineNumberAttribute as CFString, &insertionPoint)
        
        if result1 == .success {
            // 获取行号对应的位置
            if let position = getPositionFromLineNumber(element) {
                return position
            }
        }
        
        // 方法2: 通过选中范围获取位置
        var selectedRange: CFTypeRef?
        let result2 = AXUIElementCopyAttributeValue(element, kAXSelectedTextRangeAttribute as CFString, &selectedRange)
        
        if result2 == .success,
           CFGetTypeID(selectedRange!) == AXValueGetTypeID() {
            let range = selectedRange as! AXValue
            var cfRange = CFRange()
            if AXValueGetValue(range, .cfRange, &cfRange) {
                return getRangePosition(element, range: cfRange)
            }
        }
        
        // 方法3: 获取元素框架位置作为近似值
        return getElementFramePosition(element)
    }
    
    private func getPositionFromLineNumber(_ element: AXUIElement) -> CGPoint? {
        // 获取当前行的边界矩形
        var boundsValue: CFTypeRef?
        let result = AXUIElementCopyAttributeValue(element, kAXBoundsForRangeParameterizedAttribute as CFString, &boundsValue)
        
        guard result == .success,
              CFGetTypeID(boundsValue!) == AXValueGetTypeID() else {
            return nil
        }
        
        let bounds = boundsValue as! AXValue
        
        var rect = CGRect.zero
        if AXValueGetValue(bounds, .cgRect, &rect) {
            // 返回矩形的左上角作为光标位置
            return CGPoint(x: rect.minX, y: rect.minY)
        }
        
        return nil
    }
    
    private func getRangePosition(_ element: AXUIElement, range: CFRange) -> CGPoint? {
        // 创建范围值
        var mutableRange = range
        guard let rangeValue = AXValueCreate(.cfRange, &mutableRange) else {
            return nil
        }
        
        // 获取范围的边界
        var boundsValue: CFTypeRef?
        let result = AXUIElementCopyParameterizedAttributeValue(
            element,
            kAXBoundsForRangeParameterizedAttribute as CFString,
            rangeValue,
            &boundsValue
        )
        
        guard result == .success,
              CFGetTypeID(boundsValue!) == AXValueGetTypeID() else {
            return nil
        }
        
        let bounds = boundsValue as! AXValue
        
        var rect = CGRect.zero
        if AXValueGetValue(bounds, .cgRect, &rect) {
            // 对于插入点，返回范围的起始位置
            return CGPoint(x: rect.minX, y: rect.minY + rect.height)
        }
        
        return nil
    }
    
    private func getElementFramePosition(_ element: AXUIElement) -> CGPoint? {
        var positionValue: CFTypeRef?
        var sizeValue: CFTypeRef?
        
        let posResult = AXUIElementCopyAttributeValue(element, kAXPositionAttribute as CFString, &positionValue)
        let sizeResult = AXUIElementCopyAttributeValue(element, kAXSizeAttribute as CFString, &sizeValue)
        
        guard posResult == .success && sizeResult == .success,
              CFGetTypeID(positionValue!) == AXValueGetTypeID(),
              CFGetTypeID(sizeValue!) == AXValueGetTypeID() else {
            return nil
        }
        
        let position = positionValue as! AXValue
        let size = sizeValue as! AXValue
        
        var point = CGPoint.zero
        var cgSize = CGSize.zero
        
        if AXValueGetValue(position, .cgPoint, &point) &&
           AXValueGetValue(size, .cgSize, &cgSize) {
            // 返回文本框左下角位置作为近似光标位置
            return CGPoint(x: point.x + 5, y: point.y + cgSize.height - 5)
        }
        
        return nil
    }
    
    private func hasActiveTextInput() -> Bool {
        let systemElement = AXUIElementCreateSystemWide()
        
        // 获取当前有焦点的元素
        var focusedElement: CFTypeRef?
        let result = AXUIElementCopyAttributeValue(systemElement, kAXFocusedUIElementAttribute as CFString, &focusedElement)
        
        guard result == .success,
              CFGetTypeID(focusedElement!) == AXUIElementGetTypeID() else {
            return false
        }
        
        let element = focusedElement as! AXUIElement
        
        // 检查元素是否支持文本输入
        return isTextInputElement(element)
    }
    
    private func isTextInputElement(_ element: AXUIElement) -> Bool {
        // 获取元素角色
        var roleValue: CFTypeRef?
        let result = AXUIElementCopyAttributeValue(element, kAXRoleAttribute as CFString, &roleValue)
        
        guard result == .success,
              let role = roleValue as? String else {
            return false
        }
        
        // 检查是否为文本输入相关角色
        let textInputRoles = [
            kAXTextFieldRole,
            kAXTextAreaRole,
            kAXStaticTextRole,
            kAXComboBoxRole
        ]
        
        return textInputRoles.contains { $0 as String == role }
    }
}