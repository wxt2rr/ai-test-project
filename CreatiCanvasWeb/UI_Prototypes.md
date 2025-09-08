# Excalidraw AI Magic UI 原型图

## 1. 主界面布局

```mermaid
graph TD
    A[Excalidraw 画布] --> B[顶部工具栏]
    A --> C[左侧工具面板]
    A --> D[右侧属性面板]
    A --> E[底部状态栏]
    
    B --> B1[文件菜单]
    B --> B2[编辑菜单]
    B --> B3[视图菜单]
    B --> B4[AI配置按钮]
    B --> B5[帮助菜单]
    
    C --> C1[选择工具]
    C --> C2[矩形工具]
    C --> C3[椭圆工具]
    C --> C4[文本工具]
    C --> C5[AI魔法图片按钮]
    
    D --> D1[元素属性]
    D --> D2[样式设置]
    D --> D3[图层管理]
    
    E --> E1[坐标显示]
    E --> E2[缩放控制]
    E --> E3[AI状态指示器]
```

### 设计说明：
- **AI配置按钮**：位于顶部工具栏右侧，使用魔法棒图标
- **AI魔法图片按钮**：在左侧工具面板中，当元素被选中时显示
- **AI状态指示器**：在底部状态栏显示AI服务连接状态

### 颜色规范：
- **主色调**：#70b1ec（蓝色）
- **成功状态**：#4caf50（绿色）
- **错误状态**：#f44336（红色）
- **警告状态**：#ff9800（橙色）
- **加载状态**：#2196f3（蓝色）

## 2. AI 配置面板

```mermaid
graph TD
    A[AI配置Modal] --> B[Modal头部]
    A --> C[Modal内容区]
    A --> D[Modal底部]
    
    B --> B1[标题: AI模型配置]
    B --> B2[关闭按钮]
    
    C --> C1[配置列表区域]
    C --> C2[配置表单区域]
    
    C1 --> C11[配置列表标题]
    C1 --> C12[配置项1]
    C1 --> C13[配置项2]
    C1 --> C14[添加新配置按钮]
    
    C12 --> C121[配置名称]
    C12 --> C122[编辑按钮]
    C12 --> C123[删除按钮]
    
    C2 --> C21[表单标题]
    C2 --> C22[配置名称输入框]
    C2 --> C23[API端点URL输入框]
    C2 --> C24[API密钥密码框]
    C2 --> C25[自定义参数文本区]
    C2 --> C26[安全警告提示]
    
    D --> D1[取消按钮]
    D --> D2[保存按钮]
```

### 设计规范：
- **Modal尺寸**：宽度800px，高度600px
- **配置列表**：占据左侧30%宽度
- **配置表单**：占据右侧70%宽度
- **输入验证**：
  - 配置名称：必填，最大50字符
  - API端点：必填，必须是有效的HTTPS URL
  - API密钥：必填，密码类型输入框
  - 自定义参数：可选，JSON格式验证

### 安全警告提示：
```
⚠️ 安全警告：您的API密钥将存储在浏览器本地。
请确保您没有安装不受信任的浏览器扩展，并了解相关的安全风险。
```

## 3. 魔法图片功能界面

```mermaid
graph TD
    A[画布选区] --> B[上下文菜单]
    A --> C[加载遮罩层]
    
    B --> B1[复制]
    B --> B2[剪切]
    B --> B3[删除]
    B --> B4[AI魔法图片]
    B --> B5[组合]
    
    B4 --> B41[魔法图片图标]
    B4 --> B42[魔法图片文字]
    
    C --> C1[半透明遮罩]
    C --> C2[加载动画]
    C --> C3[加载文字: 正在生成AI图片...]
```

### 交互流程：
1. 用户使用选择工具选中一个或多个元素
2. 右键点击选区，显示上下文菜单
3. 点击"AI魔法图片"选项
4. 选区上显示加载遮罩层和动画
5. 客户端处理图像并发送API请求
6. 成功后在画布上添加新生成的图片元素

### 加载状态设计：
- **遮罩层**：半透明黑色背景，透明度60%
- **加载动画**：旋转的魔法棒图标
- **加载文字**：使用主色调#70b1ec

## 4. 错误提示Toast

```mermaid
graph TD
    A[Toast通知] --> B[Toast内容区]
    A --> C[关闭按钮]
    
    B --> B1[错误图标]
    B --> B2[错误标题: AI生成失败]
    B --> B3[错误详情: API密钥无效或服务不可用]
    
    C --> C1[X关闭图标]
```

### Toast规范：
- **显示位置**：屏幕右上角
- **自动消失**：5秒后自动消失
- **手动关闭**：点击X按钮可立即关闭
- **错误类型**：
  - 网络错误
  - API密钥错误
  - 服务端错误
  - 图像处理错误

### 错误提示样式：
- **背景色**：#ffebee（浅红色）
- **边框色**：#f44336（红色）
- **文字色**：#b71c1c（深红色）
- **图标色**：#f44336（红色）

## 5. 响应式设计考虑

### 桌面端：
- 完整的侧边栏和顶部工具栏
- Modal弹窗居中显示
- Toast通知显示在右上角

### 移动端：
- 顶部工具栏精简显示
- 侧边栏折叠为底部抽屉
- Modal弹窗全屏显示
- Toast通知显示在屏幕顶部

### 平板端：
- 适中的界面元素尺寸
- 侧边栏可折叠
- Modal弹窗适当缩小

## 6. 技术实现要点

### 6.1 主界面集成

使用 Excalidraw 的组件 API 集成 AI 功能：

```jsx
import { Excalidraw, MainMenu, Footer } from "@excalidraw/excalidraw";

function App() {
  return (
    <div style={{ height: "100vh" }}>
      <Excalidraw>
        <MainMenu>
          <MainMenu.ItemCustom>
            <button onClick={() => openAIConfigModal()}>
              AI 配置
            </button>
          </MainMenu.ItemCustom>
        </MainMenu>
        <Footer>
          <div>AI 状态: 已连接</div>
        </Footer>
      </Excalidraw>
    </div>
  );
}
```

### 6.2 上下文菜单扩展

通过 Excalidraw 的 Context Menu API 添加自定义功能：

```jsx
// 在组件中监听选区变化
const [selectedElements, setSelectedElements] = useState([]);

// 当选区变化时更新状态
useEffect(() => {
  if (excalidrawAPI) {
    const handleSelectionChange = () => {
      const elements = excalidrawAPI.getSceneElements();
      const selected = elements.filter(el => el.id in excalidrawAPI.getAppState().selectedElementIds);
      setSelectedElements(selected);
    };
    
    // 监听选区变化事件
    excalidrawAPI.on("selectionChange", handleSelectionChange);
  }
}, [excalidrawAPI]);

// 在上下文菜单中添加自定义项
const renderContextMenu = () => {
  if (selectedElements.length > 0) {
    return (
      <button onClick={handleMagicImage}>
        <MagicWandIcon /> AI 魔法图片
      </button>
    );
  }
  return null;
};
```

### 6.3 Modal 弹窗实现

使用 React 状态管理 Modal 的显示/隐藏：

```jsx
const [isAIConfigModalOpen, setIsAIConfigModalOpen] = useState(false);

const openAIConfigModal = () => {
  setIsAIConfigModalOpen(true);
};

const closeAIConfigModal = () => {
  setIsAIConfigModalOpen(false);
};

// 在渲染中使用
{isAIConfigModalOpen && (
  <AIConfigModal onClose={closeAIConfigModal} />
)}
```

### 6.4 Toast 通知系统

实现全局 Toast 通知组件：

```jsx
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);
    
    return () => clearTimeout(timer);
  }, [onClose]);
  
  return (
    <div className={`toast toast-${type}`}>
      <div className="toast-content">
        <ErrorIcon />
        <div>
          <div className="toast-title">AI 生成失败</div>
          <div className="toast-message">{message}</div>
        </div>
      </div>
      <button onClick={onClose} className="toast-close">
        ×
      </button>
    </div>
  );
};
```

### 6.5 本地存储管理

使用 localStorage 管理 AI 配置：

```jsx
// 保存配置
const saveAIConfig = (config) => {
  const configs = JSON.parse(localStorage.getItem('aiConfigs') || '[]');
  configs.push(config);
  localStorage.setItem('aiConfigs', JSON.stringify(configs));
};

// 获取配置
const getAIConfigs = () => {
  return JSON.parse(localStorage.getItem('aiConfigs') || '[]');
};

// 删除配置
const deleteAIConfig = (configName) => {
  const configs = JSON.parse(localStorage.getItem('aiConfigs') || '[]');
  const updatedConfigs = configs.filter(config => config.name !== configName);
  localStorage.setItem('aiConfigs', JSON.stringify(updatedConfigs));
};
```