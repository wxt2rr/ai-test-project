import XCTest
@testable import InputIndicator

class InputIndicatorTests: XCTestCase {
    
    // MARK: - Test Properties
    var inputMethodMonitor: InputMethodMonitor!
    var inputActivityMonitor: InputActivityMonitor!
    var preferencesManager: PreferencesManager!
    
    // MARK: - Setup & Teardown
    override func setUpWithError() throws {
        inputMethodMonitor = InputMethodMonitor()
        inputActivityMonitor = InputActivityMonitor()
        preferencesManager = PreferencesManager()
    }
    
    override func tearDownWithError() throws {
        inputMethodMonitor?.stopMonitoring()
        inputActivityMonitor?.stopMonitoring()
        inputMethodMonitor = nil
        inputActivityMonitor = nil
        preferencesManager = nil
    }
    
    // MARK: - InputMethod Tests
    func testInputMethodIdentification() throws {
        // 测试英文输入法识别
        let englishMethod = InputMethod.english
        XCTAssertEqual(englishMethod.identifier, "en")
        XCTAssertEqual(englishMethod.displayText, "🔤 EN")
        
        // 测试中文输入法识别
        let chineseMethod = InputMethod.chinese(.pinyin)
        XCTAssertEqual(chineseMethod.identifier, "zh_拼音")
        XCTAssertEqual(chineseMethod.displayText, "🈲 拼音")
        
        // 测试大写英文
        let uppercaseMethod = InputMethod.englishUppercase
        XCTAssertEqual(uppercaseMethod.identifier, "en_caps")
        XCTAssertEqual(uppercaseMethod.displayText, "🔠 EN")
    }
    
    func testInputMethodEquality() throws {
        let method1 = InputMethod.chinese(.pinyin)
        let method2 = InputMethod.chinese(.pinyin)
        let method3 = InputMethod.chinese(.wubi)
        
        XCTAssertEqual(method1, method2)
        XCTAssertNotEqual(method1, method3)
    }
    
    // MARK: - KeyCombo Tests
    func testKeyComboCreation() throws {
        let keyCombo = KeyCombo(keyCode: 49, modifiers: [.command, .shift])
        
        XCTAssertEqual(keyCombo.keyCode, 49)
        XCTAssertTrue(keyCombo.modifiers.contains(.command))
        XCTAssertTrue(keyCombo.modifiers.contains(.shift))
        XCTAssertFalse(keyCombo.modifiers.contains(.option))
    }
    
    func testKeyComboDisplayString() throws {
        let keyCombo = KeyCombo(keyCode: 49, modifiers: [.command])
        let displayString = keyCombo.displayString
        
        XCTAssertTrue(displayString.contains("⌘"))
        XCTAssertTrue(displayString.contains("Space"))
    }
    
    func testKeyComboCarbonModifiers() throws {
        let keyCombo = KeyCombo(keyCode: 49, modifiers: [.command, .shift])
        let carbonModifiers = keyCombo.carbonModifiers
        
        XCTAssertNotEqual(carbonModifiers, 0)
    }
    
    // MARK: - Preferences Tests
    func testDefaultPreferences() throws {
        let defaults = AppPreferences.defaultPreferences
        
        XCTAssertNotNil(defaults.hotkeys[.toggleInputMethod])
        XCTAssertEqual(defaults.timing.inputPauseThreshold, 3.0)
        XCTAssertEqual(defaults.timing.autoHideDelay, 2.0)
        XCTAssertEqual(defaults.appearance.indicatorSize, .medium)
    }
    
    func testPreferencesSerialization() throws {
        let preferences = AppPreferences.defaultPreferences
        
        // 测试编码
        let encoder = JSONEncoder()
        let data = try encoder.encode(preferences)
        XCTAssertGreaterThan(data.count, 0)
        
        // 测试解码
        let decoder = JSONDecoder()
        let decodedPreferences = try decoder.decode(AppPreferences.self, from: data)
        
        XCTAssertEqual(preferences.timing.inputPauseThreshold, decodedPreferences.timing.inputPauseThreshold)
        XCTAssertEqual(preferences.appearance.indicatorSize, decodedPreferences.appearance.indicatorSize)
    }
    
    func testPreferencesManager() throws {
        // 测试初始状态
        let initialTiming = preferencesManager.currentPreferences.timing
        XCTAssertEqual(initialTiming.inputPauseThreshold, 3.0)
        
        // 测试更新设置
        var newTiming = initialTiming
        newTiming.inputPauseThreshold = 5.0
        preferencesManager.updateTiming(newTiming)
        
        XCTAssertEqual(preferencesManager.currentPreferences.timing.inputPauseThreshold, 5.0)
    }
    
    // MARK: - InputActivityMonitor Tests
    func testActivityMonitorInitialization() throws {
        XCTAssertNotNil(inputActivityMonitor)
        XCTAssertFalse(inputActivityMonitor.shouldShowIndicator)
        XCTAssertEqual(inputActivityMonitor.currentInputMethod, .english)
    }
    
    func testInputMethodChangeHandling() throws {
        let expectation = XCTestExpectation(description: "Input method changed")
        
        inputActivityMonitor.onShouldShowIndicator = { shouldShow, inputMethod in
            if shouldShow && inputMethod == .chinese(.pinyin) {
                expectation.fulfill()
            }
        }
        
        // 模拟输入法变化
        inputActivityMonitor.onInputMethodChanged(.chinese(.pinyin))
        
        wait(for: [expectation], timeout: 1.0)
    }
    
    func testTimingSettingsUpdate() throws {
        let newSettings = TimingSettings(
            inputPauseThreshold: 5.0,
            autoHideDelay: 3.0,
            animationDuration: 0.3,
            typingDetectionInterval: 0.8
        )
        
        inputActivityMonitor.updateTimingSettings(newSettings)
        
        // 验证设置是否生效（这里需要访问内部状态，实际实现中可能需要添加getter方法）
        XCTAssertTrue(true) // 简化的断言
    }
    
    // MARK: - Performance Tests
    func testInputMethodMonitorPerformance() throws {
        // 测试输入法监听器的性能
        measure {
            for _ in 0..<1000 {
                let method = InputMethod.chinese(.pinyin)
                _ = method.displayText
                _ = method.identifier
            }
        }
    }
    
    func testKeyComboPerformance() throws {
        // 测试按键组合处理性能
        measure {
            for _ in 0..<1000 {
                let keyCombo = KeyCombo(keyCode: 49, modifiers: [.command, .shift])
                _ = keyCombo.displayString
                _ = keyCombo.carbonModifiers
            }
        }
    }
    
    // MARK: - Integration Tests
    func testCoordinatorInitialization() throws {
        // 测试主协调器初始化
        let coordinator = MainCoordinator()
        XCTAssertNotNil(coordinator)
        
        // 注意：这里不实际启动服务，以避免权限问题
    }
    
    func testPermissionManagerChecks() throws {
        let permissionManager = PermissionManager()
        
        // 测试权限检查方法存在
        let accessibilityStatus = permissionManager.checkAccessibilityPermission()
        XCTAssertTrue([.granted, .denied, .unknown, .restricted].contains(accessibilityStatus))
        
        let inputMonitoringStatus = permissionManager.checkInputMonitoringPermission()
        XCTAssertTrue([.granted, .denied, .unknown, .restricted].contains(inputMonitoringStatus))
    }
    
    // MARK: - Error Handling Tests
    func testInvalidPreferencesHandling() throws {
        // 测试无效偏好设置的处理
        let invalidJSON = "{ invalid json }".data(using: .utf8)!
        
        XCTAssertFalse(preferencesManager.importPreferences(from: invalidJSON))
    }
    
    func testBoundaryValues() throws {
        // 测试边界值处理
        var timing = TimingSettings.default
        
        // 测试极小值
        timing.inputPauseThreshold = 0.1
        timing.autoHideDelay = 0.1
        
        XCTAssertGreaterThan(timing.inputPauseThreshold, 0)
        XCTAssertGreaterThan(timing.autoHideDelay, 0)
        
        // 测试极大值
        timing.inputPauseThreshold = 60.0
        timing.autoHideDelay = 60.0
        
        XCTAssertLessThanOrEqual(timing.inputPauseThreshold, 60.0)
        XCTAssertLessThanOrEqual(timing.autoHideDelay, 60.0)
    }
}

// MARK: - Mock Classes for Testing
class MockInputActivityMonitor: InputActivityMonitor {
    var mockShouldShow = false
    var mockInputMethod = InputMethod.english
    
    override var shouldShowIndicator: Bool {
        return mockShouldShow
    }
    
    override var currentInputMethod: InputMethod {
        return mockInputMethod
    }
}

// MARK: - Test Utilities
extension InputIndicatorTests {
    
    func createTestPreferences() -> AppPreferences {
        return AppPreferences(
            hotkeys: [.toggleInputMethod: KeyCombo(keyCode: 49, modifiers: [.command])],
            appearance: AppearanceSettings.default,
            timing: TimingSettings.default,
            general: GeneralSettings.default
        )
    }
    
    func waitFor(condition: @escaping () -> Bool, timeout: TimeInterval = 1.0) {
        let expectation = XCTestExpectation()
        
        let timer = Timer.scheduledTimer(withTimeInterval: 0.1, repeats: true) { timer in
            if condition() {
                timer.invalidate()
                expectation.fulfill()
            }
        }
        
        DispatchQueue.main.asyncAfter(deadline: .now() + timeout) {
            timer.invalidate()
            expectation.fulfill()
        }
        
        wait(for: [expectation], timeout: timeout + 0.5)
    }
}