/**
 * 提醒编辑器管理器
 */
class ReminderEditor {
  constructor() {
    this.isEditing = false;
    this.currentReminderId = null;
    this.templates = {};
    this.currentTemplate = null;
    
    this.init();
  }

  async init() {
    try {
      // 等待工具类加载
      await this.waitForUtilities();
      
      // 加载模板数据
      await this.loadTemplates();
      
      // 绑定事件监听器
      this.bindEventListeners();
      
      console.log('Reminder Editor initialized');
    } catch (error) {
      console.error('Failed to initialize reminder editor:', error);
    }
  }

  async waitForUtilities() {
    const maxWaitTime = 3000;
    const checkInterval = 100;
    let waitTime = 0;

    while (waitTime < maxWaitTime) {
      if (typeof NotificationTemplateManager !== 'undefined' && 
          typeof PlaceholderParser !== 'undefined' &&
          typeof CronValidator !== 'undefined') {
        return;
      }
      
      await new Promise(resolve => setTimeout(resolve, checkInterval));
      waitTime += checkInterval;
    }
    
    console.warn('Some utilities may not be available in editor');
  }

  async loadTemplates() {
    try {
      if (typeof NotificationTemplateManager !== 'undefined') {
        this.templates = await NotificationTemplateManager.getAllTemplates();
      } else {
        // 回退到基本模板
        this.templates = {
          'simple_template': {
            id: 'simple_template',
            name: '简约通知',
            notificationTemplate: {
              title: '{{title}}',
              message: '{{content}}'
            }
          }
        };
      }

      this.populateTemplateSelect();
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
  }

  populateTemplateSelect() {
    const select = document.getElementById('templateSelect');
    if (!select) {
      console.warn('templateSelect element not found');
      return;
    }
    
    select.innerHTML = '<option value="">选择模板...</option>';

    Object.values(this.templates).forEach(template => {
      const option = document.createElement('option');
      option.value = template.id;
      option.textContent = template.name;
      select.appendChild(option);
    });
  }

  bindEventListeners() {
    // 检查并绑定取消按钮
    const cancelBtn = document.getElementById('cancelBtn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        this.close();
      });
    } else {
      console.warn('cancelBtn element not found');
    }

    // 检查并绑定保存按钮
    const saveBtn = document.getElementById('saveBtn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => {
        this.save();
      });
    } else {
      console.warn('saveBtn element not found');
    }

    // 检查并绑定测试按钮
    const testBtn = document.getElementById('testBtn');
    if (testBtn) {
      testBtn.addEventListener('click', () => {
        this.testNotification();
      });
    } else {
      console.warn('testBtn element not found');
    }

    // 检查并绑定模板选择
    const templateSelect = document.getElementById('templateSelect');
    if (templateSelect) {
      templateSelect.addEventListener('change', (e) => {
        this.handleTemplateChange(e.target.value);
      });
    } else {
      console.warn('templateSelect element not found');
    }

    // 检查并绑定占位符输入
    const placeholderInput = document.getElementById('placeholderInput');
    if (placeholderInput) {
      placeholderInput.addEventListener('input', () => {
        this.updatePreview();
        this.validatePlaceholders();
      });
    } else {
      console.warn('placeholderInput element not found');
    }

    // 检查并绑定定时类型
    const timingType = document.getElementById('timingType');
    if (timingType) {
      timingType.addEventListener('change', (e) => {
        this.handleTimingTypeChange(e.target.value);
      });
    } else {
      console.warn('timingType element not found');
    }

    // 检查并绑定定时值
    const timingValue = document.getElementById('timingValue');
    if (timingValue) {
      timingValue.addEventListener('input', () => {
        this.validateTiming();
        this.updateCronPreview();
      });
    } else {
      console.warn('timingValue element not found');
    }

    // ESC键关闭
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.close();
      }
    });
  }

  async handleTemplateChange(templateId) {
    if (!templateId) {
      this.currentTemplate = null;
      this.clearPlaceholderHints();
      this.updatePreview();
      return;
    }

    this.currentTemplate = this.templates[templateId];
    await this.updatePlaceholderHints();
    this.updatePreview();
    this.clearError('templateError');
  }

  async updatePlaceholderHints() {
    if (!this.currentTemplate) return;

    try {
      let hints = '';
      
      if (typeof PlaceholderParser !== 'undefined') {
        const placeholders = PlaceholderParser.extractPlaceholders(
          this.currentTemplate.notificationTemplate
        );
        
        hints = placeholders.map(key => {
          const isAutoFill = PlaceholderParser.isAutoFillPlaceholder(key);
          const description = PlaceholderParser.getPlaceholderDescription(key);
          return `{{${key}}}=请填写${description}${isAutoFill ? ' (自动填充)' : ''}`;
        }).join('\n');
      } else {
        hints = '提示: 请根据模板要求填写占位符';
      }

      const hintsElement = document.getElementById('placeholderHints');
      if (hintsElement) {
        hintsElement.textContent = hints;
      }
    } catch (error) {
      console.error('Error updating placeholder hints:', error);
    }
  }

  clearPlaceholderHints() {
    const hintsElement = document.getElementById('placeholderHints');
    if (hintsElement) {
      hintsElement.textContent = '';
    }
  }

  handleTimingTypeChange(type) {
    const valueInput = document.getElementById('timingValue');
    const cronPreview = document.getElementById('cronPreview');

    switch (type) {
      case 'interval':
        valueInput.placeholder = '5 (分钟)';
        cronPreview.classList.add('hidden');
        break;
      case 'daily':
        valueInput.placeholder = '09:30 (时:分)';
        cronPreview.classList.add('hidden');
        break;
      case 'cron':
        valueInput.placeholder = '0 */30 9-18 * * 1-5';
        cronPreview.classList.remove('hidden');
        break;
    }

    this.validateTiming();
    this.updateCronPreview();
  }

  updatePreview() {
    if (!this.currentTemplate) {
      this.showDefaultPreview();
      return;
    }

    try {
      const placeholderInput = document.getElementById('placeholderInput').value;
      let placeholderValues = {};

      if (typeof PlaceholderParser !== 'undefined') {
        placeholderValues = PlaceholderParser.parseKeyValuePairs(placeholderInput);
      } else {
        // 简单解析
        placeholderInput.split('\n').forEach(line => {
          const match = line.match(/\{\{([^}]+)\}\}\s*=\s*(.+)/);
          if (match) {
            placeholderValues[match[1]] = match[2];
          }
        });
      }

      // 构建预览
      let title = this.currentTemplate.notificationTemplate.title || '';
      let message = this.currentTemplate.notificationTemplate.message || '';

      // 替换占位符
      Object.entries(placeholderValues).forEach(([key, value]) => {
        const placeholder = `{{${key}}}`;
        title = title.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
        message = message.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
      });

      // 更新预览
      document.querySelector('.preview-notification-title').textContent = title || '预览标题';
      document.querySelector('.preview-notification-message').textContent = message || '预览内容';

    } catch (error) {
      console.error('Error updating preview:', error);
      this.showDefaultPreview();
    }
  }

  showDefaultPreview() {
    document.querySelector('.preview-notification-title').textContent = '预览标题';
    document.querySelector('.preview-notification-message').textContent = '预览内容';
  }

  validatePlaceholders() {
    if (!this.currentTemplate) {
      this.clearError('placeholderError');
      return true;
    }

    try {
      const placeholderInput = document.getElementById('placeholderInput').value;
      
      if (typeof PlaceholderParser !== 'undefined') {
        // 格式验证
        const formatValidation = PlaceholderParser.validateFormat(placeholderInput);
        if (!formatValidation.valid) {
          this.showError('placeholderError', formatValidation.errors[0]);
          return false;
        }

        // 占位符完整性验证
        const placeholderValues = PlaceholderParser.parseKeyValuePairs(placeholderInput);
        const validation = PlaceholderParser.validatePlaceholders(
          this.currentTemplate.notificationTemplate, 
          placeholderValues
        );

        if (!validation.valid) {
          this.showError('placeholderError', `缺少必需的占位符: ${validation.missing.join(', ')}`);
          return false;
        }
      }

      this.clearError('placeholderError');
      return true;
    } catch (error) {
      console.error('Error validating placeholders:', error);
      this.showError('placeholderError', '占位符验证失败');
      return false;
    }
  }

  validateTiming() {
    const type = document.getElementById('timingType').value;
    const value = document.getElementById('timingValue').value.trim();

    if (!value) {
      this.showError('timingError', '请输入定时值');
      return false;
    }

    switch (type) {
      case 'interval':
        const minutes = parseInt(value);
        if (isNaN(minutes) || minutes <= 0) {
          this.showError('timingError', '请输入有效的分钟数');
          return false;
        }
        break;

      case 'daily':
        const timePattern = /^([01]?\d|2[0-3]):([0-5]?\d)$/;
        if (!timePattern.test(value)) {
          this.showError('timingError', '请输入有效的时间格式 (HH:MM)');
          return false;
        }
        break;

      case 'cron':
        if (typeof CronValidator !== 'undefined') {
          const validation = CronValidator.validate(value);
          if (!validation.valid) {
            this.showError('timingError', validation.error);
            return false;
          }
        } else {
          // 简单的Cron格式检查
          const parts = value.split(/\s+/);
          if (parts.length !== 5 && parts.length !== 6) {
            this.showError('timingError', 'Cron表达式格式错误');
            return false;
          }
        }
        break;
    }

    this.clearError('timingError');
    return true;
  }

  updateCronPreview() {
    const type = document.getElementById('timingType').value;
    const value = document.getElementById('timingValue').value.trim();
    const preview = document.getElementById('cronPreview');

    if (type !== 'cron' || !value) {
      preview.textContent = '';
      return;
    }

    try {
      if (typeof CronValidator !== 'undefined') {
        const validation = CronValidator.validate(value);
        if (validation.valid) {
          const description = CronValidator.describeCron(value);
          const nextExecutions = CronValidator.getNextExecutions(value, 3);
          const formattedTimes = CronValidator.formatExecutionTimes(nextExecutions);
          
          preview.innerHTML = `
            <strong>描述:</strong> ${description}<br>
            <strong>下次执行:</strong> ${formattedTimes.join(', ')}
          `;
        } else {
          preview.textContent = `错误: ${validation.error}`;
        }
      } else {
        preview.textContent = '下次执行时间: 计算中...';
      }
    } catch (error) {
      preview.textContent = '预览失败';
    }
  }

  validate() {
    let isValid = true;

    // 验证模板选择
    if (!document.getElementById('templateSelect').value) {
      this.showError('templateError', '请选择通知模板');
      isValid = false;
    }

    // 验证占位符
    if (!this.validatePlaceholders()) {
      isValid = false;
    }

    // 验证定时设置
    if (!this.validateTiming()) {
      isValid = false;
    }

    return isValid;
  }

  async save() {
    if (!this.validate()) {
      return;
    }

    try {
      const reminder = this.collectFormData();
      
      console.log('Saving reminder:', reminder);
      
      if (typeof ReminderManager !== 'undefined') {
        console.log('Using ReminderManager');
        if (this.isEditing) {
          await ReminderManager.updateReminder(this.currentReminderId, reminder);
        } else {
          await ReminderManager.saveReminder(reminder);
        }
      } else {
        console.log('ReminderManager not available, using fallback');
        // 回退实现
        const result = await chrome.storage.local.get(['reminders']);
        const reminders = result.reminders || {};
        
        if (this.isEditing) {
          reminders[this.currentReminderId] = {
            ...reminders[this.currentReminderId],
            ...reminder,
            updatedAt: new Date().toISOString()
          };
        } else {
          reminder.id = `reminder_${Date.now()}`;
          reminder.createdAt = new Date().toISOString();
          reminder.updatedAt = new Date().toISOString();
          reminders[reminder.id] = reminder;
        }
        
        await chrome.storage.local.set({ reminders });
        
        // 调度提醒
        if (reminder.enabled) {
          await chrome.runtime.sendMessage({
            type: 'SCHEDULE_REMINDER',
            reminder: reminder
          });
        }
      }

      // 通知父窗口刷新数据
      if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'refreshData' }, '*');
      }
      
      this.close();

    } catch (error) {
      console.error('Failed to save reminder:', error);
      alert('保存失败: ' + error.message);
    }
  }

  collectFormData() {
    const templateId = document.getElementById('templateSelect').value;
    const placeholderInput = document.getElementById('placeholderInput').value;
    const timingType = document.getElementById('timingType').value;
    const timingValue = document.getElementById('timingValue').value.trim();

    let placeholderValues = {};
    
    if (typeof PlaceholderParser !== 'undefined') {
      placeholderValues = PlaceholderParser.parseKeyValuePairs(placeholderInput);
    } else {
      // 简单解析
      placeholderInput.split('\n').forEach(line => {
        const match = line.match(/\{\{([^}]+)\}\}\s*=\s*(.+)/);
        if (match) {
          placeholderValues[match[1]] = match[2];
        }
      });
    }

    return {
      templateId: templateId,
      placeholderInput: placeholderInput,
      placeholderValues: placeholderValues,
      timing: {
        type: timingType,
        value: timingValue
      },
      enabled: true
    };
  }

  async testNotification() {
    if (!this.validate()) {
      return;
    }

    try {
      const reminder = this.collectFormData();
      console.log('Testing notification with reminder:', reminder);
      
      if (typeof ReminderManager !== 'undefined') {
        console.log('Using ReminderManager for test notification');
        await ReminderManager.testNotification(reminder.templateId, reminder.placeholderValues);
      } else {
        console.log('ReminderManager not available, using fallback test');
        // 回退到简单通知
        await chrome.runtime.sendMessage({
          type: 'TEST_NOTIFICATION'
        });
      }

      this.showSuccess('测试通知已发送！');

    } catch (error) {
      console.error('Failed to test notification:', error);
      alert('测试通知失败: ' + error.message);
    }
  }

  open(editId = null) {
    this.isEditing = !!editId;
    this.currentReminderId = editId;

    // 更新标题
    document.getElementById('editorTitle').textContent = this.isEditing ? '编辑提醒' : '新建提醒';

    if (this.isEditing) {
      this.loadReminderData(editId);
    } else {
      this.resetForm();
    }

    // 编辑器已经显示，无需额外操作
  }

  async loadReminderData(id) {
    try {
      let reminder;
      
      if (typeof ReminderManager !== 'undefined') {
        reminder = await ReminderManager.getReminder(id);
      } else {
        const result = await chrome.storage.local.get(['reminders']);
        reminder = result.reminders?.[id];
      }

      if (reminder) {
        document.getElementById('templateSelect').value = reminder.templateId || '';
        document.getElementById('placeholderInput').value = reminder.placeholderInput || '';
        document.getElementById('timingType').value = reminder.timing?.type || 'interval';
        document.getElementById('timingValue').value = reminder.timing?.value || '';

        await this.handleTemplateChange(reminder.templateId);
        this.handleTimingTypeChange(reminder.timing?.type || 'interval');
      }
    } catch (error) {
      console.error('Failed to load reminder data:', error);
    }
  }

  resetForm() {
    document.getElementById('templateSelect').value = '';
    document.getElementById('placeholderInput').value = '';
    document.getElementById('timingType').value = 'interval';
    document.getElementById('timingValue').value = '';
    
    this.clearAllErrors();
    this.clearPlaceholderHints();
    this.showDefaultPreview();
    
    // 重置定时控件
    this.handleTimingTypeChange('interval');
  }

  close() {
    // 通知父窗口关闭编辑器
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: 'closeEditor' }, '*');
    }
  }

  isOpen() {
    return true; // iframe始终处于打开状态
  }

  showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
      element.textContent = message;
      element.style.display = 'block';
    } else {
      console.warn(`Error element not found: ${elementId}`);
    }
  }

  clearError(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.textContent = '';
      element.style.display = 'none';
    }
  }

  clearAllErrors() {
    ['templateError', 'placeholderError', 'timingError'].forEach(id => {
      this.clearError(id);
    });
  }

  showSuccess(message) {
    console.log('Success:', message);
    // 简单的成功提示
    alert(message);
  }
}

// 全局编辑器实例
let reminderEditor;

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  try {
    reminderEditor = new ReminderEditor();
    
    // 导出到全局作用域供其他页面调用
    window.reminderEditor = reminderEditor;
    
    console.log('ReminderEditor initialized successfully');
  } catch (error) {
    console.error('Error initializing ReminderEditor:', error);
  }
}); 