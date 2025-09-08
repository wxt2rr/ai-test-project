# CreatiCanvas - AI创意画布编辑器

基于 Excalidraw 和 AI 的智能创意画布编辑器，支持图像上传、绘图标注和 AI 驱动的图像生成。

## 功能特性

- 🎨 **完整绘图工具**：基于 Excalidraw 的专业绘图功能
- 🖼️ **图像上传**：拖拽上传，无缝集成到画布
- 🤖 **AI 图像生成**：选择元素后触发 AI 生成
- 💬 **AI 聊天助手**：右侧智能对话面板  
- ⚙️ **多模型配置**：支持配置多个 AI 模型
- 🔄 **实时协作**：基于 Excalidraw 的协作功能

## 快速开始

### 安装依赖
```bash
npm install
```

### 启动开发服务器
```bash
# 方式一：使用服务器管理脚本（推荐）
./scripts/server.sh start

# 方式二：使用 npm 命令
npm run server:start

# 方式三：直接启动
npm run dev
```

### 服务器管理命令
```bash
# 启动服务（自动处理端口占用）
./scripts/server.sh start

# 停止服务
./scripts/server.sh stop

# 重启服务
./scripts/server.sh restart

# 查看服务状态
./scripts/server.sh status

# 查看实时日志
./scripts/server.sh logs

# 手动清理端口占用
./scripts/server.sh cleanup

# 或使用 npm 命令
npm run server:start    # 启动
npm run server:stop     # 停止
npm run server:restart  # 重启
npm run server:status   # 状态
npm run server:logs     # 日志
npm run server:cleanup  # 清理端口
```

访问 [http://localhost:3000](http://localhost:3000) 开始使用。

### 构建生产版本
```bash
npm run build
npm start
```

## 使用指南

1. **上传图像**：直接拖拽图片到画布
2. **绘图标注**：使用左侧工具栏进行绘制
3. **AI 生成**：
   - 选择元素后点击右上角"AI生成"按钮
   - 或使用快捷键 `Cmd/Ctrl + G`
   - 在弹窗中输入提示词（可选）
4. **模型配置**：点击右上角"模型配置"添加 AI 模型
5. **AI 对话**：使用右侧聊天面板与 AI 交互

## 技术栈

- **前端框架**：Next.js 15 + React 18 + TypeScript
- **绘图引擎**：Excalidraw 0.18.0
- **状态管理**：Zustand
- **样式框架**：Tailwind CSS
- **AI 集成**：支持多种 AI 模型接口

## 项目结构

```
src/
├── app/                 # Next.js App Router
├── components/          # React 组件
│   ├── Canvas/         # 画布相关组件
│   ├── Chat/           # 聊天系统
│   └── Settings/       # 设置界面
├── stores/             # Zustand 状态管理
├── types/              # TypeScript 类型
└── hooks/              # 自定义 Hooks
```

## 开发状态

✅ 基础框架搭建完成
✅ Excalidraw 集成完成  
✅ 聊天系统完成
✅ 模型配置管理完成
⏳ AI 接口集成开发中
⏳ 功能测试和优化

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License