import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User, { IUser } from '../models/User';
import { config } from '../config/config';

// 扩展Express请求类型
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

// JWT令牌接口
interface TokenPayload {
  userId: string;
}

export default async (req: Request, res: Response, next: NextFunction) => {
  try {
    // 获取认证头
    const authHeader = req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: '未授权',
        error: {
          code: 'UNAUTHORIZED',
          details: '需要认证令牌'
        }
      });
    }

    // 提取令牌
    const token = authHeader.split(' ')[1];

    // 验证令牌
    const decoded = jwt.verify(token, config.jwtSecret) as TokenPayload;

    // 查找用户
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '未授权',
        error: {
          code: 'UNAUTHORIZED',
          details: '用户不存在'
        }
      });
    }

    // 将用户添加到请求对象
    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(401).json({
      success: false,
      message: '未授权',
      error: {
        code: 'UNAUTHORIZED',
        details: '令牌无效或已过期'
      }
    });
  }
}; 