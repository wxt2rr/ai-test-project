# 浏览器AI控制插件 - 纯前端实现方案

## 1. 架构概述

基于纯前端技术栈实现的浏览器AI控制系统，通过Chrome Extension实现跨页面的智能操作和控制。

### 1.1 核心架构图

```mermaid
graph TD
    A[Chrome Extension] --> B[Background Service Worker]
    A --> C[Content Script]
    A --> D[Popup UI]
    
    B --> E[AI Worker]
    B --> F[State Manager]
    
    C --> G[DOM Observer]
    C --> H[Action Executor]
    
    subgraph "AI Processing"
        E --> I[WebLLM Runtime]
        E --> J[Action Planner]
    end
    
    subgraph "State Management"
        F --> K[IndexedDB]
        F --> L[Memory Cache]
    end
```

## 2. 技术栈选择

### 2.1 核心技术
- **框架**: Vue.js 3 + TypeScript (更轻量级，适合Extension开发)
- **状态管理**: Pinia (Vue.js生态的状态管理方案)
- **UI框架**: Element Plus
- **AI推理**: WebLLM / ONNX Runtime Web
- **存储**: IndexedDB + Chrome Storage API
- **通信**: Chrome Message API + WebRTC (跨页面实时通信)

### 2.2 开发工具
- **构建工具**: Vite
- **包管理**: pnpm
- **测试框架**: Vitest + Playwright
- **代码规范**: ESLint + Prettier

## 3. 核心模块设计

### 3.1 AI引擎模块 (LLM API集成)

```typescript
// LLM服务配置
interface LLMConfig {
  provider: 'openai' | 'anthropic' | 'custom';
  apiKey: string;
  apiEndpoint?: string;
  modelName: string;
  temperature?: number;
  maxTokens?: number;
}

// AI引擎接口定义
class AIEngine {
  private config: LLMConfig;
  private tokenizer: Tokenizer;
  private contextManager: ContextManager;
  
  constructor(config: LLMConfig) {
    this.config = config;
    this.tokenizer = new Tokenizer();
    this.contextManager = new ContextManager();
  }

  // 意图理解
  async parseIntent(input: string, context: PageContext): Promise<Intent> {
    const prompt = this.buildIntentPrompt(input, context);
    const response = await this.callLLM(prompt);
    return this.parseIntentResponse(response);
  }

  // 动作生成
  async generateActions(intent: Intent): Promise<Action[]> {
    const prompt = this.buildActionPrompt(intent);
    const response = await this.callLLM(prompt);
    return this.parseActionsResponse(response);
  }

  // LLM API调用
  private async callLLM(prompt: string): Promise<string> {
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.config.apiKey}`
    };

    const payload = {
      model: this.config.modelName,
      messages: [
        {
          role: 'system',
          content: this.getSystemPrompt()
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: this.config.temperature || 0.7,
      max_tokens: this.config.maxTokens || 1000
    };

    try {
      const response = await fetch(this.config.apiEndpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`LLM API error: ${response.statusText}`);
      }

      const data = await response.json();
      return data.choices[0].message.content;
    } catch (error) {
      console.error('LLM API call failed:', error);
      throw error;
    }
  }

  // 系统提示词构建
  private getSystemPrompt(): string {
    return `You are an AI assistant specialized in browser control and web automation.
Your task is to understand user intentions and generate precise actions to control the browser.
Always consider the current page context and accessibility best practices.
Output should be structured and actionable.`;
  }

  // 意图分析提示词构建
  private buildIntentPrompt(input: string, context: PageContext): string {
    return `
Current page: ${context.url}
Page title: ${context.title}
Available elements: ${this.summarizeElements(context.elements)}
User request: ${input}

Analyze the user's intention and provide a structured response including:
1. Primary intention type (navigation/search/interaction/media/form)
2. Target element or action
3. Required parameters
4. Confidence score (0-1)

Response format:
{
  "type": "intention_type",
  "target": "target_description",
  "parameters": {},
  "confidence": 0.95
}`;
  }

  // 动作生成提示词构建
  private buildActionPrompt(intent: Intent): string {
    return `
Given the following user intention:
${JSON.stringify(intent, null, 2)}

Generate a sequence of concrete browser actions to fulfill this intention.
Each action should be executable and include:
1. Action type
2. Target element selector
3. Required parameters
4. Success criteria

Response format:
{
  "actions": [
    {
      "type": "action_type",
      "selector": "element_selector",
      "parameters": {},
      "successCriteria": "success_condition"
    }
  ]
}`;
  }

  // 上下文管理
  private async updateContext(result: ActionResult): Promise<void> {
    await this.contextManager.update(result);
  }
}

// 上下文管理器
class ContextManager {
  private context: Map<string, any> = new Map();
  private readonly MAX_HISTORY = 10;

  async update(result: ActionResult): Promise<void> {
    // 更新操作历史
    const history = this.context.get('history') || [];
    history.push({
      timestamp: Date.now(),
      action: result.action,
      success: result.success
    });

    // 保持历史记录在限定大小内
    if (history.length > this.MAX_HISTORY) {
      history.shift();
    }

    this.context.set('history', history);

    // 更新页面状态
    if (result.pageState) {
      this.context.set('pageState', result.pageState);
    }

    // 持久化上下文
    await this.persist();
  }

  async persist(): Promise<void> {
    await chrome.storage.local.set({
      aiContext: Object.fromEntries(this.context)
    });
  }

  async restore(): Promise<void> {
    const { aiContext } = await chrome.storage.local.get('aiContext');
    if (aiContext) {
      this.context = new Map(Object.entries(aiContext));
    }
  }
}

// 配置示例
const aiConfig: LLMConfig = {
  provider: 'openai',
  apiKey: '${process.env.OPENAI_API_KEY}',
  apiEndpoint: 'https://api.openai.com/v1/chat/completions',
  modelName: 'gpt-4',
  temperature: 0.7,
  maxTokens: 1000
};

// 使用示例
const ai = new AIEngine(aiConfig);

// 错误处理和重试机制
class ErrorHandler {
  private readonly MAX_RETRIES = 3;
  private readonly RETRY_DELAY = 1000;

  async withRetry<T>(
    operation: () => Promise<T>,
    context: string
  ): Promise<T> {
    let lastError: Error;
    
    for (let i = 0; i < this.MAX_RETRIES; i++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;
        console.warn(`Retry ${i + 1}/${this.MAX_RETRIES} failed for ${context}:`, error);
        await this.delay(this.RETRY_DELAY * (i + 1));
      }
    }

    throw new Error(`Operation failed after ${this.MAX_RETRIES} retries: ${lastError.message}`);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
```

### 3.2 API代理层

```typescript
// API代理配置
interface ProxyConfig {
  endpoint: string;
  rateLimit: number;
  timeout: number;
  retryCount: number;
}

// API代理服务
class APIProxy {
  private config: ProxyConfig;
  private rateLimiter: RateLimiter;
  private errorHandler: ErrorHandler;

  constructor(config: ProxyConfig) {
    this.config = config;
    this.rateLimiter = new RateLimiter(config.rateLimit);
    this.errorHandler = new ErrorHandler();
  }

  async request(endpoint: string, payload: any): Promise<any> {
    await this.rateLimiter.waitForToken();

    return this.errorHandler.withRetry(
      async () => {
        const controller = new AbortController();
        const timeoutId = setTimeout(
          () => controller.abort(),
          this.config.timeout
        );

        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(payload),
            signal: controller.signal
          });

          if (!response.ok) {
            throw new Error(`API request failed: ${response.statusText}`);
          }

          return await response.json();
        } finally {
          clearTimeout(timeoutId);
        }
      },
      `API call to ${endpoint}`
    );
  }

  private getHeaders(): Headers {
    return new Headers({
      'Content-Type': 'application/json',
      'X-Client-Version': chrome.runtime.getManifest().version,
      // 添加其他必要的头部
    });
  }
}

// 速率限制器
class RateLimiter {
  private tokens: number;
  private readonly maxTokens: number;
  private readonly refillRate: number;
  private lastRefill: number;

  constructor(maxTokens: number, refillRate = 1000) {
    this.maxTokens = maxTokens;
    this.tokens = maxTokens;
    this.refillRate = refillRate;
    this.lastRefill = Date.now();
  }

  async waitForToken(): Promise<void> {
    await this.refillTokens();
    
    if (this.tokens <= 0) {
      const waitTime = this.refillRate - (Date.now() - this.lastRefill);
      await new Promise(resolve => setTimeout(resolve, waitTime));
      await this.refillTokens();
    }

    this.tokens--;
  }

  private async refillTokens(): Promise<void> {
    const now = Date.now();
    const timePassed = now - this.lastRefill;
    const refillAmount = Math.floor(timePassed / this.refillRate);

    if (refillAmount > 0) {
      this.tokens = Math.min(this.maxTokens, this.tokens + refillAmount);
      this.lastRefill = now;
    }
  }
}
```

### 3.2 DOM操作引擎

```typescript
// DOM操作执行器
class DOMActionExecutor {
  // 智能元素定位
  async findElement(selector: SmartSelector): Promise<Element | null> {
    const strategies = [
      this.findByAria,
      this.findBySemantics,
      this.findByVisual,
      this.findByText
    ];
    
    for (const strategy of strategies) {
      const element = await strategy(selector);
      if (element) return element;
    }
    
    return null;
  }
  
  // 执行DOM操作
  async executeAction(action: Action): Promise<ActionResult> {
    try {
      const element = await this.findElement(action.target);
      if (!element) throw new Error('Element not found');
      
      switch (action.type) {
        case 'click':
          await this.simulateClick(element);
          break;
        case 'input':
          await this.simulateTyping(element, action.value);
          break;
        case 'scroll':
          await this.smoothScroll(element, action.position);
          break;
        // ... 其他操作类型
      }
      
      return { success: true };
    } catch (error) {
      return { success: false, error };
    }
  }
}
```

### 3.3 视觉分析模块

```typescript
// 基于TensorFlow.js的视觉分析
class VisualAnalyzer {
  private model: tf.GraphModel;
  
  async initialize() {
    this.model = await tf.loadGraphModel(
      chrome.runtime.getURL('models/visual-analyzer.json')
    );
  }
  
  // 元素视觉特征提取
  async extractVisualFeatures(element: Element): Promise<VisualFeatures> {
    const screenshot = await this.captureElementScreenshot(element);
    const tensor = await this.preprocessImage(screenshot);
    const features = await this.model.predict(tensor);
    
    return {
      position: features.position,
      size: features.size,
      visibility: features.visibility,
      style: features.style
    };
  }
  
  // 视觉相似度比较
  async findSimilarElements(
    target: Element,
    candidates: Element[]
  ): Promise<Element[]> {
    const targetFeatures = await this.extractVisualFeatures(target);
    const similarities = await Promise.all(
      candidates.map(async (element) => {
        const features = await this.extractVisualFeatures(element);
        return {
          element,
          similarity: this.calculateSimilarity(targetFeatures, features)
        };
      })
    );
    
    return similarities
      .filter(({ similarity }) => similarity > 0.8)
      .map(({ element }) => element);
  }
}
```

### 3.4 状态管理与持久化

```typescript
// 状态管理
interface AppState {
  currentTask: Task;
  executionHistory: ActionHistory[];
  learningPatterns: Pattern[];
  settings: Settings;
}

// Pinia Store定义
export const useAIStore = defineStore('ai', {
  state: (): AppState => ({
    currentTask: null,
    executionHistory: [],
    learningPatterns: [],
    settings: defaultSettings
  }),
  
  actions: {
    // 状态持久化
    async persist() {
      await chrome.storage.local.set({
        aiState: this.$state
      });
    },
    
    // 状态恢复
    async restore() {
      const { aiState } = await chrome.storage.local.get('aiState');
      if (aiState) {
        this.$patch(aiState);
      }
    },
    
    // 模式学习
    async learnPattern(result: ActionResult) {
      if (result.success) {
        const pattern = this.extractPattern(result);
        this.learningPatterns.push(pattern);
        await this.persist();
      }
    }
  }
});
```

### 3.5 实时通信系统

```typescript
// 跨页面通信管理器
class CommunicationManager {
  private connections: Map<number, chrome.runtime.Port>;
  private messageQueue: Queue<Message>;
  
  // 建立连接
  connect(tabId: number) {
    const port = chrome.runtime.connect(tabId);
    this.connections.set(tabId, port);
    
    port.onMessage.addListener(this.handleMessage.bind(this));
    port.onDisconnect.addListener(() => this.handleDisconnect(tabId));
  }
  
  // 广播消息
  broadcast(message: Message) {
    this.connections.forEach(port => {
      port.postMessage(message);
    });
  }
  
  // 消息队列处理
  private async processMessageQueue() {
    while (!this.messageQueue.isEmpty()) {
      const message = this.messageQueue.dequeue();
      await this.processMessage(message);
    }
  }
}
```

## 4. 优化策略

### 4.1 性能优化

```typescript
// 性能优化管理器
class PerformanceOptimizer {
  // 延迟加载
  async lazyLoadComponents() {
    const routes = router.getRoutes();
    for (const route of routes) {
      if (route.component) {
        route.component = () => import(`@/views/${route.name}.vue`);
      }
    }
  }
  
  // 资源预加载
  preloadResources() {
    const resources = [
      '/models/webllm-intent.onnx',
      '/models/webllm-action.onnx',
      '/models/visual-analyzer.json'
    ];
    
    resources.forEach(resource => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = chrome.runtime.getURL(resource);
      link.as = resource.endsWith('.json') ? 'fetch' : 'wasm';
      document.head.appendChild(link);
    });
  }
  
  // 内存管理
  setupMemoryManagement() {
    // 定期清理不需要的缓存
    setInterval(() => {
      this.cleanupCache();
    }, 5 * 60 * 1000);
  }
}
```

### 4.2 离线支持

```typescript
// Service Worker配置
const serviceWorkerConfig = {
  async register() {
    const registration = await navigator.serviceWorker.register(
      '/service-worker.js',
      { scope: '/' }
    );
    
    // 缓存核心资源
    const cache = await caches.open('browser-ai-core');
    await cache.addAll([
      '/models/',
      '/assets/',
      '/views/',
      '/components/'
    ]);
  },
  
  async handleFetch(event: FetchEvent) {
    // 优先使用缓存
    const cachedResponse = await caches.match(event.request);
    if (cachedResponse) return cachedResponse;
    
    // 网络请求
    try {
      const response = await fetch(event.request);
      // 缓存响应
      const cache = await caches.open('browser-ai-dynamic');
      cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      // 离线降级处理
      return this.handleOffline(event.request);
    }
  }
};
```

## 5. 安全设计

### 5.1 权限控制

```typescript
// 权限管理器
class PermissionManager {
  // 权限检查
  async checkPermission(action: Action): Promise<boolean> {
    const permissions = await chrome.permissions.getAll();
    
    // 检查必要权限
    if (action.type === 'network' && !permissions.origins.includes('<all_urls>')) {
      return false;
    }
    
    // 检查站点权限
    if (!this.checkSitePermission(action.target)) {
      return false;
    }
    
    return true;
  }
  
  // 请求权限
  async requestPermission(action: Action): Promise<boolean> {
    try {
      const granted = await chrome.permissions.request({
        permissions: ['tabs'],
        origins: [action.target]
      });
      
      return granted;
    } catch (error) {
      console.error('Permission request failed:', error);
      return false;
    }
  }
}
```

### 5.2 数据安全

```typescript
// 数据加密管理器
class SecurityManager {
  private encryptionKey: CryptoKey;
  
  // 初始化加密密钥
  async initialize() {
    this.encryptionKey = await crypto.subtle.generateKey(
      {
        name: 'AES-GCM',
        length: 256
      },
      true,
      ['encrypt', 'decrypt']
    );
  }
  
  // 加密敏感数据
  async encryptData(data: any): Promise<EncryptedData> {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encodedData = new TextEncoder().encode(JSON.stringify(data));
    
    const encryptedData = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv
      },
      this.encryptionKey,
      encodedData
    );
    
    return {
      data: Array.from(new Uint8Array(encryptedData)),
      iv: Array.from(iv)
    };
  }
}
```

## 6. 开发流程

### 6.1 项目结构

```
browser-ai/
├── src/
│   ├── background/          # Service Worker
│   ├── content/            # Content Scripts
│   ├── popup/             # Popup UI
│   ├── components/        # 共享组件
│   ├── models/           # AI模型定义
│   ├── utils/           # 工具函数
│   └── types/          # TypeScript类型定义
├── public/
│   └── models/        # 预训练模型文件
├── dist/             # 构建输出
└── tests/           # 测试文件
```

### 6.2 开发命令

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vue-tsc && vite build",
    "preview": "vite preview",
    "test": "vitest",
    "lint": "eslint src",
    "format": "prettier --write src"
  }
}
```

## 7. 部署与发布

### 7.1 构建配置

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        popup: 'src/popup/index.html',
        background: 'src/background/index.ts',
        content: 'src/content/index.ts'
      },
      output: {
        entryFileNames: '[name].js',
        chunkFileNames: '[name].[hash].js',
        assetFileNames: '[name].[hash][extname]'
      }
    },
    target: 'esnext',
    minify: 'terser'
  },
  plugins: [
    vue(),
    webExtension({
      manifest: {
        manifest_version: 3,
        name: 'Browser AI',
        version: '1.0.0',
        permissions: [
          'tabs',
          'storage',
          'activeTab'
        ],
        host_permissions: [
          '<all_urls>'
        ]
      }
    })
  ]
});
```

## 8. 后续优化方向

1. **模型优化**
   - 进一步模型量化
   - 模型分片加载
   - WebGPU支持

2. **性能提升**
   - Web Worker并行处理
   - 虚拟DOM优化
   - 资源按需加载

3. **用户体验**
   - 更智能的错误恢复
   - 更自然的交互方式
   - 更丰富的可视化反馈

4. **生态建设**
   - 插件系统
   - 自定义动作支持
   - 社区模式共享

这个纯前端实现方案充分利用了现代浏览器的能力，通过WebLLM实现本地AI推理，通过Service Worker和IndexedDB实现离线支持，通过WebRTC实现跨页面通信。整个系统不依赖后端服务器，可以完全在浏览器端运行，同时保持了良好的性能和用户体验。 