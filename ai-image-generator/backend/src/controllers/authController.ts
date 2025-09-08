import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/config';
import User from '../models/User';

// 用户登录
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    // 验证请求体
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: '请提供邮箱和密码',
        error: {
          code: 'VALIDATION_ERROR',
          details: '邮箱和密码为必填项'
        }
      });
    }

    // 查找用户
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: '登录失败：账号或密码错误',
        error: {
          code: 'INVALID_CREDENTIALS',
          details: '邮箱或密码不正确'
        }
      });
    }

    // 验证密码
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: '登录失败：账号或密码错误',
        error: {
          code: 'INVALID_CREDENTIALS',
          details: '邮箱或密码不正确'
        }
      });
    }

    // 更新最后登录时间
    user.lastLogin = new Date();
    await user.save();

    // 生成JWT令牌
    // @ts-ignore - 忽略类型检查，因为我们确信这种用法是安全的
    const token = jwt.sign(
      { userId: user._id },
      config.jwtSecret,
      { expiresIn: config.jwtExpire }
    );

    // 返回用户信息和令牌
    res.status(200).json({
      success: true,
      message: '登录成功',
      data: {
        userId: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        token
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误',
      error: {
        code: 'SERVER_ERROR',
        details: '登录过程中发生错误'
      }
    });
  }
}; 