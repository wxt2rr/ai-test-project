/**
 * 模板管理器
 */
class TemplateManager {
  constructor() {
    this.templates = {};
    this.isEditing = false;
    this.currentEditId = null;
    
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
      
      // 渲染模板列表
      this.renderTemplates();
      
      console.log('Template Manager initialized');
    } catch (error) {
      console.error('Failed to initialize template manager:', error);
    }
  }

  async waitForUtilities() {
    const maxWaitTime = 3000;
    const checkInterval = 100;
    let waitTime = 0;

    while (waitTime < maxWaitTime) {
      if (typeof NotificationTemplateManager !== 'undefined') {
        return;
      }
      
      await new Promise(resolve => setTimeout(resolve, checkInterval));
      waitTime += checkInterval;
    }
    
    console.warn('NotificationTemplateManager may not be available');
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
            description: '简单的通知模板',
            type: 'preset',
            isBuiltIn: true,
            notificationTemplate: {
              type: 'basic',
              title: '{{title}}',
              message: '{{content}}'
            }
          }
        };
      }
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
  }

  bindEventListeners() {
    // 新建模板按钮
    document.getElementById('newTemplateBtn').addEventListener('click', () => {
      this.showEditor();
    });

    // 导入模板按钮
    document.getElementById('importBtn').addEventListener('click', () => {
      this.importTemplate();
    });

    // 编辑器按钮
    document.getElementById('cancelEditBtn').addEventListener('click', () => {
      this.hideEditor();
    });

    document.getElementById('saveTemplateBtn').addEventListener('click', () => {
      this.saveTemplate();
    });

    document.getElementById('previewBtn').addEventListener('click', () => {
      this.previewTemplate();
    });

    // 文件输入
    document.getElementById('fileInput').addEventListener('change', (e) => {
      this.handleFileImport(e);
    });

    // 通知类型变化
    document.getElementById('notificationType').addEventListener('change', (e) => {
      this.updateAdvancedConfigPlaceholder(e.target.value);
    });
  }

  renderTemplates() {
    const builtInContainer = document.getElementById('builtInTemplates');
    const customContainer = document.getElementById('customTemplates');
    const customEmptyState = document.getElementById('customEmptyState');

    // 分离预设和自定义模板
    const builtInTemplates = Object.values(this.templates).filter(t => t.isBuiltIn);
    const customTemplates = Object.values(this.templates).filter(t => !t.isBuiltIn);

    // 更新计数
    document.getElementById('builtInCount').textContent = builtInTemplates.length;
    document.getElementById('customCount').textContent = customTemplates.length;

    // 渲染预设模板
    builtInContainer.innerHTML = '';
    builtInTemplates.forEach(template => {
      const card = this.createTemplateCard(template);
      builtInContainer.appendChild(card);
    });

    // 渲染自定义模板
    customContainer.innerHTML = '';
    if (customTemplates.length === 0) {
      customEmptyState.classList.remove('hidden');
    } else {
      customEmptyState.classList.add('hidden');
      customTemplates.forEach(template => {
        const card = this.createTemplateCard(template);
        customContainer.appendChild(card);
      });
    }
  }

  createTemplateCard(template) {
    const card = document.createElement('div');
    card.className = `template-card ${template.isBuiltIn ? 'built-in' : 'custom'}`;
    
    // 获取占位符信息
    let placeholders = [];
    try {
      if (typeof PlaceholderParser !== 'undefined') {
        placeholders = PlaceholderParser.extractPlaceholders(template.notificationTemplate);
      }
    } catch (error) {
      console.error('Error extracting placeholders:', error);
    }

    card.innerHTML = `
      <div class="template-header">
        <div class="template-info">
          <h4 class="template-name">${template.name}</h4>
          <span class="template-type">${template.isBuiltIn ? '预设' : '自定义'}</span>
        </div>
        <div class="template-actions">
          ${!template.isBuiltIn ? `
            <button class="icon-btn edit-btn" title="编辑">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3l-9.5 9.5-4 1 1-4 9.5-9.5z"></path>
              </svg>
            </button>
            <button class="icon-btn delete-btn" title="删除">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3,6 5,6 21,6"></polyline>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              </svg>
            </button>
          ` : `
            <button class="icon-btn copy-btn" title="复制">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          `}
          <button class="icon-btn export-btn" title="导出">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7,10 12,15 17,10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
          </button>
        </div>
      </div>
      <div class="template-description">${template.description || '暂无描述'}</div>
      <div class="template-preview">${this.generatePreviewText(template)}</div>
      <div class="template-stats">
        <span>占位符: ${placeholders.length}</span>
        <span>类型: ${template.notificationTemplate?.type || 'basic'}</span>
      </div>
    `;

    // 绑定事件
    this.bindCardEvents(card, template);

    return card;
  }

  generatePreviewText(template) {
    const config = template.notificationTemplate || {};
    return `标题: ${config.title || 'N/A'}
内容: ${config.message || 'N/A'}`;
  }

  bindCardEvents(card, template) {
    // 编辑按钮
    const editBtn = card.querySelector('.edit-btn');
    if (editBtn) {
      editBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.editTemplate(template.id);
      });
    }

    // 删除按钮
    const deleteBtn = card.querySelector('.delete-btn');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteTemplate(template.id);
      });
    }

    // 复制按钮
    const copyBtn = card.querySelector('.copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.copyTemplate(template.id);
      });
    }

    // 导出按钮
    const exportBtn = card.querySelector('.export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.exportTemplate(template.id);
      });
    }

    // 卡片点击 - 显示详情
    card.addEventListener('click', () => {
      this.showTemplateDetails(template);
    });
  }

  showEditor(templateId = null) {
    this.isEditing = !!templateId;
    this.currentEditId = templateId;

    const editor = document.getElementById('templateEditor');
    const title = document.getElementById('editorTitle');

    title.textContent = this.isEditing ? '编辑模板' : '新建模板';

    if (this.isEditing) {
      this.loadTemplateForEdit(templateId);
    } else {
      this.resetEditor();
    }

    editor.classList.remove('hidden');
    editor.scrollIntoView({ behavior: 'smooth' });
  }

  hideEditor() {
    document.getElementById('templateEditor').classList.add('hidden');
    this.isEditing = false;
    this.currentEditId = null;
  }

  loadTemplateForEdit(templateId) {
    const template = this.templates[templateId];
    if (!template) return;

    document.getElementById('templateName').value = template.name;
    document.getElementById('templateDescription').value = template.description || '';
    document.getElementById('notificationType').value = template.notificationTemplate?.type || 'basic';
    document.getElementById('notificationTitle').value = template.notificationTemplate?.title || '';
    document.getElementById('notificationMessage').value = template.notificationTemplate?.message || '';
    document.getElementById('contextMessage').value = template.notificationTemplate?.contextMessage || '';
    document.getElementById('priority').value = template.notificationTemplate?.priority || '0';
    document.getElementById('requireInteraction').value = template.notificationTemplate?.requireInteraction || 'false';

    // 高级配置
    const advancedConfig = { ...template.notificationTemplate };
    delete advancedConfig.type;
    delete advancedConfig.title;
    delete advancedConfig.message;
    delete advancedConfig.contextMessage;
    delete advancedConfig.priority;
    delete advancedConfig.requireInteraction;

    document.getElementById('advancedConfig').value = JSON.stringify(advancedConfig, null, 2);
  }

  resetEditor() {
    document.getElementById('templateName').value = '';
    document.getElementById('templateDescription').value = '';
    document.getElementById('notificationType').value = 'basic';
    document.getElementById('notificationTitle').value = '';
    document.getElementById('notificationMessage').value = '';
    document.getElementById('contextMessage').value = '';
    document.getElementById('priority').value = '0';
    document.getElementById('requireInteraction').value = 'false';
    document.getElementById('advancedConfig').value = '';
    
    this.updateAdvancedConfigPlaceholder('basic');
  }

  updateAdvancedConfigPlaceholder(type) {
    const advancedConfig = document.getElementById('advancedConfig');
    
    const placeholders = {
      'basic': '{"buttons": [{"title": "{{action1}}"}, {"title": "{{action2}}"}]}',
      'image': '{"iconUrl": "{{icon}}", "imageUrl": "{{image}}"}',
      'list': '{"items": [{"title": "{{item1}}", "message": "{{desc1}}"}]}',
      'progress': '{"progress": 50}'
    };

    advancedConfig.placeholder = placeholders[type] || placeholders['basic'];
  }

  async saveTemplate() {
    try {
      const template = this.collectFormData();
      
      if (!this.validateTemplate(template)) {
        return;
      }

      if (typeof NotificationTemplateManager !== 'undefined') {
        if (this.isEditing) {
          template.id = this.currentEditId;
          await NotificationTemplateManager.saveCustomTemplate(template);
        } else {
          await NotificationTemplateManager.saveCustomTemplate(template);
        }
      } else {
        // 回退实现
        template.id = this.isEditing ? this.currentEditId : `custom_${Date.now()}`;
        template.isBuiltIn = false;
        this.templates[template.id] = template;
        
        // 保存到存储
        const customTemplates = Object.values(this.templates).filter(t => !t.isBuiltIn);
        await chrome.storage.local.set({ customTemplates });
      }

      await this.loadTemplates();
      this.renderTemplates();
      this.hideEditor();

      this.showSuccess('模板保存成功！');

    } catch (error) {
      console.error('Failed to save template:', error);
      alert('保存模板失败: ' + error.message);
    }
  }

  collectFormData() {
    const name = document.getElementById('templateName').value.trim();
    const description = document.getElementById('templateDescription').value.trim();
    const type = document.getElementById('notificationType').value;
    const title = document.getElementById('notificationTitle').value.trim();
    const message = document.getElementById('notificationMessage').value.trim();
    const contextMessage = document.getElementById('contextMessage').value.trim();
    const priority = parseInt(document.getElementById('priority').value);
    const requireInteraction = document.getElementById('requireInteraction').value === 'true';
    const advancedConfigText = document.getElementById('advancedConfig').value.trim();

    let advancedConfig = {};
    if (advancedConfigText) {
      try {
        advancedConfig = JSON.parse(advancedConfigText);
      } catch (error) {
        throw new Error('高级配置JSON格式错误');
      }
    }

    const notificationTemplate = {
      type,
      title,
      message,
      priority,
      requireInteraction,
      ...advancedConfig
    };

    if (contextMessage) {
      notificationTemplate.contextMessage = contextMessage;
    }

    return {
      name,
      description,
      type: 'custom',
      isBuiltIn: false,
      notificationTemplate,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
  }

  validateTemplate(template) {
    if (!template.name) {
      alert('请输入模板名称');
      return false;
    }

    if (!template.notificationTemplate.title && !template.notificationTemplate.message) {
      alert('请至少填写标题或内容模板');
      return false;
    }

    // 检查是否与现有模板重名
    const existingTemplate = Object.values(this.templates).find(t => 
      t.name === template.name && (!this.isEditing || t.id !== this.currentEditId)
    );

    if (existingTemplate) {
      alert('模板名称已存在，请使用其他名称');
      return false;
    }

    return true;
  }

  async editTemplate(templateId) {
    this.showEditor(templateId);
  }

  async deleteTemplate(templateId) {
    if (!confirm('确定要删除这个模板吗？此操作不可撤销。')) {
      return;
    }

    try {
      if (typeof NotificationTemplateManager !== 'undefined') {
        await NotificationTemplateManager.deleteTemplate(templateId);
      } else {
        // 回退实现
        delete this.templates[templateId];
        const customTemplates = Object.values(this.templates).filter(t => !t.isBuiltIn);
        await chrome.storage.local.set({ customTemplates });
      }

      await this.loadTemplates();
      this.renderTemplates();

      this.showSuccess('模板删除成功！');

    } catch (error) {
      console.error('Failed to delete template:', error);
      alert('删除模板失败: ' + error.message);
    }
  }

  async copyTemplate(templateId) {
    try {
      const template = this.templates[templateId];
      if (!template) return;

      const newName = prompt('请输入新模板名称:', `${template.name} 副本`);
      if (!newName) return;

      if (typeof NotificationTemplateManager !== 'undefined') {
        await NotificationTemplateManager.copyTemplate(templateId, newName);
      } else {
        // 回退实现
        const newTemplate = {
          ...template,
          id: `custom_${Date.now()}`,
          name: newName,
          isBuiltIn: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        this.templates[newTemplate.id] = newTemplate;
        const customTemplates = Object.values(this.templates).filter(t => !t.isBuiltIn);
        await chrome.storage.local.set({ customTemplates });
      }

      await this.loadTemplates();
      this.renderTemplates();

      this.showSuccess('模板复制成功！');

    } catch (error) {
      console.error('Failed to copy template:', error);
      alert('复制模板失败: ' + error.message);
    }
  }

  async exportTemplate(templateId) {
    try {
      let data;
      
      if (typeof NotificationTemplateManager !== 'undefined') {
        data = await NotificationTemplateManager.exportTemplate(templateId);
      } else {
        // 回退实现
        const template = this.templates[templateId];
        data = JSON.stringify(template, null, 2);
      }

      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `template-${templateId}-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      this.showSuccess('模板导出成功！');

    } catch (error) {
      console.error('Failed to export template:', error);
      alert('导出模板失败: ' + error.message);
    }
  }

  importTemplate() {
    document.getElementById('fileInput').click();
  }

  async handleFileImport(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const text = await file.text();
      const templateData = JSON.parse(text);

      if (typeof NotificationTemplateManager !== 'undefined') {
        await NotificationTemplateManager.importTemplate(text);
      } else {
        // 回退实现
        templateData.id = `imported_${Date.now()}`;
        templateData.isBuiltIn = false;
        templateData.updatedAt = new Date().toISOString();
        
        this.templates[templateData.id] = templateData;
        const customTemplates = Object.values(this.templates).filter(t => !t.isBuiltIn);
        await chrome.storage.local.set({ customTemplates });
      }

      await this.loadTemplates();
      this.renderTemplates();

      this.showSuccess('模板导入成功！');

    } catch (error) {
      console.error('Failed to import template:', error);
      alert('导入模板失败: ' + error.message);
    }

    // 清空文件输入
    event.target.value = '';
  }

  async previewTemplate() {
    try {
      const template = this.collectFormData();
      
      if (!this.validateTemplate(template)) {
        return;
      }

      // 创建测试数据
      const testValues = {
        title: '测试标题',
        content: '这是一个测试通知内容',
        app_name: 'HealthVibe',
        time: new Date().toLocaleTimeString(),
        action1: '确定',
        action2: '取消'
      };

      if (typeof ReminderManager !== 'undefined') {
        // 构建临时模板进行预览
        const tempTemplate = {
          id: 'temp_preview',
          ...template
        };
        
        // 这里应该调用通知预览功能
        alert('预览功能开发中...\n\n' + 
              `标题: ${template.notificationTemplate.title}\n` +
              `内容: ${template.notificationTemplate.message}`);
      } else {
        alert('预览功能需要完整的模板管理器支持');
      }

    } catch (error) {
      console.error('Failed to preview template:', error);
      alert('预览失败: ' + error.message);
    }
  }

  showTemplateDetails(template) {
    // 显示模板详情
    const details = [
      `名称: ${template.name}`,
      `描述: ${template.description || '无'}`,
      `类型: ${template.isBuiltIn ? '预设' : '自定义'}`,
      `通知类型: ${template.notificationTemplate?.type || 'basic'}`,
      `创建时间: ${template.createdAt ? new Date(template.createdAt).toLocaleString() : '未知'}`,
      `更新时间: ${template.updatedAt ? new Date(template.updatedAt).toLocaleString() : '未知'}`
    ];

    alert(details.join('\n'));
  }

  showSuccess(message) {
    console.log('Success:', message);
    // 可以实现更好的成功提示UI
  }
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
  window.templateManager = new TemplateManager();
}); 