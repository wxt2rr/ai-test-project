# AI 图像生成器后端 API

## 项目结构

```
backend/
├── src/
│   ├── controllers/  # 控制器逻辑
│   ├── models/       # 数据模型目录
│   ├── routes/       # API路由目录
│   ├── middleware/   # 中间件目录
│   ├── config/       # 配置文件
│   └── server.ts     # 主服务器文件
├── dist/             # 编译后的JavaScript文件
├── .env.example      # 环境变量示例
├── tsconfig.json     # TypeScript配置
├── package.json      # 项目依赖
└── README.md         # 项目说明
```

## 安装和运行

### 安装依赖

```bash
npm install
```

### 环境配置

复制`.env.example`文件并重命名为`.env`，根据需要修改配置：

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-image-generator
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRE=7d
```

### 开发模式

```bash
npm run dev
```

### 构建项目

```bash
npm run build
```

### 生产模式运行

```bash
npm start
```

## API文档

详细的API接口文档请查看项目根目录下的 [docs/api-docs.md](../docs/api-docs.md)

## 技术栈

- Node.js + Express - Web服务器框架
- TypeScript - 类型安全的JavaScript超集
- MongoDB + Mongoose - 数据库及ORM
- JWT - 身份验证
- Jest - 单元测试（待添加）

## 主要功能

- 用户注册和登录
- 社交媒体登录（Google, GitHub）
- 图像生成
- 我的作品管理
- 用户信息管理 