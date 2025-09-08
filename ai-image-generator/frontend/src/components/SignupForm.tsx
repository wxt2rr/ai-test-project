import React, { useState } from 'react';
import Button from './Button';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import SlideInView from './animate-ui/slide-in-view';
import { motion } from 'framer-motion';

interface SignupFormProps {
  onSuccess: () => void;
  onLoginClick: () => void;
}

const SignupForm: React.FC<SignupFormProps> = ({ onSuccess, onLoginClick }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('请填写所有必填字段');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // 这里应该调用实际的注册 API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // 模拟注册成功
      onSuccess();
    } catch (err) {
      setError('注册失败，请稍后再试');
      console.error('Signup error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <SlideInView direction="down" delay={0.2}>
        <h3 className="text-xl font-semibold text-gray-900 mb-6">创建您的账户</h3>
        <p className="text-gray-600 text-sm mb-6">欢迎！请填写以下信息完成注册。</p>
      </SlideInView>
      
      {error && (
        <motion.div 
          className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
        >
          {error}
        </motion.div>
      )}

      <form 
        onSubmit={handleSubmit} 
        className="space-y-5"
      >
        <SlideInView direction="right" delay={0.3}>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName" className="block text-sm font-medium text-gray-700 mb-1">
                姓 <span className="text-gray-400 text-xs">(可选)</span>
              </label>
              <motion.input
                id="firstName"
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="姓"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                whileFocus={{ 
                  boxShadow: '0 0 0 3px rgba(185, 251, 98, 0.3)',
                  borderColor: '#b9fb62' 
                }}
              />
            </div>
            <div>
              <label htmlFor="lastName" className="block text-sm font-medium text-gray-700 mb-1">
                名 <span className="text-gray-400 text-xs">(可选)</span>
              </label>
              <motion.input
                id="lastName"
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="名"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                whileFocus={{ 
                  boxShadow: '0 0 0 3px rgba(185, 251, 98, 0.3)',
                  borderColor: '#b9fb62' 
                }}
              />
            </div>
          </div>
        </SlideInView>

        <SlideInView direction="left" delay={0.4}>
          <div>
            <label htmlFor="signupEmail" className="block text-sm font-medium text-gray-700 mb-1">
              电子邮箱
            </label>
            <motion.input
              id="signupEmail"
              type="email"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              whileFocus={{ 
                boxShadow: '0 0 0 3px rgba(185, 251, 98, 0.3)',
                borderColor: '#b9fb62' 
              }}
              required
            />
          </div>
        </SlideInView>

        <SlideInView direction="right" delay={0.5}>
          <div>
            <label htmlFor="signupPassword" className="block text-sm font-medium text-gray-700 mb-1">
              密码
            </label>
            <div className="relative">
              <motion.input
                id="signupPassword"
                type={showPassword ? 'text' : 'password'}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent pr-10"
                placeholder="请设置密码"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                whileFocus={{ 
                  boxShadow: '0 0 0 3px rgba(185, 251, 98, 0.3)',
                  borderColor: '#b9fb62' 
                }}
                required
              />
              <motion.button
                type="button"
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setShowPassword(!showPassword)}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {showPassword ? (
                  <EyeSlashIcon className="h-5 w-5 text-gray-400" />
                ) : (
                  <EyeIcon className="h-5 w-5 text-gray-400" />
                )}
              </motion.button>
            </div>
            <p className="mt-1 text-xs text-gray-500">
              密码至少包含8个字符，建议包含数字和特殊字符
            </p>
          </div>
        </SlideInView>

        <SlideInView direction="up" delay={0.6}>
          <div className="pt-2">
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? '注册中...' : '注册'}
            </Button>
          </div>
        </SlideInView>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white text-gray-500">或使用</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <SlideInView direction="right" delay={0.7}>
            <motion.button
              type="button"
              className="flex items-center justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 w-full"
              onClick={() => {/* 实现 GitHub 注册 */}}
              whileHover={{ 
                y: -2, 
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)' 
              }}
              whileTap={{ scale: 0.98 }}
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              GitHub
            </motion.button>
          </SlideInView>
          
          <SlideInView direction="left" delay={0.8}>
            <motion.button
              type="button"
              className="flex items-center justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 w-full"
              onClick={() => {/* 实现谷歌注册 */}}
              whileHover={{ 
                y: -2, 
                boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)' 
              }}
              whileTap={{ scale: 0.98 }}
            >
              <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                <path d="M12.24 10.285V14.4h6.806c-.275 1.765-2.056 5.174-6.806 5.174-4.095 0-7.439-3.389-7.439-7.574s3.345-7.574 7.439-7.574c2.33 0 3.891.989 4.785 1.849l3.254-3.138C18.189 1.186 15.479 0 12.24 0c-6.635 0-12 5.365-12 12s5.365 12 12 12c6.926 0 11.52-4.869 11.52-11.726 0-.788-.085-1.39-.189-1.989H12.24z" fill="#4285F4" />
                <path d="M0 0h24v24H0z" fill="none" />
              </svg>
              Google
            </motion.button>
          </SlideInView>
        </div>

        <SlideInView direction="up" delay={0.9}>
          <p className="text-center text-sm text-gray-600 mt-6">
            已有账户?{' '}
            <motion.button 
              type="button" 
              className="text-green-600 hover:text-green-700 font-medium"
              onClick={onLoginClick}
              whileHover={{ 
                y: -1, 
                textDecoration: 'underline' 
              }}
            >
              点击登录
            </motion.button>
          </p>
        </SlideInView>
      </form>
    </div>
  );
};

export default SignupForm; 