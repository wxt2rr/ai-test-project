import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { config } from './config/config';
import apiRoutes from './routes/api';

const app = express();

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 连接MongoDB数据库
mongoose.connect(config.database.uri)
  .then(() => {
    console.log('MongoDB 连接成功');
  })
  .catch((err) => {
    console.error('MongoDB 连接失败:', err);
    process.exit(1);
  });

// 路由
app.use('/api', apiRoutes);

// 根路由
app.get('/', (req, res) => {
  res.json({ message: 'AI 图像生成器 API' });
});

// 启动服务器
const PORT = config.port;
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
}); 