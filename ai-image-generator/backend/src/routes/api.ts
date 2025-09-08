import express from 'express';
import authRoutes from './auth';

const router = express.Router();

// 路由注册
router.use('/auth', authRoutes);

// 简单的Hello World接口
router.get('/hello', (req, res) => {
  res.json({ message: 'Hello World from AI Image Generator API' });
});

export default router; 