import express from 'express';
import { login } from '../controllers/authController';

const router = express.Router();

// 用户登录接口
router.post('/login', login);

export default router; 