/**
 * Cron表达式验证和解析器
 * 支持标准5段式Cron表达式: 分 时 日 月 周
 */
class CronValidator {
  /**
   * 验证Cron表达式
   */
  static validate(expression) {
    try {
      if (!expression || typeof expression !== 'string') {
        return { valid: false, error: 'Cron表达式不能为空' };
      }
      
      const parts = expression.trim().split(/\s+/);
      
      // 支持5段式和6段式Cron表达式
      if (parts.length !== 5 && parts.length !== 6) {
        return { 
          valid: false, 
          error: 'Cron表达式必须包含5个或6个字段（分 时 日 月 周 [年]）' 
        };
      }
      
      // 验证各个字段
      const validationRules = [
        { name: '分钟', min: 0, max: 59 },
        { name: '小时', min: 0, max: 23 },
        { name: '日期', min: 1, max: 31 },
        { name: '月份', min: 1, max: 12 },
        { name: '星期', min: 0, max: 7 } // 0和7都表示周日
      ];
      
      for (let i = 0; i < 5; i++) {
        const validation = this.validateField(parts[i], validationRules[i]);
        if (!validation.valid) {
          return validation;
        }
      }
      
      return { valid: true };
      
    } catch (error) {
      return { valid: false, error: error.message };
    }
  }
  
  /**
   * 验证单个字段
   */
  static validateField(field, rule) {
    if (field === '*') {
      return { valid: true };
    }
    
    // 处理范围 (1-5)
    if (field.includes('-')) {
      const range = field.split('-');
      if (range.length !== 2) {
        return { valid: false, error: `${rule.name}字段范围格式错误` };
      }
      
      const start = parseInt(range[0]);
      const end = parseInt(range[1]);
      
      if (isNaN(start) || isNaN(end)) {
        return { valid: false, error: `${rule.name}字段范围必须是数字` };
      }
      
      if (start < rule.min || end > rule.max || start > end) {
        return { valid: false, error: `${rule.name}字段范围超出有效范围 ${rule.min}-${rule.max}` };
      }
      
      return { valid: true };
    }
    
    // 处理步长 (*/5 或 1-10/2)
    if (field.includes('/')) {
      const parts = field.split('/');
      if (parts.length !== 2) {
        return { valid: false, error: `${rule.name}字段步长格式错误` };
      }
      
      const step = parseInt(parts[1]);
      if (isNaN(step) || step <= 0) {
        return { valid: false, error: `${rule.name}字段步长必须是正整数` };
      }
      
      // 验证步长前面的部分
      if (parts[0] !== '*') {
        const baseValidation = this.validateField(parts[0], rule);
        if (!baseValidation.valid) {
          return baseValidation;
        }
      }
      
      return { valid: true };
    }
    
    // 处理列表 (1,3,5)
    if (field.includes(',')) {
      const values = field.split(',');
      for (const value of values) {
        const validation = this.validateField(value.trim(), rule);
        if (!validation.valid) {
          return validation;
        }
      }
      return { valid: true };
    }
    
    // 处理单个数值
    const num = parseInt(field);
    if (isNaN(num)) {
      return { valid: false, error: `${rule.name}字段必须是数字` };
    }
    
    if (num < rule.min || num > rule.max) {
      return { valid: false, error: `${rule.name}字段超出有效范围 ${rule.min}-${rule.max}` };
    }
    
    return { valid: true };
  }
  
  /**
   * 获取下次执行时间
   */
  static getNextExecutions(expression, count = 3) {
    const validation = this.validate(expression);
    if (!validation.valid) {
      return [];
    }
    
    try {
      const executions = [];
      let current = new Date();
      current.setSeconds(0, 0); // 重置秒和毫秒
      
      let attempts = 0;
      const maxAttempts = 1000; // 防止无限循环
      
      while (executions.length < count && attempts < maxAttempts) {
        current = new Date(current.getTime() + 60000); // 增加1分钟
        
        if (this.matchesCron(current, expression)) {
          executions.push(new Date(current));
        }
        
        attempts++;
      }
      
      return executions;
      
    } catch (error) {
      console.error('Error calculating next executions:', error);
      return [];
    }
  }
  
  /**
   * 检查指定时间是否匹配Cron表达式
   */
  static matchesCron(date, expression) {
    const parts = expression.trim().split(/\s+/);
    
    if (parts.length < 5) return false;
    
    const minute = date.getMinutes();
    const hour = date.getHours();
    const day = date.getDate();
    const month = date.getMonth() + 1; // getMonth()返回0-11
    const weekday = date.getDay(); // 0=周日, 1=周一...
    
    return (
      this.matchesField(minute, parts[0], 0, 59) &&
      this.matchesField(hour, parts[1], 0, 23) &&
      this.matchesField(day, parts[2], 1, 31) &&
      this.matchesField(month, parts[3], 1, 12) &&
      this.matchesField(weekday, parts[4], 0, 7) // 支持0和7都表示周日
    );
  }
  
  /**
   * 检查值是否匹配字段规则
   */
  static matchesField(value, field, min, max) {
    if (field === '*') {
      return true;
    }
    
    // 处理列表 (1,3,5)
    if (field.includes(',')) {
      const values = field.split(',').map(v => parseInt(v.trim()));
      return values.includes(value);
    }
    
    // 处理范围 (1-5)
    if (field.includes('-') && !field.includes('/')) {
      const range = field.split('-');
      const start = parseInt(range[0]);
      const end = parseInt(range[1]);
      return value >= start && value <= end;
    }
    
    // 处理步长 (*/5 或 1-10/2)
    if (field.includes('/')) {
      const parts = field.split('/');
      const step = parseInt(parts[1]);
      
      if (parts[0] === '*') {
        return value % step === 0;
      } else if (parts[0].includes('-')) {
        const range = parts[0].split('-');
        const start = parseInt(range[0]);
        const end = parseInt(range[1]);
        return value >= start && value <= end && (value - start) % step === 0;
      } else {
        const start = parseInt(parts[0]);
        return value >= start && (value - start) % step === 0;
      }
    }
    
    // 处理单个数值
    const num = parseInt(field);
    
    // 特殊处理周日（0和7都表示周日）
    if (min === 0 && max === 7) {
      if (num === 7 && value === 0) return true;
      if (num === 0 && value === 0) return true;
    }
    
    return value === num;
  }
  
  /**
   * 格式化执行时间显示
   */
  static formatExecutionTimes(executions) {
    return executions.map(date => {
      const now = new Date();
      const diffMs = date.getTime() - now.getTime();
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      
      let timeStr = date.toLocaleString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        weekday: 'short'
      });
      
      if (diffDays === 0) {
        timeStr = `今天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
      } else if (diffDays === 1) {
        timeStr = `明天 ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
      } else if (diffDays > 1 && diffDays < 7) {
        const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
        timeStr = `${weekdays[date.getDay()]} ${date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`;
      }
      
      return timeStr;
    });
  }
  
  /**
   * 获取Cron表达式的描述
   */
  static describeCron(expression) {
    const validation = this.validate(expression);
    if (!validation.valid) {
      return validation.error;
    }
    
    const parts = expression.trim().split(/\s+/);
    
    try {
      let description = '';
      
      // 分析分钟
      const minuteDesc = this.describeField(parts[0], '分钟', 0, 59);
      
      // 分析小时
      const hourDesc = this.describeField(parts[1], '小时', 0, 23);
      
      // 分析日期
      const dayDesc = this.describeField(parts[2], '日', 1, 31);
      
      // 分析月份
      const monthDesc = this.describeField(parts[3], '月', 1, 12);
      
      // 分析星期
      const weekDesc = this.describeField(parts[4], '周', 0, 7);
      
      // 组合描述
      if (parts[0] === '0' && parts[1] !== '*') {
        description = `每${hourDesc}点整`;
      } else if (parts[1] === '*' && parts[0] !== '*') {
        description = `每小时的第${minuteDesc}分钟`;
      } else {
        description = `在${hourDesc}:${minuteDesc}`;
      }
      
      if (parts[2] !== '*') {
        description += `，每月${dayDesc}日`;
      }
      
      if (parts[3] !== '*') {
        description += `，${monthDesc}月`;
      }
      
      if (parts[4] !== '*') {
        description += `，${weekDesc}`;
      }
      
      return description;
      
    } catch (error) {
      return '复杂的Cron表达式';
    }
  }
  
  /**
   * 描述单个字段
   */
  static describeField(field, unit, min, max) {
    if (field === '*') {
      return `每${unit}`;
    }
    
    if (field.includes('/')) {
      const parts = field.split('/');
      const step = parts[1];
      if (parts[0] === '*') {
        return `每${step}${unit}`;
      }
    }
    
    if (field.includes(',')) {
      return field;
    }
    
    if (field.includes('-')) {
      return field;
    }
    
    return field;
  }
  
  /**
   * 获取常用的Cron表达式示例
   */
  static getCommonExamples() {
    return [
      { expression: '0 9 * * *', description: '每天上午9点' },
      { expression: '*/30 9-18 * * 1-5', description: '工作日9-18点每30分钟' },
      { expression: '0 12 * * 1-5', description: '工作日中午12点' },
      { expression: '0 */2 * * *', description: '每2小时' },
      { expression: '15 14 1 * *', description: '每月1日下午2:15' },
      { expression: '0 22 * * 1-5', description: '工作日晚上10点' },
      { expression: '*/15 * * * *', description: '每15分钟' },
      { expression: '0 8 * * 6,0', description: '周末上午8点' },
      { expression: '30 18 * * 1-5', description: '工作日下午6:30' },
      { expression: '0 0 1 1 *', description: '每年1月1日午夜' }
    ];
  }
  
  /**
   * 生成下一次执行时间的文本描述
   */
  static getNextExecutionText(expression) {
    const executions = this.getNextExecutions(expression, 1);
    if (executions.length === 0) {
      return '无法计算下次执行时间';
    }
    
    const nextExecution = executions[0];
    const now = new Date();
    const diffMs = nextExecution.getTime() - now.getTime();
    
    if (diffMs < 60000) {
      return '1分钟内';
    } else if (diffMs < 3600000) {
      const minutes = Math.floor(diffMs / 60000);
      return `${minutes}分钟后`;
    } else if (diffMs < 86400000) {
      const hours = Math.floor(diffMs / 3600000);
      return `${hours}小时后`;
    } else {
      const days = Math.floor(diffMs / 86400000);
      return `${days}天后`;
    }
  }
}

// 导出到全局作用域
if (typeof module !== 'undefined' && module.exports) {
  module.exports = CronValidator;
} else if (typeof window !== 'undefined') {
  window.CronValidator = CronValidator;
} else if (typeof globalThis !== 'undefined') {
  globalThis.CronValidator = CronValidator;
} 