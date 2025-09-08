/**
 * 通知模板管理系统
 * 负责预设模板和自定义模板的管理
 */
class NotificationTemplateManager {
  static async getAllTemplates() {
    const result = await chrome.storage.local.get(['notificationTemplates']);
    const customTemplates = result.notificationTemplates || {};
    
    // 合并预设模板和自定义模板
    return {
      ...this.getBuiltInTemplates(),
      ...customTemplates
    };
  }
  
  /**
   * 获取内置预设模板
   */
  static getBuiltInTemplates() {
    return {
      facebook_template: {
        id: "facebook_template",
        name: "Facebook",
        description: "模仿Facebook桌面通知样式",
        type: "preset",
        isBuiltIn: true,
        notificationTemplate: {
          type: "basic",
          // iconUrl: chrome.runtime.getURL("assets/templates/facebook-icon.png"),
          title: "{{username}}",
          message: "{{content}}",
          contextMessage: "Facebook • {{time}}",
          priority: 1,
          buttons: [
            { title: "👍 {{like_text}}" },
            { title: "💬 {{comment_text}}" }
          ],
          requireInteraction: false
        },
        placeholders: [
          { key: "username", name: "用户名", required: true },
          { key: "content", name: "内容", required: true },
          { key: "time", name: "时间", autoFill: true },
          { key: "like_text", name: "点赞文字", defaultValue: "赞" },
          { key: "comment_text", name: "评论文字", defaultValue: "评论" }
        ]
      },
      
      youtube_template: {
        id: "youtube_template",
        name: "YouTube",
        description: "模仿YouTube视频通知样式",
        type: "preset",
        isBuiltIn: true,
        notificationTemplate: {
          type: "basic",
          // iconUrl: chrome.runtime.getURL("assets/templates/youtube-icon.png"),
          title: "{{channel_name}}",
          message: "{{video_title}}",
          contextMessage: "YouTube • {{upload_time}}",
          priority: 1,
          buttons: [
            { title: "▶️ 观看" },
            { title: "⏰ 稍后观看" }
          ],
          requireInteraction: false
        },
        placeholders: [
          { key: "channel_name", name: "频道名", required: true },
          { key: "video_title", name: "视频标题", required: true },
          { key: "upload_time", name: "上传时间", autoFill: true }
        ]
      },
      
      system_template: {
        id: "system_template",
        name: "系统通知",
        description: "系统级别的通知样式",
        type: "preset",
        isBuiltIn: true,
        notificationTemplate: {
          type: "basic",
          // iconUrl: chrome.runtime.getURL("assets/templates/system-icon.png"),
          title: "系统提醒",
          message: "{{message}}",
          contextMessage: "{{app_name}} • {{timestamp}}",
          priority: 0,
          buttons: [
            { title: "确定" },
            { title: "取消" }
          ],
          requireInteraction: true,
          silent: true
        },
        placeholders: [
          { key: "message", name: "提醒内容", required: true },
          { key: "app_name", name: "应用名称", defaultValue: "系统", autoFill: true },
          { key: "timestamp", name: "时间戳", autoFill: true }
        ]
      },
      
      simple_template: {
        id: "simple_template",
        name: "简约通知",
        description: "简洁的通知样式",
        type: "preset",
        isBuiltIn: true,
        notificationTemplate: {
          type: "basic",
          // iconUrl: chrome.runtime.getURL("assets/templates/simple-icon.png"),
          title: "{{title}}",
          message: "{{content}}",
          contextMessage: "HealthVibe",
          priority: 0,
          buttons: [
            { title: "{{action1}}" },
            { title: "{{action2}}" }
          ],
          requireInteraction: false
        },
        placeholders: [
          { key: "title", name: "标题", required: true },
          { key: "content", name: "内容", required: true },
          { key: "action1", name: "操作1", defaultValue: "完成" },
          { key: "action2", name: "操作2", defaultValue: "稍后" }
        ]
      }
    };
  }
  
  /**
   * 保存自定义模板
   */
  static async saveCustomTemplate(template) {
    const templates = await this.getCustomTemplates();
    
    // 为新模板生成ID
    if (!template.id) {
      template.id = `custom_${Date.now()}`;
    }
    
    // 设置模板属性
    template.type = "custom";
    template.isBuiltIn = false;
    template.createdAt = template.createdAt || new Date().toISOString();
    template.updatedAt = new Date().toISOString();
    
    templates[template.id] = template;
    await chrome.storage.local.set({ notificationTemplates: templates });
    
    return template.id;
  }
  
  /**
   * 获取自定义模板
   */
  static async getCustomTemplates() {
    const result = await chrome.storage.local.get(['notificationTemplates']);
    return result.notificationTemplates || {};
  }
  
  /**
   * 删除自定义模板
   */
  static async deleteTemplate(id) {
    if (this.getBuiltInTemplates()[id]) {
      throw new Error('Cannot delete built-in template');
    }
    
    const templates = await this.getCustomTemplates();
    delete templates[id];
    await chrome.storage.local.set({ notificationTemplates: templates });
  }
  
  /**
   * 获取指定模板
   */
  static async getTemplate(id) {
    const allTemplates = await this.getAllTemplates();
    return allTemplates[id];
  }
  
  /**
   * 构建通知对象
   */
  static async buildNotification(templateId, placeholderValues) {
    const template = await this.getTemplate(templateId);
    if (!template) {
      throw new Error(`Template ${templateId} not found`);
    }
    
    const notification = { ...template.notificationTemplate };
    
    // 替换占位符
    notification.title = this.replacePlaceholders(notification.title, placeholderValues);
    notification.message = this.replacePlaceholders(notification.message, placeholderValues);
    notification.contextMessage = this.replacePlaceholders(notification.contextMessage, placeholderValues);
    
    // 处理按钮
    if (notification.buttons) {
      notification.buttons = notification.buttons.map(button => ({
        ...button,
        title: this.replacePlaceholders(button.title, placeholderValues)
      }));
    }
    
    return notification;
  }
  
  /**
   * 替换占位符
   */
  static replacePlaceholders(text, values) {
    if (!text || typeof text !== 'string') return text;
    
    return text.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
      const trimmedKey = key.trim();
      
      // 用户提供的值优先
      if (values[trimmedKey] !== undefined) {
        return values[trimmedKey];
      }
      
      // 处理自动填充占位符
      switch (trimmedKey) {
        case 'time':
        case 'upload_time':
          return new Date().toLocaleTimeString();
        case 'timestamp':
          return new Date().toLocaleString();
        case 'app_name':
          return values[trimmedKey] || 'HealthVibe';
        case 'date':
          return new Date().toLocaleDateString();
        default:
          // 如果找不到值，保留原占位符
          return match;
      }
    });
  }
  
  /**
   * 验证模板配置
   */
  static validateTemplate(template) {
    const errors = [];
    
    if (!template.name || template.name.trim() === '') {
      errors.push('模板名称不能为空');
    }
    
    if (!template.notificationTemplate) {
      errors.push('通知配置不能为空');
    }
    
    const notif = template.notificationTemplate;
    if (notif) {
      if (!notif.title || notif.title.trim() === '') {
        errors.push('标题模板不能为空');
      }
      
      if (!notif.message || notif.message.trim() === '') {
        errors.push('内容模板不能为空');
      }
      
      // 图标是可选的
      // if (!notif.iconUrl || notif.iconUrl.trim() === '') {
      //   errors.push('图标路径不能为空');
      // }
      
      if (notif.priority !== undefined && (notif.priority < -2 || notif.priority > 2)) {
        errors.push('优先级必须在-2到2之间');
      }
    }
    
    return {
      valid: errors.length === 0,
      errors: errors
    };
  }
  
  /**
   * 复制模板（用于基于现有模板创建新模板）
   */
  static async copyTemplate(sourceId, newName) {
    const sourceTemplate = await this.getTemplate(sourceId);
    if (!sourceTemplate) {
      throw new Error(`Source template ${sourceId} not found`);
    }
    
    const newTemplate = {
      ...sourceTemplate,
      id: undefined, // 让saveCustomTemplate生成新ID
      name: newName,
      description: `基于 ${sourceTemplate.name} 创建`,
      type: "custom",
      isBuiltIn: false
    };
    
    return await this.saveCustomTemplate(newTemplate);
  }
  
  /**
   * 导出模板
   */
  static async exportTemplate(id) {
    const template = await this.getTemplate(id);
    if (!template) {
      throw new Error(`Template ${id} not found`);
    }
    
    const exportData = {
      ...template,
      exportDate: new Date().toISOString(),
      version: "1.0.0"
    };
    
    return JSON.stringify(exportData, null, 2);
  }
  
  /**
   * 导入模板
   */
  static async importTemplate(templateJson) {
    try {
      const template = JSON.parse(templateJson);
      
      // 验证模板
      const validation = this.validateTemplate(template);
      if (!validation.valid) {
        throw new Error(`Invalid template: ${validation.errors.join(', ')}`);
      }
      
      // 重置ID，作为新模板保存
      template.id = undefined;
      template.name = `${template.name} (导入)`;
      
      return await this.saveCustomTemplate(template);
      
    } catch (error) {
      throw new Error(`Failed to import template: ${error.message}`);
    }
  }
}

// 导出到全局作用域，供其他脚本使用
if (typeof module !== 'undefined' && module.exports) {
  module.exports = NotificationTemplateManager;
} else if (typeof window !== 'undefined') {
  window.NotificationTemplateManager = NotificationTemplateManager;
} else if (typeof globalThis !== 'undefined') {
  globalThis.NotificationTemplateManager = NotificationTemplateManager;
} 