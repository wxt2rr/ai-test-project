/**
 * Popup 页面主要逻辑
 */
class PopupManager {
  constructor() {
    this.currentFilter = { status: 'all', type: 'all-types' };
    this.currentSearch = '';
    this.reminders = [];
    
    this.init();
  }

  async init() {
    // 显示加载动画
    this.showLoading();
    
    try {
      // 等待工具类加载
      await this.waitForUtilities();
      
      // 初始化国际化
      if (typeof I18n !== 'undefined') {
        I18n.initializePage();
      }
      
      // 绑定事件监听器
      this.bindEventListeners();
      
      // 加载数据
      await this.loadData();
      
      // 隐藏加载动画，显示主界面
      this.hideLoading();
      
    } catch (error) {
      console.error('Failed to initialize popup:', error);
      this.hideLoading();
    }
  }

  async waitForUtilities() {
    // 等待工具类加载完成
    const maxWaitTime = 3000; // 最多等待3秒
    const checkInterval = 100; // 每100ms检查一次
    let waitTime = 0;

    while (waitTime < maxWaitTime) {
      if (typeof ReminderManager !== 'undefined' && 
          typeof NotificationTemplateManager !== 'undefined') {
        console.log('Utilities loaded successfully');
        return;
      }
      
      await new Promise(resolve => setTimeout(resolve, checkInterval));
      waitTime += checkInterval;
    }
    
    console.warn('Some utilities may not be available');
  }

  showLoading() {
    document.getElementById('loading').classList.remove('fade-out');
    document.getElementById('app').classList.remove('loaded');
  }

  hideLoading() {
    document.getElementById('loading').classList.add('fade-out');
    document.getElementById('app').classList.add('loaded');
    
    // 500ms 后完全移除加载元素
    setTimeout(() => {
      document.getElementById('loading').style.display = 'none';
    }, 500);
  }

  bindEventListeners() {
    // 新建提醒按钮
    document.getElementById('newReminderBtn').addEventListener('click', () => {
      this.openReminderEditor();
    });

    // 模板管理按钮
    document.getElementById('templateManagementBtn').addEventListener('click', () => {
      this.openTemplateManager();
    });

    // 设置按钮
    document.getElementById('settingsBtn').addEventListener('click', () => {
      this.openSettings();
    });

    // 搜索按钮
    document.getElementById('searchBtn').addEventListener('click', () => {
      this.toggleSearch();
    });

    // 过滤按钮
    document.getElementById('filterBtn').addEventListener('click', () => {
      this.toggleFilter();
    });

    // 搜索输入
    document.getElementById('searchInput').addEventListener('input', (e) => {
      this.handleSearch(e.target.value);
    });

    // 清除搜索
    document.getElementById('clearSearchBtn').addEventListener('click', () => {
      this.clearSearch();
    });

    // 过滤按钮组
    document.querySelectorAll('.filter-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        this.handleFilter(e.target);
      });
    });

    // 测试通知按钮
    document.getElementById('testNotificationBtn').addEventListener('click', () => {
      this.testNotification();
    });

    // 导出按钮
    document.getElementById('exportBtn').addEventListener('click', () => {
      this.exportData();
    });

    // 监听来自iframe的消息
    window.addEventListener('message', (e) => {
      if (e.data.type === 'closeEditor') {
        const modal = document.querySelector('.reminder-editor-modal');
        if (modal) {
          this.closeReminderEditor(modal);
        }
      }
    });
  }

  async loadData() {
    try {
      // 加载提醒数据
      if (typeof ReminderManager !== 'undefined') {
        this.reminders = Object.values(await ReminderManager.getAllReminders());
      } else {
        // 回退到直接存储读取
        const result = await chrome.storage.local.get(['reminders']);
        this.reminders = Object.values(result.reminders || {});
      }
      
      // 更新统计信息
      await this.updateStats();
      
      // 渲染提醒列表
      this.renderReminders();
      
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  }

  async updateStats() {
    try {
      let stats;
      
      if (typeof ReminderManager !== 'undefined') {
        stats = await ReminderManager.getReminderStats();
      } else {
        // 简单统计
        stats = {
          total: this.reminders.length,
          enabled: this.reminders.filter(r => r.enabled).length,
          disabled: this.reminders.filter(r => !r.enabled).length
        };
      }
      
      document.getElementById('totalReminders').textContent = stats.total;
      document.getElementById('enabledReminders').textContent = stats.enabled;
      
      // 计算下次提醒时间
      const nextTime = await this.getNextReminderTime();
      document.getElementById('nextReminder').textContent = nextTime;
    } catch (error) {
      console.error('Error updating stats:', error);
    }
  }

  async getNextReminderTime() {
    const enabledReminders = this.reminders.filter(r => r.enabled);
    
    if (enabledReminders.length === 0) {
      return '--';
    }

    // 尝试计算最近的提醒时间
    try {
      if (typeof CronValidator !== 'undefined') {
        let nextTime = null;
        
        for (const reminder of enabledReminders) {
          if (reminder.timing.type === 'cron') {
            const executions = CronValidator.getNextExecutions(reminder.timing.value, 1);
            if (executions.length > 0) {
              const time = executions[0];
              if (!nextTime || time < nextTime) {
                nextTime = time;
              }
            }
          }
        }
        
        if (nextTime) {
          const diffMs = nextTime.getTime() - Date.now();
          const diffMinutes = Math.floor(diffMs / 60000);
          if (diffMinutes < 60) {
            return `${diffMinutes}分钟内`;
          } else if (diffMinutes < 1440) {
            return `${Math.floor(diffMinutes / 60)}小时内`;
          }
        }
      }
    } catch (error) {
      console.error('Error calculating next time:', error);
    }
    
    return '1小时内';
  }

  renderReminders() {
    const container = document.getElementById('remindersList');
    const emptyState = document.getElementById('emptyState');
    const loadingState = document.getElementById('loadingState');
    
    // 过滤提醒
    const filteredReminders = this.filterReminders();
    
    if (filteredReminders.length === 0) {
      container.innerHTML = '';
      container.appendChild(emptyState);
      emptyState.classList.remove('hidden');
      if (loadingState) loadingState.classList.add('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    if (loadingState) loadingState.classList.add('hidden');
    
    container.innerHTML = '';
    
    filteredReminders.forEach(reminder => {
      const card = this.createReminderCard(reminder);
      container.appendChild(card);
    });
  }

  filterReminders() {
    let filtered = [...this.reminders];
    
    // 按状态过滤
    if (this.currentFilter.status === 'enabled') {
      filtered = filtered.filter(r => r.enabled);
    } else if (this.currentFilter.status === 'disabled') {
      filtered = filtered.filter(r => !r.enabled);
    }
    
    // 按类型过滤
    if (this.currentFilter.type !== 'all-types') {
      filtered = filtered.filter(r => r.timing?.type === this.currentFilter.type);
    }
    
    // 按搜索词过滤
    if (this.currentSearch) {
      const query = this.currentSearch.toLowerCase();
      filtered = filtered.filter(reminder => {
        const content = Object.values(reminder.placeholderValues || {}).join(' ').toLowerCase();
        return content.includes(query) || 
               (reminder.templateId && reminder.templateId.toLowerCase().includes(query));
      });
    }
    
    return filtered;
  }

  createReminderCard(reminder) {
    const template = document.getElementById('reminderCardTemplate');
    const card = template.content.cloneNode(true);
    
    // 设置提醒ID
    card.querySelector('.reminder-card').setAttribute('data-reminder-id', reminder.id);
    
    // 状态指示器
    const statusIndicator = card.querySelector('.status-indicator');
    const statusText = card.querySelector('.status-text');
    
    if (reminder.enabled) {
      statusIndicator.classList.add('enabled');
      statusText.textContent = '已启用';
    } else {
      statusText.textContent = '已禁用';
    }
    
    // 提醒内容
    const title = reminder.placeholderValues?.title || 
                  reminder.placeholderValues?.content || 
                  reminder.placeholderValues?.message || '未命名提醒';
    const description = reminder.placeholderValues?.content || 
                       reminder.placeholderValues?.message || '';
    
    card.querySelector('.reminder-title').textContent = title;
    card.querySelector('.reminder-description').textContent = description;
    
    // 定时信息
    card.querySelector('.timing-type').textContent = reminder.timing?.type || 'unknown';
    card.querySelector('.timing-value').textContent = reminder.timing?.value || '';
    
    // 模板信息
    card.querySelector('.template-name').textContent = reminder.templateId || '';
    
    // 时间信息
    const nextTime = this.calculateNextTime(reminder);
    card.querySelector('.next-time').textContent = nextTime;
    
    const updatedTime = new Date(reminder.updatedAt).toLocaleString();
    card.querySelector('.updated-time').textContent = updatedTime;
    
    // 绑定按钮事件
    this.bindCardEvents(card, reminder);
    
    return card;
  }

  calculateNextTime(reminder) {
    if (!reminder.enabled) return '--';
    
    try {
      if (reminder.timing?.type === 'cron' && typeof CronValidator !== 'undefined') {
        const executions = CronValidator.getNextExecutions(reminder.timing.value, 1);
        if (executions.length > 0) {
          return CronValidator.formatExecutionTimes(executions)[0];
        }
      }
    } catch (error) {
      console.error('Error calculating next time:', error);
    }
    
    return '计算中...';
  }

  bindCardEvents(card, reminder) {
    // 切换按钮
    card.querySelector('.toggle-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleReminder(reminder.id);
    });
    
    // 编辑按钮
    card.querySelector('.edit-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      this.editReminder(reminder.id);
    });
    
    // 删除按钮
    card.querySelector('.delete-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      this.deleteReminder(reminder.id);
    });
    
    // 卡片点击
    card.querySelector('.reminder-card').addEventListener('click', () => {
      this.showReminderDetails(reminder.id);
    });
  }

  async toggleReminder(id) {
    try {
      if (typeof ReminderManager !== 'undefined') {
        const reminder = this.reminders.find(r => r.id === id);
        await ReminderManager.toggleReminder(id, !reminder.enabled);
      } else {
        // 回退实现
        const result = await chrome.storage.local.get(['reminders']);
        const reminders = result.reminders || {};
        
        if (reminders[id]) {
          reminders[id].enabled = !reminders[id].enabled;
          reminders[id].updatedAt = new Date().toISOString();
          
          await chrome.storage.local.set({ reminders });
          
          if (reminders[id].enabled) {
            await chrome.runtime.sendMessage({
              type: 'SCHEDULE_REMINDER',
              reminder: reminders[id]
            });
          } else {
            await chrome.runtime.sendMessage({
              type: 'CLEAR_REMINDER',
              reminderId: id
            });
          }
        }
      }
      
      await this.loadData();
    } catch (error) {
      console.error('Failed to toggle reminder:', error);
    }
  }

  editReminder(id) {
    // 打开编辑页面
    this.openReminderEditor(id);
  }

  async deleteReminder(id) {
    if (confirm('确定要删除这个提醒吗？')) {
      try {
        if (typeof ReminderManager !== 'undefined') {
          await ReminderManager.deleteReminder(id);
        } else {
          // 回退实现
          const result = await chrome.storage.local.get(['reminders']);
          const reminders = result.reminders || {};
          
          if (reminders[id]) {
            delete reminders[id];
            await chrome.storage.local.set({ reminders });
            
            await chrome.runtime.sendMessage({
              type: 'CLEAR_REMINDER',
              reminderId: id
            });
          }
        }
        
        await this.loadData();
      } catch (error) {
        console.error('Failed to delete reminder:', error);
      }
    }
  }

  showReminderDetails(id) {
    const reminder = this.reminders.find(r => r.id === id);
    if (reminder) {
      // 创建详情弹窗
      this.showDetailsModal(reminder);
    }
  }

  showDetailsModal(reminder) {
    // 简单的详情显示
    const details = [
      `ID: ${reminder.id}`,
      `模板: ${reminder.templateId}`,
      `类型: ${reminder.timing?.type}`,
      `规则: ${reminder.timing?.value}`,
      `状态: ${reminder.enabled ? '启用' : '禁用'}`,
      `创建: ${new Date(reminder.createdAt).toLocaleString()}`,
      `更新: ${new Date(reminder.updatedAt).toLocaleString()}`
    ];
    
    alert(details.join('\n'));
  }

  toggleSearch() {
    const searchBox = document.getElementById('searchBox');
    searchBox.classList.toggle('hidden');
    
    if (!searchBox.classList.contains('hidden')) {
      document.getElementById('searchInput').focus();
    }
  }

  toggleFilter() {
    const filterOptions = document.getElementById('filterOptions');
    filterOptions.classList.toggle('hidden');
  }

  handleSearch(query) {
    this.currentSearch = query;
    this.renderReminders();
  }

  clearSearch() {
    document.getElementById('searchInput').value = '';
    this.currentSearch = '';
    this.renderReminders();
  }

  handleFilter(button) {
    const filterType = button.closest('.filter-group');
    const isStatusFilter = filterType.querySelector('.filter-label').textContent === '状态';
    const filterValue = button.getAttribute('data-filter');
    
    // 更新按钮状态
    filterType.querySelectorAll('.filter-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    button.classList.add('active');
    
    // 更新过滤器
    if (isStatusFilter) {
      this.currentFilter.status = filterValue;
    } else {
      this.currentFilter.type = filterValue;
    }
    
    this.renderReminders();
  }

  openReminderEditor(editId = null) {
    // 创建提醒编辑器弹窗
    this.createReminderEditorModal(editId);
  }

  createReminderEditorModal(editId) {
    // 检查是否已有弹窗打开
    const existingModal = document.querySelector('.reminder-editor-modal');
    if (existingModal) {
      existingModal.remove();
    }

    // 确保样式只添加一次
    if (!document.querySelector('#reminder-editor-styles')) {
      const style = document.createElement('style');
      style.id = 'reminder-editor-styles';
      style.textContent = `
        .reminder-editor-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          opacity: 0;
          transition: opacity var(--transition-normal);
        }
        
        .reminder-editor-modal.show {
          opacity: 1;
        }
        
        .editor-container {
          position: relative;
          width: 90vw;
          max-width: 600px;
          height: 80vh; /* 更贴合视口，避免底部被系统UI遮挡 */
          max-height: 760px;
          background: var(--color-surface);
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: var(--shadow-xl);
        }
        
        .editor-container iframe {
          width: 100%;
          height: 100%;
          border: none;
        }
        
        .close-editor-btn {
          position: absolute;
          top: var(--spacing-sm);
          right: var(--spacing-sm);
          width: 32px;
          height: 32px;
          border: none;
          background: rgba(0, 0, 0, 0.1);
          color: var(--color-text-primary);
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          line-height: 1;
          z-index: 10;
          transition: background-color var(--transition-fast);
        }
        
        .close-editor-btn:hover {
          background: rgba(0, 0, 0, 0.2);
        }
      `;
      document.head.appendChild(style);
    }

    // 创建编辑器iframe弹窗
    const modal = document.createElement('div');
    modal.className = 'reminder-editor-modal';
    modal.innerHTML = `
      <div class="editor-container">
        <iframe src="reminder-editor.html" frameborder="0"></iframe>
        <button class="close-editor-btn">×</button>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // 绑定关闭事件
    const closeBtn = modal.querySelector('.close-editor-btn');
    closeBtn.addEventListener('click', () => {
      this.closeReminderEditor(modal);
    });
    
    // 点击遮罩关闭
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeReminderEditor(modal);
      }
    });
    
    // iframe加载完成后传递编辑ID
    const iframe = modal.querySelector('iframe');
    iframe.addEventListener('load', () => {
      if (editId && iframe.contentWindow.reminderEditor) {
        iframe.contentWindow.reminderEditor.open(editId);
      } else if (iframe.contentWindow.reminderEditor) {
        iframe.contentWindow.reminderEditor.open();
      }
    });
    
    // 监听来自iframe的消息
    const messageHandler = (event) => {
      if (event.source === iframe.contentWindow) {
        if (event.data.type === 'closeEditor') {
          this.closeReminderEditor(modal);
          window.removeEventListener('message', messageHandler);
        } else if (event.data.type === 'refreshData') {
          this.loadData();
        }
      }
    };
    window.addEventListener('message', messageHandler);
    
    // 显示弹窗
    setTimeout(() => {
      modal.classList.add('show');
    }, 10);
  }

  closeReminderEditor(modal) {
    modal.classList.remove('show');
    setTimeout(() => {
      if (modal.parentNode) {
        document.body.removeChild(modal);
      }
      // 刷新数据
      this.loadData();
    }, 300);
  }

  async createTestReminder() {
    try {
      const reminder = {
        id: `reminder_${Date.now()}`,
        templateId: 'simple_template',
        placeholderValues: {
          title: '测试提醒',
          content: '这是一个测试提醒，每5分钟触发一次'
        },
        timing: {
          type: 'interval',
          value: '5' // 5分钟
        },
        enabled: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (typeof ReminderManager !== 'undefined') {
        await ReminderManager.saveReminder(reminder);
      } else {
        // 回退实现
        const result = await chrome.storage.local.get(['reminders']);
        const reminders = result.reminders || {};
        reminders[reminder.id] = reminder;
        await chrome.storage.local.set({ reminders });

        await chrome.runtime.sendMessage({
          type: 'SCHEDULE_REMINDER',
          reminder: reminder
        });
      }

      await this.loadData();
      console.log('Test reminder created:', reminder);
      
    } catch (error) {
      console.error('Failed to create test reminder:', error);
      alert('创建测试提醒失败');
    }
  }

  openTemplateManager() {
    // 检查是否已有弹窗打开
    const existingModal = document.querySelector('.template-manager-modal');
    if (existingModal) {
      existingModal.remove();
    }

    // 确保样式只添加一次
    if (!document.querySelector('#template-manager-styles')) {
      const style = document.createElement('style');
      style.id = 'template-manager-styles';
      style.textContent = `
        .template-manager-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          opacity: 0;
          transition: opacity var(--transition-normal);
        }
        
        .template-manager-modal.show {
          opacity: 1;
        }
        
        .manager-container {
          position: relative;
          width: 95vw;
          max-width: 900px;
          height: 85vh;
          background: var(--color-surface);
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: var(--shadow-xl);
        }
        
        .manager-container iframe {
          width: 100%;
          height: 100%;
          border: none;
        }
        
        .close-manager-btn {
          position: absolute;
          top: var(--spacing-sm);
          right: var(--spacing-sm);
          width: 32px;
          height: 32px;
          border: none;
          background: rgba(0, 0, 0, 0.1);
          color: var(--color-text-primary);
          border-radius: 50%;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          line-height: 1;
          z-index: 10;
          transition: background-color var(--transition-fast);
        }
        
        .close-manager-btn:hover {
          background: rgba(0, 0, 0, 0.2);
        }
      `;
      document.head.appendChild(style);
    }

    // 创建模板管理器iframe弹窗
    const modal = document.createElement('div');
    modal.className = 'template-manager-modal';
    modal.innerHTML = `
      <div class="manager-container">
        <iframe src="template-manager.html" frameborder="0"></iframe>
        <button class="close-manager-btn">×</button>
      </div>
    `;
    
    document.body.appendChild(modal);
    
    // 绑定关闭事件
    const closeBtn = modal.querySelector('.close-manager-btn');
    closeBtn.addEventListener('click', () => {
      this.closeTemplateManager(modal);
    });
    
    // 点击遮罩关闭
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        this.closeTemplateManager(modal);
      }
    });
    
    // 显示弹窗
    setTimeout(() => {
      modal.classList.add('show');
    }, 10);
  }

  closeTemplateManager(modal) {
    modal.classList.remove('show');
    setTimeout(() => {
      if (modal.parentNode) {
        document.body.removeChild(modal);
      }
      // 刷新数据
      this.loadData();
    }, 300);
  }

  openSettings() {
    // 打开设置页面
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      alert('设置功能开发中...');
    }
  }

  async testNotification() {
    try {
      if (typeof ReminderManager !== 'undefined') {
        // 使用完整的模板系统
        const testValues = {
          title: 'HealthVibe 测试',
          content: '这是一个测试通知，用于验证插件功能正常工作。',
          action1: '确定',
          action2: '关闭'
        };
        
        await ReminderManager.testNotification('simple_template', testValues);
      } else {
        // 回退到简单通知
        await chrome.runtime.sendMessage({
          type: 'TEST_NOTIFICATION'
        });
      }
      
      this.showToast('测试通知已发送！');
      
    } catch (error) {
      console.error('Failed to send test notification:', error);
      this.showToast('发送测试通知失败');
    }
  }

  async exportData() {
    try {
      let data;
      
      if (typeof ReminderManager !== 'undefined') {
        data = await ReminderManager.exportReminders();
      } else {
        // 回退实现
        const result = await chrome.storage.local.get(['reminders']);
        data = JSON.stringify({
          reminders: result.reminders || {},
          exportDate: new Date().toISOString(),
          version: "1.0.0"
        }, null, 2);
      }
      
      // 创建下载链接
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `healthvibe-reminders-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      this.showToast('数据导出成功！');
      
    } catch (error) {
      console.error('Failed to export data:', error);
      this.showToast('数据导出失败');
    }
  }

  showToast(message) {
    console.log(`Toast: ${message}`);
    // 可以在这里实现更好的提示UI
  }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  window.popupManager = new PopupManager();
}); 