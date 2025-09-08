/**
 * Background Service Worker
 * 负责定时器管理、通知触发和消息处理
 */

console.log('HealthVibe Service Worker starting...');

// Service Worker环境下的工具类定义
// 注意：Service Worker没有window对象，需要直接定义类

/**
 * 简化的Cron验证器（Service Worker版本）
 */
class CronValidator {
  static validate(expression) {
    try {
      const parts = expression.trim().split(/\s+/);
      if (parts.length < 5 || parts.length > 6) {
        return { valid: false, error: 'Cron表达式必须包含5-6个字段' };
      }
      
      // 简单验证每个字段
      const fields = [
        { name: '分钟', min: 0, max: 59 },
        { name: '小时', min: 0, max: 23 },
        { name: '日', min: 1, max: 31 },
        { name: '月', min: 1, max: 12 },
        { name: '周', min: 0, max: 7 }
      ];
      
      for (let i = 0; i < Math.min(parts.length, 5); i++) {
        const part = parts[i];
        const field = fields[i];
        
        if (part !== '*' && !this.validateField(part, field.min, field.max)) {
          return { valid: false, error: `${field.name}字段格式错误: ${part}` };
        }
      }
      
      return { valid: true };
    } catch (error) {
      return { valid: false, error: 'Cron表达式格式错误' };
    }
  }
  
  static validateField(field, min, max) {
    // 处理列表 (1,2,3)
    if (field.includes(',')) {
      return field.split(',').every(part => this.validateField(part.trim(), min, max));
    }
    
    // 处理范围 (1-5)
    if (field.includes('-')) {
      const [start, end] = field.split('-').map(n => parseInt(n));
      return !isNaN(start) && !isNaN(end) && start >= min && end <= max && start <= end;
    }
    
    // 处理步长 (*/2, 1-5/2)
    if (field.includes('/')) {
      const [range, step] = field.split('/');
      const stepNum = parseInt(step);
      if (isNaN(stepNum) || stepNum <= 0) return false;
      
      if (range === '*') return true;
      return this.validateField(range, min, max);
    }
    
    // 处理单个数字
    const num = parseInt(field);
    return !isNaN(num) && num >= min && num <= max;
  }
  
  static getNextExecutions(expression, count = 1) {
    try {
      // 简化实现：只支持基本的间隔计算
      const parts = expression.trim().split(/\s+/);
      const now = new Date();
      const executions = [];
      
      // 尝试解析简单的间隔表达式
      if (parts[0].startsWith('*/')) {
        const interval = parseInt(parts[0].substring(2));
        if (!isNaN(interval)) {
          for (let i = 0; i < count; i++) {
            const nextTime = new Date(now.getTime() + (interval * (i + 1) * 60000));
            executions.push(nextTime);
          }
        }
      } else {
        // 对于复杂表达式，返回下一个小时的整点
        const nextHour = new Date(now);
        nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);
        executions.push(nextHour);
      }
      
      return executions;
    } catch (error) {
      console.error('Error calculating next executions:', error);
      return [];
    }
  }
}

/**
 * 简化的通知模板管理器（Service Worker版本）
 */
class NotificationTemplateManager {
  static async buildNotification(templateId, placeholderValues) {
    try {
      // 获取模板
      const result = await chrome.storage.local.get(['customTemplates']);
      const customTemplates = result.customTemplates || [];
      
      // 内置模板
      const builtInTemplates = {
        'simple_template': {
          type: 'basic',
          title: '{{title}}',
          message: '{{content}}'
        },
        'facebook_template': {
          type: 'basic',
          title: '{{title}}',
          message: '{{content}}',
          contextMessage: 'Facebook • {{time}}'
        },
        'youtube_template': {
          type: 'basic',
          title: '{{title}} - YouTube',
          message: '{{content}}',
          contextMessage: 'YouTube • {{time}}'
        }
      };
      
      let template = builtInTemplates[templateId];
      if (!template) {
        const customTemplate = customTemplates.find(t => t.id === templateId);
        template = customTemplate?.notificationTemplate;
      }
      
      if (!template) {
        throw new Error(`Template not found: ${templateId}`);
      }
      
      // 替换占位符
      const notification = {
        type: template.type || 'basic',
        title: this.replacePlaceholders(template.title || '', placeholderValues),
        message: this.replacePlaceholders(template.message || '', placeholderValues)
      };
      
      if (template.contextMessage) {
        notification.contextMessage = this.replacePlaceholders(template.contextMessage, placeholderValues);
      }
      
      if (template.buttons && template.buttons.length > 0) {
        notification.buttons = template.buttons.map(btn => ({
          title: this.replacePlaceholders(btn.title || '', placeholderValues)
        }));
      }
      
      return notification;
    } catch (error) {
      console.error('Error building notification:', error);
      // 回退到简单通知
      return {
        type: 'basic',
        title: placeholderValues.title || 'HealthVibe',
        message: placeholderValues.content || '提醒时间到了！'
      };
    }
  }
  
  static replacePlaceholders(text, values) {
    if (!text) return '';
    
    let result = text;
    
    // 替换用户提供的值
    Object.entries(values).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      result = result.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
    });
    
    // 替换自动填充的值
    const autoValues = {
      time: new Date().toLocaleTimeString(),
      date: new Date().toLocaleDateString(),
      timestamp: Date.now().toString(),
      app_name: 'HealthVibe'
    };
    
    Object.entries(autoValues).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      result = result.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value);
    });
    
    return result;
  }
}

/**
 * 定时器管理器
 */
class TimerManager {
  static async scheduleReminder(reminder) {
    if (!reminder.enabled) {
      await this.clearReminder(reminder.id);
      return;
    }

    try {
      // 清除现有的定时器
      await chrome.alarms.clear(reminder.id);

      if (reminder.timing.type === 'cron') {
        await this.scheduleCronJob(reminder);
      } else if (reminder.timing.type === 'interval') {
        await this.scheduleInterval(reminder);
      } else if (reminder.timing.type === 'daily') {
        await this.scheduleDaily(reminder);
      }

      console.log(`Scheduled reminder ${reminder.id} (${reminder.timing.type})`);
    } catch (error) {
      console.error('Failed to schedule reminder:', error);
    }
  }

  static async scheduleCronJob(reminder) {
    try {
      const validation = CronValidator.validate(reminder.timing.value);
      if (!validation.valid) {
        console.error('Invalid cron expression:', reminder.timing.value);
        return;
      }

      const nextExecutions = CronValidator.getNextExecutions(reminder.timing.value, 1);
      if (nextExecutions.length === 0) {
        console.error('Cannot calculate next execution for:', reminder.timing.value);
        return;
      }

      const nextDate = nextExecutions[0];
      await chrome.alarms.create(reminder.id, {
        when: nextDate.getTime()
      });

      console.log(`Cron job scheduled for ${reminder.id} at ${nextDate}`);
    } catch (error) {
      console.error('Error in scheduleCronJob:', error);
      // 如果Cron解析失败，尝试作为间隔处理
      if (reminder.timing.value && !isNaN(reminder.timing.value)) {
        await this.scheduleInterval(reminder);
      }
    }
  }

  static async scheduleInterval(reminder) {
    const minutes = parseInt(reminder.timing.value);
    if (isNaN(minutes) || minutes <= 0) {
      console.error('Invalid interval value:', reminder.timing.value);
      return;
    }

    await chrome.alarms.create(reminder.id, {
      delayInMinutes: minutes,
      periodInMinutes: minutes
    });

    console.log(`Interval reminder scheduled for ${reminder.id} every ${minutes} minutes`);
  }

  static async scheduleDaily(reminder) {
    const timeStr = reminder.timing.value; // 格式: "09:30"
    const timeParts = timeStr.split(':');
    
    if (timeParts.length !== 2) {
      console.error('Invalid daily time format:', timeStr);
      return;
    }

    const hours = parseInt(timeParts[0]);
    const minutes = parseInt(timeParts[1]);

    if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
      console.error('Invalid daily time values:', timeStr);
      return;
    }

    // 计算下次执行时间
    const now = new Date();
    const nextExecution = new Date();
    nextExecution.setHours(hours, minutes, 0, 0);

    // 如果今天的时间已过，设置为明天
    if (nextExecution <= now) {
      nextExecution.setDate(nextExecution.getDate() + 1);
    }

    await chrome.alarms.create(reminder.id, {
      when: nextExecution.getTime()
    });

    console.log(`Daily reminder scheduled for ${reminder.id} at ${nextExecution}`);
  }

  static async clearReminder(id) {
    await chrome.alarms.clear(id);
    console.log(`Cleared reminder alarm: ${id}`);
  }

  static async handleAlarm(alarm) {
    try {
      console.log(`Alarm triggered: ${alarm.name}`);

      // 获取提醒配置
      const result = await chrome.storage.local.get(['reminders']);
      const reminders = result.reminders || {};
      const reminder = reminders[alarm.name];

      if (!reminder || !reminder.enabled) {
        console.log(`Reminder not found or disabled: ${alarm.name}`);
        return;
      }

      // 构建并显示通知
      await this.showNotification(reminder);

      // 如果是Cron任务，重新调度下次执行
      if (reminder.timing.type === 'cron') {
        await this.scheduleCronJob(reminder);
      } else if (reminder.timing.type === 'daily') {
        await this.scheduleDaily(reminder);
      }
      // interval类型会自动重复，不需要重新调度

    } catch (error) {
      console.error('Error handling alarm:', error);
    }
  }

  static async showNotification(reminder) {
    try {
      let notification;
      
      // 使用模板系统构建通知
      notification = await NotificationTemplateManager.buildNotification(
        reminder.templateId,
        reminder.placeholderValues || {}
      );

      const notificationId = `${reminder.id}_${Date.now()}`;
      await chrome.notifications.create(notificationId, notification);

      console.log(`Notification created successfully: ${notificationId}`);

    } catch (error) {
      console.error('Error creating notification:', error);
      // 创建简单的备用通知
      const fallbackNotification = {
        type: 'basic',
        title: 'HealthVibe 提醒',
        message: '提醒时间到了！'
      };
      await chrome.notifications.create(`fallback_${Date.now()}`, fallbackNotification);
    }
  }
}

// 消息处理器
class MessageHandler {
  static async handleMessage(message, sender, sendResponse) {
    try {
      switch (message.type) {
        case 'SCHEDULE_REMINDER':
          await TimerManager.scheduleReminder(message.reminder);
          sendResponse({ success: true });
          break;

        case 'CLEAR_REMINDER':
          await TimerManager.clearReminder(message.reminderId);
          sendResponse({ success: true });
          break;

        case 'TEST_NOTIFICATION':
          const testNotification = {
            type: 'basic',
            title: '[测试] HealthVibe',
            message: '这是一个测试通知，插件运行正常！'
          };
          await chrome.notifications.create(`test_${Date.now()}`, testNotification);
          sendResponse({ success: true });
          break;

        case 'GET_NOTIFICATION_HISTORY':
          const history = await chrome.storage.local.get(['notificationHistory']);
          sendResponse({ history: history.notificationHistory || [] });
          break;

        default:
          console.warn('Unknown message type:', message.type);
          sendResponse({ success: false, error: 'Unknown message type' });
      }
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({ success: false, error: error.message });
    }
  }
}

// 初始化
async function initializeServiceWorker() {
  try {
    console.log('Initializing HealthVibe Service Worker...');
    
    // 恢复所有启用的提醒
    if (typeof ReminderManager !== 'undefined') {
      const enabledReminders = await ReminderManager.getEnabledReminders();
      console.log(`Restoring ${enabledReminders.length} enabled reminders`);

      for (const reminder of enabledReminders) {
        await TimerManager.scheduleReminder(reminder);
      }
    }
    
    console.log('Service Worker initialized successfully');
  } catch (error) {
    console.error('Error initializing service worker:', error);
  }
}

// 事件监听器
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('Extension installed/updated:', details.reason);
  await initializeServiceWorker();
});

chrome.runtime.onStartup.addListener(async () => {
  console.log('Browser startup');
  await initializeServiceWorker();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  await TimerManager.handleAlarm(alarm);
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  MessageHandler.handleMessage(message, sender, sendResponse);
  return true; // 保持消息通道开放
});

chrome.notifications.onClicked.addListener(async (notificationId) => {
  console.log(`Notification clicked: ${notificationId}`);
  await chrome.notifications.clear(notificationId);
});

chrome.notifications.onButtonClicked.addListener(async (notificationId, buttonIndex) => {
  console.log(`Notification button ${buttonIndex} clicked: ${notificationId}`);
  
  // 处理按钮点击
  if (buttonIndex === 1) {
    // 第二个按钮是"稍后提醒"，10分钟后再次提醒
    const snoozeAlarmId = `snooze_${Date.now()}`;
    await chrome.alarms.create(snoozeAlarmId, {
      delayInMinutes: 10
    });
    console.log('Snoozed for 10 minutes');
  }
  
  await chrome.notifications.clear(notificationId);
});

chrome.notifications.onClosed.addListener((notificationId, byUser) => {
  console.log(`Notification closed: ${notificationId}, by user: ${byUser}`);
}); 