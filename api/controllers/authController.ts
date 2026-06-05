
import { Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../config/database';
import { generateToken, AuthRequest } from '../middleware/auth';
import { LoginRequest, LoginResponse, ApiResponse } from '../../shared';

export const login = async (req: AuthRequest, res: Response) => {
  try {
    const { username, password }: LoginRequest = req.body;

    const user = await prisma.user.findUnique({
      where: { username }
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: '用户名或密码错误'
      });
    }

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: '用户名或密码错误'
      });
    }

    const token = generateToken({
      id: user.id,
      username: user.username,
      role: user.role as any,
      name: user.name
    });

    const response: LoginResponse = {
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role as any,
        name: user.name,
        createdAt: user.createdAt
      }
    };

    res.json({
      success: true,
      data: response
    } as ApiResponse<LoginResponse>);
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: '登录失败，请稍后重试'
    });
  }
};

export const logout = async (req: AuthRequest, res: Response) => {
  res.json({
    success: true,
    message: '登出成功'
  });
};

export const getCurrentUser = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: '未认证'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: '用户不存在'
      });
    }

    res.json({
      success: true,
      data: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        name: user.name,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      error: '获取用户信息失败'
    });
  }
};

