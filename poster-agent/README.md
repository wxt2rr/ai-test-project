# PosterAgent - Java海报设计工具类Agent系统

基于OpenManus项目设计理念，使用Java实现的智能海报设计Agent系统。该系统具备自动化海报设计能力，支持多种设计风格和模板，能够根据用户需求生成高质量的海报作品。

## 🚀 核心特性

- **智能海报生成**: 基于用户自然语言描述自动生成海报
- **画布编辑器**: 完整的画布编辑功能，支持图层、元素管理
- **JSON格式输出**: 标准化的JSON格式，便于前端Canvas渲染
- **二次编辑功能**: 用户可对生成的海报进行二次编辑
- **多风格支持**: 现代简约、复古怀旧、商务专业、创意艺术等风格
- **工具链集成**: 图像生成、布局设计、配色方案等专业工具

## 🏗️ 技术架构

### 核心技术栈
- **Java 21**: 现代化Java技术栈
- **Spring Boot 3.x**: 企业级应用框架
- **OpenAI GPT-4**: 主要LLM集成
- **H2 Database**: 嵌入式数据库
- **Redis**: 缓存和会话管理

### 模块结构
```
PosterAgent/
├── agent/           # Agent核心模块
├── tool/            # 工具集合
├── llm/             # LLM集成
├── design/          # 设计引擎
├── canvas/          # 画布编辑器
├── config/          # 配置管理
├── model/           # 数据模型
└── util/            # 工具类
```

## 📦 快速开始

### 环境要求
- Java 21+
- Maven 3.6+
- Redis (可选)

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd poster-agent
```

2. **配置环境变量**
```bash
export OPENAI_API_KEY="your-openai-api-key"
export JWT_SECRET="your-jwt-secret"
```

3. **编译项目**
```bash
mvn clean compile
```

4. **运行应用**
```bash
mvn spring-boot:run
```

5. **访问应用**
- 应用地址: http://localhost:8080/api
- H2数据库控制台: http://localhost:8080/api/h2-console
- 健康检查: http://localhost:8080/api/actuator/health

## 🎨 API使用

### 生成海报
```bash
curl -X POST http://localhost:8080/api/v1/posters/generate \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "Create a modern business poster for a tech conference"
  }'
```

### 获取Agent信息
```bash
curl http://localhost:8080/api/v1/posters/agent/info
```

### 健康检查
```bash
curl http://localhost:8080/api/v1/posters/health
```

## 🔧 配置说明

### 主要配置项
```yaml
poster-agent:
  llm:
    model: gpt-4o
    api-key: ${OPENAI_API_KEY}
    max-tokens: 4096
    temperature: 0.0
  
  design:
    default-style: modern
    default-width: 1920
    default-height: 1080
  
  canvas:
    max-layers: 50
    max-elements: 1000
    enable-history: true
```

## 🧪 测试

### 运行测试
```bash
mvn test
```

### 集成测试
```bash
mvn verify
```

## 📊 监控

### 监控端点
- 健康检查: `/actuator/health`
- 应用信息: `/actuator/info`
- 指标数据: `/actuator/metrics`
- Prometheus: `/actuator/prometheus`

### 日志
- 日志文件: `logs/poster-agent.log`
- 日志级别: DEBUG (开发环境)

## 🔒 安全

### 认证授权
- JWT Token认证
- API访问控制
- 内容安全策略

### 数据安全
- 用户数据加密
- 敏感信息脱敏
- 访问权限控制

## 🚀 部署

### Docker部署
```bash
# 构建镜像
docker build -t poster-agent .

# 运行容器
docker run -p 8080:8080 \
  -e OPENAI_API_KEY=your-key \
  -e JWT_SECRET=your-secret \
  poster-agent
```

### Kubernetes部署
```bash
kubectl apply -f k8s/
```

## 🤝 贡献指南

1. Fork项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开Pull Request

## 📝 开发计划

### 第一阶段 (MVP) ✅
- [x] 基础Agent框架
- [x] 核心工具实现
- [x] 简单海报生成
- [x] 基础画布编辑器

### 第二阶段 (增强)
- [ ] 高级设计功能
- [ ] 模板系统
- [ ] 用户界面
- [ ] 完整画布编辑功能

### 第三阶段 (完善)
- [ ] 性能优化
- [ ] 安全加固
- [ ] 部署优化
- [ ] 前端集成完善

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🙏 致谢

- 感谢 [OpenManus](https://github.com/FoundationAgents/OpenManus) 项目提供的设计理念
- 感谢所有贡献者的支持

## 📞 联系我们

- 项目主页: [GitHub Repository]
- 问题反馈: [Issues]
- 邮箱: [your-email@example.com]

---

**PosterAgent** - 让海报设计更简单、更智能！ 🎨✨ 