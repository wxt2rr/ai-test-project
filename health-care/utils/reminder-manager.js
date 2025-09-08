/**
 * 提醒管理器
 * 负责提醒的增删改查和状态管理
 */
class ReminderManager {
  /**
   * 保存提醒
   */
  static async saveReminder(reminder) {
    const reminders = await this.getAllReminders();
    
    // 为新提醒生成ID
    if (!reminder.id) {
      reminder.id = `reminder_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    
    // 设置时间戳
    if (!reminder.createdAt) {
      reminder.createdAt = new Date().toISOString();
    }
    reminder.updatedAt = new Date().toISOString();
    
    // 验证提醒配置
    const validation = this.validateReminder(reminder);
    if (!validation.valid) {
      throw new Error(`Invalid reminder: ${validation.errors.join(', ')}`);
    }
    
    reminders[reminder.id] = reminder;
    await chrome.storage.local.set({ reminders });
    
    // 如果提醒已启用，设置定时器
    if (reminder.enabled) {
      await this.scheduleReminder(reminder);
    }
    
    return reminder.id;
  }
  
  /**
   * 获取所有提醒
   */
  static async getAllReminders() {
    const result = await chrome.storage.local.get(['reminders']);
    return result.reminders || {};
  }
  
  /**
   * 获取指定提醒
   */
  static async getReminder(id) {
    const reminders = await this.getAllReminders();
    return reminders[id];
  }
  
  /**
   * 删除提醒
   */
  static async deleteReminder(id) {
    const reminders = await this.getAllReminders();
    
    if (!reminders[id]) {
      throw new Error(`Reminder ${id} not found`);
    }
    
    // 清除定时器
    await this.clearReminderAlarm(id);
    
    delete reminders[id];
    await chrome.storage.local.set({ reminders });
  }
  
  /**
   * 更新提醒
   */
  static async updateReminder(id, updates) {
    const reminders = await this.getAllReminders();
    const reminder = reminders[id];
    
    if (!reminder) {
      throw new Error(`Reminder ${id} not found`);
    }
    
    // 合并更新
    const updatedReminder = {
      ...reminder,
      ...updates,
      id: id, // 确保ID不被覆盖
      updatedAt: new Date().toISOString()
    };
    
    // 验证更新后的提醒
    const validation = this.validateReminder(updatedReminder);
    if (!validation.valid) {
      throw new Error(`Invalid reminder update: ${validation.errors.join(', ')}`);
    }
    
    reminders[id] = updatedReminder;
    await chrome.storage.local.set({ reminders });
    
    // 重新设置定时器
    await this.scheduleReminder(updatedReminder);
    
    return updatedReminder;
  }
  
  /**
   * 启用/禁用提醒
   */
  static async toggleReminder(id, enabled) {
    const reminder = await this.getReminder(id);
    if (!reminder) {
      throw new Error(`Reminder ${id} not found`);
    }
    
    return await this.updateReminder(id, { enabled });
  }
  
  /**
   * 获取启用的提醒列表
   */
  static async getEnabledReminders() {
    const allReminders = await this.getAllReminders();
    return Object.values(allReminders).filter(reminder => reminder.enabled);
  }
  
  /**
   * 验证提醒配置
   */
  static validateReminder(reminder) {
    const errors = [];
    
    if (!reminder.templateId) {
      errors.push('必须选择通知模板');
    }
    
    if (!reminder.placeholderInput && !reminder.placeholderValues) {
      errors.push('必须配置占位符内容');
    }
    
    if (!reminder.timing) {
      errors.push('必须配置定时规则');
    } else {
      if (!reminder.timing.type) {
        errors.push('必须指定定时类型');
      }
      if (!reminder.timing.value) {
        errors.push('必须设置定时值');
      }
    }
    
    // 验证Cron表达式（如果是cron类型）
    if (reminder.timing?.type === 'cron') {
      try {
        // 这里需要引入cron-parser库来验证
        // 暂时用简单的正则验证
        const cronPattern = /^(\*|[0-5]?\d|\*\/\d+)\s+(\*|[01]?\d|2[0-3]|\*\/\d+)\s+(\*|[01]?\d|2\d|3[01]|\*\/\d+)\s+(\*|[01]?\d|\*\/\d+)\s+(\*|[0-6]|\*\/\d+)$/;
        if (!cronPattern.test(reminder.timing.value)) {
          errors.push('Cron表达式格式不正确');
        }
      } catch (error) {
        errors.push('Cron表达式验证失败');
      }
    }
    
    return {
      valid: errors.length === 0,
      errors: errors
    };
  }
  
  /**
   * 设置提醒定时器
   */
  static async scheduleReminder(reminder) {
    if (!reminder.enabled) {
      await this.clearReminderAlarm(reminder.id);
      return;
    }
    
    try {
      // 发送消息给background script来设置定时器
      await chrome.runtime.sendMessage({
        type: 'SCHEDULE_REMINDER',
        reminder: reminder
      });
    } catch (error) {
      console.error('Failed to schedule reminder:', error);
    }
  }
  
  /**
   * 清除提醒定时器
   */
  static async clearReminderAlarm(id) {
    try {
      await chrome.runtime.sendMessage({
        type: 'CLEAR_REMINDER',
        reminderId: id
      });
    } catch (error) {
      console.error('Failed to clear reminder alarm:', error);
    }
  }
  
  /**
   * 测试通知
   */
  static async testNotification(templateId, placeholderValues) {
    try {
      const notification = await NotificationTemplateManager.buildNotification(
        templateId, 
        placeholderValues
      );
      
      // 添加测试标识
      notification.title = `[测试] ${notification.title}`;
      
      const notificationId = `test_${Date.now()}`;
      await chrome.notifications.create(notificationId, notification);
      
      return notificationId;
    } catch (error) {
      console.error('Failed to test notification:', error);
      throw error;
    }
  }
  
  /**
   * 导出提醒数据
   */
  static async exportReminders() {
    const reminders = await this.getAllReminders();
    const exportData = {
      reminders: reminders,
      exportDate: new Date().toISOString(),
      version: "1.0.0"
    };
    
    return JSON.stringify(exportData, null, 2);
  }
  
  /**
   * 导入提醒数据
   */
  static async importReminders(jsonData) {
    try {
      const data = JSON.parse(jsonData);
      
      if (!data.reminders) {
        throw new Error('Invalid export data: missing reminders');
      }
      
      const currentReminders = await this.getAllReminders();
      let importCount = 0;
      
      for (const [id, reminder] of Object.entries(data.reminders)) {
        // 生成新ID避免冲突
        const newId = `imported_${Date.now()}_${importCount}`;
        const importedReminder = {
          ...reminder,
          id: newId,
          enabled: false, // 导入的提醒默认禁用
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        // 验证提醒
        const validation = this.validateReminder(importedReminder);
        if (validation.valid) {
          currentReminders[newId] = importedReminder;
          importCount++;
        }
      }
      
      await chrome.storage.local.set({ reminders: currentReminders });
      return importCount;
      
    } catch (error) {
      throw new Error(`Failed to import reminders: ${error.message}`);
    }
  }
  
  /**
   * 清除所有提醒
   */
  static async clearAllReminders() {
    // 清除所有定时器
    const reminders = await this.getAllReminders();
    for (const id of Object.keys(reminders)) {
      await this.clearReminderAlarm(id);
    }
    
    // 清除存储
    await chrome.storage.local.set({ reminders: {} });
  }
  
  /**
   * 获取提醒统计信息
   */
  static async getReminderStats() {
    const reminders = await this.getAllReminders();
    const reminderList = Object.values(reminders);
    
    return {
      total: reminderList.length,
      enabled: reminderList.filter(r => r.enabled).length,
      disabled: reminderList.filter(r => !r.enabled).length,
      byType: {
        cron: reminderList.filter(r => r.timing?.type === 'cron').length,
        interval: reminderList.filter(r => r.timing?.type === 'interval').length,
        daily: reminderList.filter(r => r.timing?.type === 'daily').length
      },
      byTemplate: this.getTemplateUsageStats(reminderList)
    };
  }
  
  /**
   * 获取模板使用统计
   */
  static getTemplateUsageStats(reminders) {
    const stats = {};
    reminders.forEach(reminder => {
      const templateId = reminder.templateId;
      if (templateId) {
        stats[templateId] = (stats[templateId] || 0) + 1;
      }
    });
    return stats;
  }
  
  /**
   * 搜索提醒
   */
  static async searchReminders(query) {
    const reminders = await this.getAllReminders();
    const reminderList = Object.values(reminders);
    
    if (!query || query.trim() === '') {
      return reminderList;
    }
    
    const searchQuery = query.toLowerCase();
    
    return reminderList.filter(reminder => {
      // 搜索占位符内容
      const placeholderText = Object.values(reminder.placeholderValues || {}).join(' ').toLowerCase();
      
      return placeholderText.includes(searchQuery) ||
             (reminder.templateId && reminder.templateId.toLowerCase().includes(searchQuery));
    });
  }
  
  /**
   * 复制提醒
   */
  static async copyReminder(id) {
    const reminder = await this.getReminder(id);
    if (!reminder) {
      throw new Error(`Reminder ${id} not found`);
    }
    
    const copiedReminder = {
      ...reminder,
      id: undefined, // 让saveReminder生成新ID
      enabled: false, // 复制的提醒默认禁用
      placeholderValues: {
        ...reminder.placeholderValues,
        // 在标题中添加"副本"标识
        title: reminder.placeholderValues?.title ? 
               `${reminder.placeholderValues.title} (副本)` : 
               undefined,
        content: reminder.placeholderValues?.content ? 
                `${reminder.placeholderValues.content} (副本)` : 
                undefined
      }
    };
    
    return await this.saveReminder(copiedReminder);
  }
}

// 导出到全局作用域
if (typeof module !== 'undefined' && module.exports) {
  module.exports = ReminderManager;
} else if (typeof window !== 'undefined') {
  window.ReminderManager = ReminderManager;
} else if (typeof globalThis !== 'undefined') {
  globalThis.ReminderManager = ReminderManager;
} 