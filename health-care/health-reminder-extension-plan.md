# 健康提醒浏览器插件技术方案

## 项目名称
HealthVibe

## 项目概述

开发一个浏览器插件，提供定时提醒功能，支持用户自定义提醒内容和时间规则。插件采用纯黑白UI设计，支持多种通知主题风格以适应不同使用场景。

## 功能需求

### 核心功能
1. **定时提醒管理**
   - 添加/编辑/删除提醒项
   - 支持时间间隔提醒（每X分钟/小时）
   - 支持特定时间提醒（每天X点）
   - 支持复杂定时规则（Cron表达式）
   - 提醒内容完全自定义
   - 开启/关闭提醒
   - 提醒触发时可以"完成"或"稍后提醒"

2. **通知主题系统**
   - 多种预设通知风格（商务、系统、极简等）
   - 用户创建提醒时可选择通知主题
   - 支持浏览器原生通知和自定义浮窗两种模式
   - 每个提醒可配置不同的通知主题

3. **多语言支持**
   - 支持中文/英文切换
   - 基于配置文件的国际化架构，便于扩展其他语言

4. **数据隐私**
   - 完全本地化存储
   - 数据持久化，浏览器重启后保持
   - 不上传任何数据到服务器

### UI设计理念
1. **面向年轻人，UI简约时尚，采用纯黑白主题**
2. **交互参考苹果公司设计，包含丝滑的加载和切换动画**
3. **重点交互元素：卡片切换、按钮反馈、弹框等**

## 技术架构

### 插件结构
```
health-reminder-extension/
├── manifest.json              # 插件配置文件 (Manifest V3)
├── _locales/                 # 国际化文件
│   ├── zh/
│   │   └── messages.json     # 中文
│   └── en/
│       └── messages.json     # 英文
├── background/               # 后台脚本
│   ├── service-worker.js     # 服务工作者
│   └── timer-manager.js      # 定时器管理
├── popup/                    # 插件弹窗
│   ├── popup.html
│   ├── popup.js
│   └── popup.css
├── options/                  # 设置页面
│   ├── options.html
│   ├── options.js
│   └── options.css
├── content/                  # 内容脚本
│   ├── notification.js       # 自定义通知显示
│   └── themes.css           # 通知主题样式
├── assets/                   # 静态资源
│   ├── icons/               # 图标文件
│   └── themes/              # 通知主题资源
└── utils/                    # 工具函数
    ├── storage.js           # 存储管理
    ├── i18n.js              # 国际化管理
    ├── cron-parser.js       # Cron表达式解析
    └── theme-manager.js     # 通知主题管理
```

### 技术栈
- **浏览器支持**: Chrome (Manifest V3)
- **前端技术**: HTML5, CSS3, JavaScript (ES6+)
- **存储方案**: Chrome Storage API (本地持久化)
- **定时器**: Chrome Alarms API + Cron表达式支持
- **通知系统**: Chrome Notifications API + 自定义浮窗
- **国际化**: Chrome i18n API
- **依赖库**: cron-parser (Cron表达式解析和验证)

## UI设计方案

### 设计理念
- **纯黑白配色方案**: 主色为黑色(#000000)和白色(#FFFFFF)，辅助色为灰色渐变
- **苹果风格交互**: 流畅的动画过渡、弹性效果、微妙的阴影和圆角
- **极简主义**: 去除不必要的装饰元素，突出功能本身
- **卡片化布局**: 信息以卡片形式组织，便于浏览和操作

### 核心界面设计

#### 1. 插件弹窗 (360x500px)
```
┌─────────────────────────────────────────┐
│ HealthVibe                    ⚙️        │
│ 让提醒成为习惯                           │
├─────────────────────────────────────────┤
│ 📋 我的提醒                              │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 💧 喝水提醒               [●]       │ │
│ │ 每30分钟                           │ │
│ │ 下次: 15:30                        │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ ┌─────────────────────────────────────┐ │
│ │ 🚶 站立休息               [○]       │ │
│ │ 每60分钟                           │ │
│ │ 已暂停                             │ │
│ └─────────────────────────────────────┘ │
│                                         │
├─────────────────────────────────────────┤
│ [➕ 新建提醒]              [🌐 语言]    │
└─────────────────────────────────────────┘
```

#### 2. 新建/编辑提醒界面
```
┌─────────────────────────────────────────┐
│ ← 新建提醒                               │
├─────────────────────────────────────────┤
│ 提醒标题                                 │
│ ┌─────────────────────────────────────┐ │
│ │ 请输入提醒标题                       │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ 提醒内容                                 │
│ ┌─────────────────────────────────────┐ │
│ │ 请输入提醒内容                       │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ 定时规则                                 │
│ ○ 间隔提醒  ● 定时提醒  ○ 高级规则       │
│                                         │
│ Cron表达式                              │
│ ┌─────────────────────────────────────┐ │
│ │ 0 */30 9-18 * * 1-5                │ │
│ └─────────────────────────────────────┘ │
│ [🕐 预览执行时间]                        │
│                                         │
│ 通知主题                                 │
│ ○ 默认  ● 商务  ○ 系统  ○ 极简          │
│                                         │
│ 通知方式                                 │
│ ○ 浏览器通知  ● 浮窗通知                 │
│                                         │
├─────────────────────────────────────────┤
│ [取消]                        [保存]    │
└─────────────────────────────────────────┘
```

### 色彩和样式规范
```css
/* 颜色变量 */
:root {
  --color-black: #000000;
  --color-white: #FFFFFF;
  --color-gray-100: #F5F5F5;
  --color-gray-200: #E5E5E5;
  --color-gray-300: #D4D4D4;
  --color-gray-400: #A3A3A3;
  --color-gray-500: #737373;
  --color-gray-600: #525252;
  --color-gray-700: #404040;
  --color-gray-800: #262626;
  --color-gray-900: #171717;
  
  /* 苹果风格交互 */
  --border-radius: 12px;
  --border-radius-small: 8px;
  --shadow-light: 0 1px 3px rgba(0, 0, 0, 0.1);
  --shadow-medium: 0 4px 6px rgba(0, 0, 0, 0.1);
  --transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
}

/* 按钮样式 */
.btn-primary {
  background: var(--color-black);
  color: var(--color-white);
  border: none;
  border-radius: var(--border-radius-small);
  padding: 12px 24px;
  font-weight: 500;
  transition: var(--transition);
  cursor: pointer;
}

.btn-primary:hover {
  background: var(--color-gray-800);
  transform: translateY(-1px);
  box-shadow: var(--shadow-medium);
}

/* 卡片样式 */
.card {
  background: var(--color-white);
  border: 1px solid var(--color-gray-200);
  border-radius: var(--border-radius);
  padding: 16px;
  transition: var(--transition);
}

.card:hover {
  border-color: var(--color-gray-300);
  box-shadow: var(--shadow-light);
}
```

## 通知配置模板系统

### 系统概述
插件采用**通知配置模板系统**，用户可以：
1. **使用预设模板**：Facebook、YouTube、系统通知等风格
2. **创建自定义模板**：自定义Chrome通知的所有配置项
3. **键值对配置**：使用 `{{占位符}}=值` 的简单格式填写通知内容

### 预设通知模板

#### Facebook风格模板
```javascript
{
  id: "facebook_template",
  name: "Facebook",
  description: "模仿Facebook桌面通知样式",
  notificationTemplate: {
    type: "basic",
    iconUrl: "/assets/templates/facebook-icon.png",
    title: "{{username}}",
    message: "{{content}}",
    contextMessage: "Facebook • {{time}}",
    priority: 1,
    buttons: [
      { title: "👍 {{like_text}}", iconUrl: "/assets/facebook-like.png" },
      { title: "💬 {{comment_text}}", iconUrl: "/assets/facebook-comment.png" }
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
}
```

#### YouTube风格模板
```javascript
{
  id: "youtube_template", 
  name: "YouTube",
  description: "模仿YouTube视频通知样式",
  notificationTemplate: {
    type: "basic",
    iconUrl: "/assets/templates/youtube-icon.png",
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
}
```

#### 系统通知模板
```javascript
{
  id: "system_template",
  name: "系统通知",
  description: "系统级别的通知样式",
  notificationTemplate: {
    type: "basic", 
    iconUrl: "/assets/templates/system-icon.png",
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
}
```

### 自定义模板创建界面
```
┌─────────────────────────────────────────┐
│ ← 新建通知模板                           │
├─────────────────────────────────────────┤
│ 基本信息                                 │
│ 模板名称                                 │
│ ┌─────────────────────────────────────┐ │
│ │ 我的自定义模板                       │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ 📱 通知配置                              │
│ 通知类型 ○ basic ○ image ○ list          │
│                                         │
│ 图标路径                                 │
│ ┌─────────────────────────────────────┐ │
│ │ /assets/templates/custom-icon.png   │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ 标题模板                                 │
│ ┌─────────────────────────────────────┐ │
│ │ {{username}}                        │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ 内容模板                                 │
│ ┌─────────────────────────────────────┐ │
│ │ {{content}}                         │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ 优先级 [-2] [-1] [●0] [1] [2]           │
│ ☑️ 需要用户交互才关闭                    │
│ ☑️ 显示按钮                             │
│                                         │
│ 🔘 按钮配置                             │
│ 按钮1: {{button1_text}}                 │
│ 按钮2: {{button2_text}}                 │
│                                         │
├─────────────────────────────────────────┤
│ [取消]      [预览通知]        [保存]    │
└─────────────────────────────────────────┘
```

## 数据模型

### 通知模板数据结构
```javascript
{
  id: "template_001",
  name: "模板名称",
  description: "模板描述", 
  type: "custom", // "preset" | "custom"
  isBuiltIn: false,
  
  // Chrome通知配置模板
  notificationTemplate: {
    type: "basic", // "basic" | "image" | "list" | "progress"
    iconUrl: "/assets/templates/icon.png",
    title: "{{title}}", // 占位符
    message: "{{content}}",
    contextMessage: "{{app_name}} • {{time}}",
    priority: 1, // -2 to 2
    buttons: [
      { 
        title: "{{button1_text}}", 
        iconUrl: "/assets/templates/button1.png" 
      },
      { 
        title: "{{button2_text}}",
        iconUrl: "/assets/templates/button2.png"
      }
    ],
    requireInteraction: false,
    silent: false,
    replaceId: "{{replace_id}}" // 用于替换现有通知
  },
  
  // 占位符定义
  placeholders: [
    {
      key: "title",
      name: "标题",
      description: "通知标题",
      required: true,
      defaultValue: "",
      autoFill: false
    },
    {
      key: "content", 
      name: "内容",
      description: "通知内容",
      required: true,
      defaultValue: ""
    },
    {
      key: "time",
      name: "时间",
      description: "显示时间",
      required: false,
      defaultValue: "刚刚",
      autoFill: true // 系统自动填充
    }
  ],
  
  createdAt: "2024-01-15T10:00:00Z",
  updatedAt: "2024-01-15T10:00:00Z"
}
```

### 提醒配置数据结构
```javascript
{
  id: "reminder_001",
  
  // 必须选择一个通知模板
  templateId: "facebook_template",
  
  // 键值对字符串（用户输入的原始格式）
  placeholderInput: `{{username}}=健康助手
{{content}}=该喝水了，保持身体水分充足
{{app_name}}=健康提醒
{{button1_text}}=完成
{{button2_text}}=稍后`,
  
  // 解析后的键值对
  placeholderValues: {
    "username": "健康助手",
    "content": "该喝水了，保持身体水分充足",
    "app_name": "健康提醒", 
    "button1_text": "完成",
    "button2_text": "稍后"
  },
  
  // 定时配置
  timing: {
    type: "cron", // "interval" | "daily" | "cron"
    value: "0 */30 9-18 * * 1-5", // 具体的时间规则
    timezone: "Asia/Shanghai"
  },
  
  enabled: true,
  createdAt: "2024-01-15T10:00:00Z",
  updatedAt: "2024-01-15T10:00:00Z"
}
```

### 新建提醒界面（键值对输入）
```
┌─────────────────────────────────────────┐
│ ← 新建提醒                               │
├─────────────────────────────────────────┤
│ 选择通知模板                             │
│ ┌─────────────────────────────────────┐ │
│ │ ▼ Facebook                         │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ 📝 占位符配置                            │
│ ┌─────────────────────────────────────┐ │
│ │ {{username}}=健康助手                │ │
│ │ {{content}}=该喝水了，保持身体水分充足  │ │
│ │ {{app_name}}=健康提醒                │ │
│ │ {{button1_text}}=完成                │ │
│ │ {{button2_text}}=稍后                │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ 💡 输入格式: {{占位符}}=值                │
│ 每行一个键值对，支持中文                  │
│                                         │
│ ⏰ 定时设置                              │
│ Cron表达式                              │
│ ┌─────────────────────────────────────┐ │
│ │ 0 */30 9-18 * * 1-5                │ │
│ └─────────────────────────────────────┘ │
│ [🕐 预览执行时间]                        │
│                                         │
│ 📱 通知预览                              │
│ ┌─────────────────────────────────────┐ │
│ │ 📘 健康助手                          │ │
│ │ 该喝水了，保持身体水分充足             │ │
│ │ 健康提醒 • 15:30                    │ │
│ │          [完成] [稍后]               │ │
│ └─────────────────────────────────────┘ │
│                                         │
├─────────────────────────────────────────┤
│ [取消]      [测试通知]        [保存]    │
└─────────────────────────────────────────┘
```

## 核心功能实现

### 1. 通知模板管理系统
```javascript
// utils/template-manager.js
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
  
  static getBuiltInTemplates() {
    return {
      facebook_template: {
        id: "facebook_template",
        name: "Facebook",
        type: "preset",
        isBuiltIn: true,
        notificationTemplate: {
          type: "basic",
          iconUrl: "/assets/templates/facebook-icon.png",
          title: "{{username}}",
          message: "{{content}}",
          contextMessage: "Facebook • {{time}}",
          priority: 1,
          buttons: [
            { title: "👍 {{like_text}}" },
            { title: "💬 {{comment_text}}" }
          ],
          requireInteraction: false
        }
      },
      youtube_template: {
        id: "youtube_template",
        name: "YouTube", 
        type: "preset",
        isBuiltIn: true,
        notificationTemplate: {
          type: "basic",
          iconUrl: "/assets/templates/youtube-icon.png",
          title: "{{channel_name}}",
          message: "{{video_title}}",
          contextMessage: "YouTube • {{upload_time}}",
          priority: 1,
          buttons: [
            { title: "▶️ 观看" },
            { title: "⏰ 稍后观看" }
          ]
        }
      },
      system_template: {
        id: "system_template",
        name: "系统通知",
        type: "preset", 
        isBuiltIn: true,
        notificationTemplate: {
          type: "basic",
          iconUrl: "/assets/templates/system-icon.png",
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
        }
      }
    };
  }
  
  static async saveCustomTemplate(template) {
    const templates = await this.getCustomTemplates();
    templates[template.id] = template;
    await chrome.storage.local.set({ notificationTemplates: templates });
  }
  
  static async getCustomTemplates() {
    const result = await chrome.storage.local.get(['notificationTemplates']);
    return result.notificationTemplates || {};
  }
  
  static async deleteTemplate(id) {
    if (this.getBuiltInTemplates()[id]) {
      throw new Error('Cannot delete built-in template');
    }
    
    const templates = await this.getCustomTemplates();
    delete templates[id];
    await chrome.storage.local.set({ notificationTemplates: templates });
  }
  
  static getTemplate(id) {
    const allTemplates = { ...this.getBuiltInTemplates(), ...this.getCustomTemplates() };
    return allTemplates[id];
  }
  
  static buildNotification(templateId, placeholderValues) {
    const template = this.getTemplate(templateId);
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
  
  static replacePlaceholders(text, values) {
    if (!text) return text;
    
    return text.replace(/\{\{([^}]+)\}\}/g, (match, key) => {
      if (values[key] !== undefined) {
        return values[key];
      }
      
      // 处理自动填充占位符
      if (key === 'time' || key === 'upload_time') {
        return new Date().toLocaleTimeString();
      }
      if (key === 'timestamp') {
        return new Date().toLocaleString();
      }
      if (key === 'app_name' && !values[key]) {
        return 'HealthVibe';
      }
      
      return match; // 如果找不到值，保留原占位符
    });
  }
}
```

### 2. 占位符解析器
```javascript
// utils/placeholder-parser.js
class PlaceholderParser {
  static parseKeyValuePairs(input) {
    const pairs = {};
    const lines = input.split('\n');
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      
      // 匹配格式: {{key}}=value
      const match = trimmed.match(/^\{\{([^}]+)\}\}\s*=\s*(.*)$/);
      if (match) {
        const key = match[1].trim();
        const value = match[2].trim();
        pairs[key] = value;
      }
    }
    
    return pairs;
  }
  
  static formatKeyValuePairs(pairs) {
    return Object.entries(pairs)
      .map(([key, value]) => `{{${key}}}=${value}`)
      .join('\n');
  }
  
  static extractPlaceholders(template) {
    const placeholders = new Set();
    const text = JSON.stringify(template);
    
    // 查找所有 {{...}} 格式的占位符
    const matches = text.match(/\{\{([^}]+)\}\}/g);
    if (matches) {
      matches.forEach(match => {
        const key = match.slice(2, -2).trim();
        placeholders.add(key);
      });
    }
    
    return Array.from(placeholders);
  }
  
  static validatePlaceholders(template, values) {
    const requiredPlaceholders = this.extractPlaceholders(template);
    const providedKeys = Object.keys(values);
    
    const missing = requiredPlaceholders.filter(key => 
      !providedKeys.includes(key) && !this.isAutoFillPlaceholder(key)
    );
    
    return {
      valid: missing.length === 0,
      missing: missing,
      extra: providedKeys.filter(key => !requiredPlaceholders.includes(key))
    };
  }
  
  static isAutoFillPlaceholder(key) {
    const autoFillKeys = ['time', 'timestamp', 'upload_time', 'app_name'];
    return autoFillKeys.includes(key);
  }
  
  static generatePlaceholderHints(templateId) {
    const template = NotificationTemplateManager.getTemplate(templateId);
    if (!template) return '';
    
    const placeholders = this.extractPlaceholders(template.notificationTemplate);
    
    return placeholders.map(key => {
      const autoFill = this.isAutoFillPlaceholder(key) ? ' (自动填充)' : '';
      return `{{${key}}}=请填写${key}的值${autoFill}`;
    }).join('\n');
  }
}
```

### 3. Cron表达式验证和预览
```javascript
// utils/cron-parser.js
class CronValidator {
  static validate(expression) {
    try {
      // 使用cron-parser库验证表达式
      const parser = require('cron-parser');
      const interval = parser.parseExpression(expression);
      return { valid: true, interval };
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }
  
  static getNextExecutions(expression, count = 3) {
    const { valid, interval } = this.validate(expression);
    if (!valid) return [];
    
    const executions = [];
    for (let i = 0; i < count; i++) {
      executions.push(interval.next().toDate());
    }
    return executions;
  }
  
  static formatExecutionTimes(executions) {
    return executions.map(date => {
      return date.toLocaleString('zh-CN', {
        month: 'short',
        day: 'numeric', 
        hour: '2-digit',
        minute: '2-digit',
        weekday: 'short'
      });
    });
  }
}
```

### 4. 存储管理系统
```javascript
// utils/storage.js
class StorageManager {
  // 提醒管理
  static async saveReminder(reminder) {
    const reminders = await this.getAllReminders();
    reminders[reminder.id] = reminder;
    await chrome.storage.local.set({ reminders });
  }
  
  static async getAllReminders() {
    const result = await chrome.storage.local.get(['reminders']);
    return result.reminders || {};
  }
  
  static async deleteReminder(id) {
    const reminders = await this.getAllReminders();
    delete reminders[id];
    await chrome.storage.local.set({ reminders });
  }
  
  // 模板管理
  static async saveTemplate(template) {
    const templates = await this.getAllTemplates();
    templates[template.id] = template;
    await chrome.storage.local.set({ notificationTemplates: templates });
  }
  
  static async getAllTemplates() {
    const result = await chrome.storage.local.get(['notificationTemplates']);
    return result.notificationTemplates || {};
  }
  
  static async deleteTemplate(id) {
    const templates = await this.getAllTemplates();
    delete templates[id];
    await chrome.storage.local.set({ notificationTemplates: templates });
  }
  
  // 设置管理
  static async saveSetting(key, value) {
    const settings = await this.getSettings();
    settings[key] = value;
    await chrome.storage.local.set({ settings });
  }
  
  static async getSettings() {
    const result = await chrome.storage.local.get(['settings']);
    return result.settings || {};
  }
  
  // 数据导出和清理
  static async exportAllData() {
    const data = await chrome.storage.local.get(null);
    return {
      reminders: data.reminders || {},
      templates: data.notificationTemplates || {},
      settings: data.settings || {},
      exportDate: new Date().toISOString()
    };
  }
  
  static async clearAllData() {
    await chrome.storage.local.clear();
  }
}
```

### 5. 定时器管理
```javascript
// background/timer-manager.js
class TimerManager {
  static async scheduleReminder(reminder) {
    // 清除已存在的定时器
    await chrome.alarms.clear(reminder.id);
    
    if (reminder.timing.type === 'cron') {
      await this.scheduleCronJob(reminder);
    } else if (reminder.timing.type === 'interval') {
      await this.scheduleInterval(reminder);
    }
  }
  
  static async scheduleCronJob(reminder) {
    const { valid, interval } = CronValidator.validate(reminder.timing.value);
    if (!valid) {
      console.error('Invalid cron expression:', reminder.timing.value);
      return;
    }
    
    const nextDate = interval.next().toDate();
    
    await chrome.alarms.create(reminder.id, {
      when: nextDate.getTime()
    });
    
    console.log(`Scheduled reminder ${reminder.id} for ${nextDate}`);
  }
  
  static async scheduleInterval(reminder) {
    const minutes = reminder.timing.value;
    
    await chrome.alarms.create(reminder.id, {
      delayInMinutes: minutes,
      periodInMinutes: minutes
    });
  }
  
  static async handleAlarm(alarm) {
    try {
      // 获取提醒配置
      const reminders = await StorageManager.getAllReminders();
      const reminder = reminders[alarm.name];
      
      if (!reminder || !reminder.enabled) {
        return;
      }
      
      // 构建并显示通知
      const notification = NotificationTemplateManager.buildNotification(
        reminder.templateId, 
        reminder.placeholderValues
      );
      
      await chrome.notifications.create(reminder.id, notification);
      
      // 如果是cron job，重新调度下次执行
      if (reminder.timing.type === 'cron') {
        await this.scheduleCronJob(reminder);
      }
      
    } catch (error) {
      console.error('Error handling alarm:', error);
    }
  }
  
  static async clearReminder(id) {
    await chrome.alarms.clear(id);
  }
  
  static async clearAllReminders() {
    await chrome.alarms.clearAll();
  }
}
```

## 国际化支持

### 配置文件结构
```json
// _locales/zh/messages.json
{
  "extension_name": {
    "message": "HealthVibe"
  },
  "extension_description": {
    "message": "个人定时提醒助手"
  },
  "new_reminder": {
    "message": "新建提醒"
  },
  "reminder_title": {
    "message": "提醒标题"
  },
  "theme_business": {
    "message": "商务主题"
  }
}

// _locales/en/messages.json
{
  "extension_name": {
    "message": "HealthVibe"
  },
  "extension_description": {
    "message": "Personal Reminder Assistant"
  },
  "new_reminder": {
    "message": "New Reminder"
  }
}
```

## 开发计划

### MVP版本 (4周开发周期)

#### Week 1: 基础架构
- [x] 项目结构搭建
- [x] Manifest V3 配置
- [x] 基础存储功能
- [x] 简单定时器实现

#### Week 2: 核心功能
- [x] 提醒的增删改查
- [x] Cron表达式支持
- [x] 基础通知显示
- [x] 黑白UI框架

#### Week 3: UI/UX优化
- [x] 苹果风格交互动画
- [x] 通知主题系统
- [x] 响应式布局
- [x] 用户体验优化

#### Week 4: 完善和测试
- [x] 国际化集成
- [x] 错误处理和边界情况
- [x] 性能优化
- [x] 兼容性测试

## 安全与隐私

### 数据安全
- 所有数据存储在本地，使用Chrome Storage API
- 不收集任何用户信息
- 不连接外部服务器
- 支持数据清理功能

### 权限最小化
- 仅申请必要的浏览器权限
- `storage` - 本地数据存储
- `alarms` - 定时器功能
- `notifications` - 通知显示
- `activeTab` - 自定义通知显示

## 总结

该浏览器插件方案提供了完整的个人提醒解决方案，具备以下优势：

1. **功能完整**: 支持灵活的定时规则和自定义提醒内容
2. **设计精美**: 纯黑白设计配合苹果风格交互，简约时尚
3. **隐私安全**: 完全本地化存储，保护用户数据隐私
4. **技术先进**: 基于Manifest V3，支持复杂Cron表达式
5. **国际化友好**: 基于配置文件的多语言架构
6. **用户体验**: 双通知模式，适应不同使用场景

项目采用MVP开发模式，4周内可完成所有核心功能的开发和测试。
