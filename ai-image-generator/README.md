# AI 图像生成器

这是一个基于Next.js和Node.js的AI图像生成应用。

## 技术栈

### 前端
- Next.js
- TypeScript
- Tailwind CSS
- ShadCN UI组件

### 后端
- Node.js
- Express
- TypeScript
- MySQL

## 项目结构

```
ai-image-generator/
├── frontend/         # Next.js前端应用
├── backend/          # Node.js后端API
└── README.md
```

## 快速开始

### 后端设置

1. 进入后端目录
   ```bash
   cd backend
   ```

2. 安装依赖
   ```bash
   npm install
   ```

3. 创建.env文件并配置数据库连接

4. 启动开发服务器
   ```bash
   npm run dev
   ```

### 前端设置

1. 进入前端目录
   ```bash
   cd frontend
   ```

2. 安装依赖
   ```bash
   npm install
   ```

3. 启动开发服务器
   ```bash
   npm run dev
   ```

## 功能

- 简单的Hello World示例
- 更多功能即将上线...

## 许可证

MIT 

## 后端项目结构

```
ai-image-generator/
├── backend/
│   ├── src/
│   │   ├── models/      # 数据模型
│   │   │   └── User.js  # 用户模型
│   │   │   └── auth.js  # 认证相关路由
│   │   └── middleware/  # 中间件
│   │   └── server.js    # 主服务器文件
│   └── package.json     # 项目依赖
└── README.md            # 项目说明
``` 