/**
 * 占位符解析器
 * 负责解析和验证占位符格式的键值对
 */
class PlaceholderParser {
  /**
   * 解析键值对字符串
   * 格式: {{key}}=value
   */
  static parseKeyValuePairs(input) {
    const pairs = {};
    if (!input || typeof input !== 'string') {
      return pairs;
    }
    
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
  
  /**
   * 将键值对对象格式化为字符串
   */
  static formatKeyValuePairs(pairs) {
    if (!pairs || typeof pairs !== 'object') {
      return '';
    }
    
    return Object.entries(pairs)
      .map(([key, value]) => `{{${key}}}=${value}`)
      .join('\n');
  }
  
  /**
   * 从模板中提取所有占位符
   */
  static extractPlaceholders(template) {
    const placeholders = new Set();
    if (!template) return [];
    
    const text = JSON.stringify(template);
    
    // 查找所有 {{...}} 格式的占位符
    const matches = text.match(/\{\{([^}]+)\}\}/g);
    if (matches) {
      matches.forEach(match => {
        const key = match.slice(2, -2).trim();
        if (key) {
          placeholders.add(key);
        }
      });
    }
    
    return Array.from(placeholders);
  }
  
  /**
   * 验证占位符是否完整
   */
  static validatePlaceholders(template, values) {
    const requiredPlaceholders = this.extractPlaceholders(template);
    const providedKeys = Object.keys(values || {});
    
    const missing = requiredPlaceholders.filter(key => 
      !providedKeys.includes(key) && !this.isAutoFillPlaceholder(key)
    );
    
    const extra = providedKeys.filter(key => 
      !requiredPlaceholders.includes(key)
    );
    
    return {
      valid: missing.length === 0,
      missing: missing,
      extra: extra,
      required: requiredPlaceholders,
      provided: providedKeys
    };
  }
  
  /**
   * 检查是否为自动填充占位符
   */
  static isAutoFillPlaceholder(key) {
    const autoFillKeys = [
      'time', 
      'timestamp', 
      'upload_time', 
      'app_name',
      'date'
    ];
    return autoFillKeys.includes(key);
  }
  
  /**
   * 为指定模板生成占位符提示
   */
  static async generatePlaceholderHints(templateId) {
    try {
      const template = await NotificationTemplateManager.getTemplate(templateId);
      if (!template) return '';
      
      const placeholders = this.extractPlaceholders(template.notificationTemplate);
      
      return placeholders.map(key => {
        const autoFill = this.isAutoFillPlaceholder(key) ? ' (自动填充)' : '';
        const description = this.getPlaceholderDescription(key);
        return `{{${key}}}=请填写${description}${autoFill}`;
      }).join('\n');
    } catch (error) {
      console.error('Error generating placeholder hints:', error);
      return '';
    }
  }
  
  /**
   * 获取占位符的描述
   */
  static getPlaceholderDescription(key) {
    const descriptions = {
      'username': '用户名',
      'content': '内容',
      'title': '标题',
      'message': '消息内容',
      'channel_name': '频道名称',
      'video_title': '视频标题',
      'like_text': '点赞按钮文字',
      'comment_text': '评论按钮文字',
      'action1': '第一个按钮文字',
      'action2': '第二个按钮文字',
      'app_name': '应用名称',
      'time': '时间',
      'timestamp': '时间戳',
      'date': '日期',
      'upload_time': '上传时间'
    };
    
    return descriptions[key] || key;
  }
  
  /**
   * 智能提示占位符格式
   */
  static async generateSmartHints(templateId, currentInput) {
    try {
      const template = await NotificationTemplateManager.getTemplate(templateId);
      if (!template) return [];
      
      const placeholders = this.extractPlaceholders(template.notificationTemplate);
      const currentPairs = this.parseKeyValuePairs(currentInput);
      const currentKeys = Object.keys(currentPairs);
      
      // 找出未填写的占位符
      const missingKeys = placeholders.filter(key => 
        !currentKeys.includes(key) && !this.isAutoFillPlaceholder(key)
      );
      
      return missingKeys.map(key => ({
        key: key,
        suggestion: `{{${key}}}=`,
        description: this.getPlaceholderDescription(key),
        autoFill: this.isAutoFillPlaceholder(key)
      }));
    } catch (error) {
      console.error('Error generating smart hints:', error);
      return [];
    }
  }
  
  /**
   * 验证键值对格式
   */
  static validateFormat(input) {
    const errors = [];
    if (!input || typeof input !== 'string') {
      return { valid: true, errors: [] };
    }
    
    const lines = input.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const lineNumber = i + 1;
      
      // 检查是否符合 {{key}}=value 格式
      if (!line.match(/^\{\{[^}]+\}\}\s*=\s*.*$/)) {
        errors.push(`第${lineNumber}行格式错误，应为 {{占位符}}=值`);
        continue;
      }
      
      // 检查占位符是否为空
      const keyMatch = line.match(/^\{\{([^}]*)\}\}/);
      if (keyMatch && !keyMatch[1].trim()) {
        errors.push(`第${lineNumber}行占位符不能为空`);
      }
      
      // 检查是否有值
      const valueMatch = line.match(/^\{\{[^}]+\}\}\s*=\s*(.*)$/);
      if (valueMatch && !valueMatch[1].trim()) {
        errors.push(`第${lineNumber}行值不能为空`);
      }
    }
    
    return {
      valid: errors.length === 0,
      errors: errors
    };
  }
  
  /**
   * 自动完成占位符
   */
  static autoCompletePlaceholder(input, placeholders) {
    const lines = input.split('\n');
    const lastLine = lines[lines.length - 1];
    
    if (!lastLine || !lastLine.includes('{{')) {
      return null;
    }
    
    // 检查是否正在输入占位符
    const partialMatch = lastLine.match(/\{\{([^}]*)$/);
    if (partialMatch) {
      const partial = partialMatch[1].toLowerCase();
      const matches = placeholders.filter(p => 
        p.toLowerCase().startsWith(partial)
      );
      
      if (matches.length > 0) {
        return matches.map(match => ({
          text: `{{${match}}}=`,
          description: this.getPlaceholderDescription(match)
        }));
      }
    }
    
    return null;
  }
  
  /**
   * 预处理输入，移除无效字符
   */
  static sanitizeInput(input) {
    if (!input || typeof input !== 'string') {
      return '';
    }
    
    return input
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .join('\n');
  }
  
  /**
   * 获取占位符统计信息
   */
  static getPlaceholderStats(templateId, input) {
    return new Promise(async (resolve) => {
      try {
        const template = await NotificationTemplateManager.getTemplate(templateId);
        const requiredPlaceholders = this.extractPlaceholders(template?.notificationTemplate || {});
        const providedPairs = this.parseKeyValuePairs(input);
        const providedKeys = Object.keys(providedPairs);
        
        const stats = {
          total: requiredPlaceholders.length,
          provided: providedKeys.length,
          missing: requiredPlaceholders.filter(key => 
            !providedKeys.includes(key) && !this.isAutoFillPlaceholder(key)
          ).length,
          autoFill: requiredPlaceholders.filter(key => 
            this.isAutoFillPlaceholder(key)
          ).length,
          extra: providedKeys.filter(key => 
            !requiredPlaceholders.includes(key)
          ).length
        };
        
        stats.complete = stats.missing === 0;
        stats.progress = stats.total > 0 ? (stats.provided / stats.total) * 100 : 100;
        
        resolve(stats);
      } catch (error) {
        console.error('Error getting placeholder stats:', error);
        resolve({
          total: 0,
          provided: 0,
          missing: 0,
          autoFill: 0,
          extra: 0,
          complete: false,
          progress: 0
        });
      }
    });
  }
}

// 导出到全局作用域
if (typeof module !== 'undefined' && module.exports) {
  module.exports = PlaceholderParser;
} else if (typeof window !== 'undefined') {
  window.PlaceholderParser = PlaceholderParser;
} else if (typeof globalThis !== 'undefined') {
  globalThis.PlaceholderParser = PlaceholderParser;
} 