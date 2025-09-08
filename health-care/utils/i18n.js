/**
 * 国际化管理器
 */
class I18nManager {
  constructor() {
    this.currentLanguage = this.detectLanguage();
    this.messages = {};
    this.isInitialized = false;
  }

  /**
   * 检测当前语言
   */
  detectLanguage() {
    // 从Chrome设置中获取语言
    if (typeof chrome !== 'undefined' && chrome.i18n) {
      const uiLanguage = chrome.i18n.getUILanguage();
      if (uiLanguage.startsWith('zh')) {
        return 'zh';
      } else {
        return 'en';
      }
    }
    
    // 回退到浏览器语言
    const browserLang = navigator.language || navigator.userLanguage;
    return browserLang.startsWith('zh') ? 'zh' : 'en';
  }

  /**
   * 初始化国际化
   */
  async init() {
    try {
      await this.loadMessages();
      this.isInitialized = true;
      console.log(`I18n initialized for language: ${this.currentLanguage}`);
    } catch (error) {
      console.error('Failed to initialize i18n:', error);
    }
  }

  /**
   * 加载语言消息
   */
  async loadMessages() {
    if (typeof chrome !== 'undefined' && chrome.i18n) {
      // 使用Chrome的i18n API
      this.messages = {};
      // Chrome会自动根据_locales目录加载消息
    } else {
      // 回退实现：手动加载消息
      this.messages = this.getFallbackMessages();
    }
  }

  /**
   * 获取回退消息
   */
  getFallbackMessages() {
    const zhMessages = {
      extension_name: 'HealthVibe',
      new_reminder: '新建提醒',
      template_management: '模板管理',
      settings: '设置',
      search: '搜索',
      filter: '过滤',
      placeholder_config: '占位符配置',
      cron_expression: 'Cron表达式',
      timing_settings: '定时设置',
      notification_preview: '通知预览',
      save: '保存',
      cancel: '取消',
      delete: '删除',
      edit: '编辑',
      test_notification: '测试通知',
      export_data: '导出数据',
      total_reminders: '总提醒',
      enabled_reminders: '已启用',
      next_reminder: '下次提醒',
      status: '状态',
      all: '全部',
      enabled: '已启用',
      disabled: '已禁用',
      type: '类型',
      all_types: '全部类型',
      interval: '间隔',
      daily: '每日',
      cron: 'Cron',
      no_reminders: '还没有提醒',
      no_reminders_desc: '点击"新建提醒"创建您的第一个提醒',
      created_at: '创建时间',
      updated_at: '更新时间',
      next_execution: '下次执行',
      template_name: '模板名称',
      template_description: '模板描述',
      notification_title: '通知标题',
      notification_content: '通知内容',
      advanced_config: '高级配置',
      priority: '优先级',
      require_interaction: '需要交互',
      preview: '预览',
      import_template: '导入模板',
      export_template: '导出模板',
      copy_template: '复制模板',
      delete_template: '删除模板',
      built_in_templates: '预设模板',
      custom_templates: '自定义模板',
      format_hint: '格式: {{占位符}}=值，每行一个键值对',
      timing_type: '定时类型',
      timing_value: '定时值',
      minutes: '分钟',
      hours: '小时',
      time_format: '时:分',
      cron_format: 'Cron表达式格式',
      validation_error: '验证错误',
      save_success: '保存成功',
      delete_success: '删除成功',
      export_success: '导出成功',
      import_success: '导入成功',
      test_success: '测试通知已发送',
      operation_failed: '操作失败',
      confirm_delete: '确定要删除吗？',
      loading: '加载中...',
      no_data: '暂无数据'
    };

    const enMessages = {
      extension_name: 'HealthVibe',
      new_reminder: 'New Reminder',
      template_management: 'Template Management',
      settings: 'Settings',
      search: 'Search',
      filter: 'Filter',
      placeholder_config: 'Placeholder Configuration',
      cron_expression: 'Cron Expression',
      timing_settings: 'Timing Settings',
      notification_preview: 'Notification Preview',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      test_notification: 'Test Notification',
      export_data: 'Export Data',
      total_reminders: 'Total',
      enabled_reminders: 'Enabled',
      next_reminder: 'Next',
      status: 'Status',
      all: 'All',
      enabled: 'Enabled',
      disabled: 'Disabled',
      type: 'Type',
      all_types: 'All Types',
      interval: 'Interval',
      daily: 'Daily',
      cron: 'Cron',
      no_reminders: 'No reminders yet',
      no_reminders_desc: 'Click "New Reminder" to create your first reminder',
      created_at: 'Created',
      updated_at: 'Updated',
      next_execution: 'Next Execution',
      template_name: 'Template Name',
      template_description: 'Description',
      notification_title: 'Notification Title',
      notification_content: 'Notification Content',
      advanced_config: 'Advanced Config',
      priority: 'Priority',
      require_interaction: 'Require Interaction',
      preview: 'Preview',
      import_template: 'Import Template',
      export_template: 'Export Template',
      copy_template: 'Copy Template',
      delete_template: 'Delete Template',
      built_in_templates: 'Built-in Templates',
      custom_templates: 'Custom Templates',
      format_hint: 'Format: {{placeholder}}=value, one per line',
      timing_type: 'Timing Type',
      timing_value: 'Timing Value',
      minutes: 'minutes',
      hours: 'hours',
      time_format: 'HH:MM',
      cron_format: 'Cron Expression',
      validation_error: 'Validation Error',
      save_success: 'Saved successfully',
      delete_success: 'Deleted successfully',
      export_success: 'Exported successfully',
      import_success: 'Imported successfully',
      test_success: 'Test notification sent',
      operation_failed: 'Operation failed',
      confirm_delete: 'Are you sure you want to delete?',
      loading: 'Loading...',
      no_data: 'No data'
    };

    return this.currentLanguage === 'zh' ? zhMessages : enMessages;
  }

  /**
   * 获取消息
   */
  getMessage(key, substitutions = []) {
    if (typeof chrome !== 'undefined' && chrome.i18n) {
      return chrome.i18n.getMessage(key, substitutions);
    } else {
      // 回退实现
      let message = this.messages[key] || key;
      
      // 简单的替换实现
      if (substitutions.length > 0) {
        substitutions.forEach((sub, index) => {
          message = message.replace(`$${index + 1}`, sub);
        });
      }
      
      return message;
    }
  }

  /**
   * 切换语言
   */
  async switchLanguage(language) {
    if (language !== this.currentLanguage) {
      this.currentLanguage = language;
      await this.loadMessages();
      this.updatePageTexts();
      
      // 保存语言设置
      if (typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.local.set({ language: language });
      }
    }
  }

  /**
   * 初始化页面文本
   */
  initializePage() {
    if (!this.isInitialized) {
      console.warn('I18n not initialized, using fallback messages');
      this.messages = this.getFallbackMessages();
    }
    
    this.updatePageTexts();
  }

  /**
   * 更新页面文本
   */
  updatePageTexts() {
    // 更新所有带有data-i18n属性的元素
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(element => {
      const key = element.getAttribute('data-i18n');
      const message = this.getMessage(key);
      
      if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
        if (element.type === 'submit' || element.type === 'button') {
          element.value = message;
        } else {
          element.placeholder = message;
        }
      } else {
        element.textContent = message;
      }
    });

    // 更新带有data-i18n-title属性的元素的title
    const titleElements = document.querySelectorAll('[data-i18n-title]');
    titleElements.forEach(element => {
      const key = element.getAttribute('data-i18n-title');
      element.title = this.getMessage(key);
    });

    // 更新带有data-i18n-placeholder属性的元素的placeholder
    const placeholderElements = document.querySelectorAll('[data-i18n-placeholder]');
    placeholderElements.forEach(element => {
      const key = element.getAttribute('data-i18n-placeholder');
      element.placeholder = this.getMessage(key);
    });
  }

  /**
   * 格式化时间
   */
  formatTime(date) {
    if (this.currentLanguage === 'zh') {
      return new Intl.DateTimeFormat('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    } else {
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);
    }
  }

  /**
   * 格式化相对时间
   */
  formatRelativeTime(date) {
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffMinutes = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (this.currentLanguage === 'zh') {
      if (Math.abs(diffMinutes) < 60) {
        return diffMinutes > 0 ? `${diffMinutes}分钟后` : `${Math.abs(diffMinutes)}分钟前`;
      } else if (Math.abs(diffHours) < 24) {
        return diffHours > 0 ? `${diffHours}小时后` : `${Math.abs(diffHours)}小时前`;
      } else {
        return diffDays > 0 ? `${diffDays}天后` : `${Math.abs(diffDays)}天前`;
      }
    } else {
      if (Math.abs(diffMinutes) < 60) {
        return diffMinutes > 0 ? `in ${diffMinutes}m` : `${Math.abs(diffMinutes)}m ago`;
      } else if (Math.abs(diffHours) < 24) {
        return diffHours > 0 ? `in ${diffHours}h` : `${Math.abs(diffHours)}h ago`;
      } else {
        return diffDays > 0 ? `in ${diffDays}d` : `${Math.abs(diffDays)}d ago`;
      }
    }
  }

  /**
   * 获取当前语言
   */
  getCurrentLanguage() {
    return this.currentLanguage;
  }

  /**
   * 检查是否为中文
   */
  isChinese() {
    return this.currentLanguage === 'zh';
  }

  /**
   * 检查是否为英文
   */
  isEnglish() {
    return this.currentLanguage === 'en';
  }
}

// 创建全局实例
const I18n = new I18nManager();

// 页面加载时自动初始化
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', async () => {
    await I18n.init();
    I18n.initializePage();
  });
}

// 导出给其他模块使用
if (typeof window !== 'undefined') {
  window.I18nManager = I18nManager;
  window.I18n = I18n;
} 