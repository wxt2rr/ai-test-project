import React, { useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import Button from './Button';
import AnimatedBackground from './animate-ui/animated-background';
import { motion, AnimatePresence } from 'framer-motion';
import TypingText from './animate-ui/typing-text';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultView?: 'login' | 'signup';
}

const AuthModal: React.FC<AuthModalProps> = ({ 
  isOpen, 
  onClose, 
  defaultView = 'login' 
}) => {
  const [view, setView] = useState<'login' | 'signup'>(defaultView);

  const changeView = (newView: 'login' | 'signup') => {
    if (view === newView) return;
    setView(newView);
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-5xl transform overflow-hidden rounded-2xl bg-white text-left align-middle shadow-xl transition-all">
                <div className="absolute right-4 top-4 z-10">
                  <motion.button
                    type="button"
                    className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-500"
                    onClick={onClose}
                    whileHover={{ rotate: 90 }}
                    transition={{ type: "spring", stiffness: 400, damping: 10 }}
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </motion.button>
                </div>

                <div className="flex flex-col md:flex-row">
                  {/* Welcome Section with Animated Background */}
                  <AnimatedBackground 
                    className="md:w-1/2" 
                    variant="gradient" 
                    intensity="medium"
                  >
                    <div className="p-8 md:p-12 flex flex-col justify-center h-full">
                      <div className="max-w-md mx-auto">
                        <motion.h2 
                          className="text-3xl font-bold text-gray-900 mb-4"
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2, duration: 0.6 }}
                        >
                          欢迎使用 <span className="text-green-600">AI 图像生成器</span>
                        </motion.h2>
                        
                        <TypingText 
                          text="使用我们的智能图像生成技术，轻松创建高质量的视觉内容，激发您的创意潜能。" 
                          className="text-gray-600 mb-8 block"
                          speed={30}
                          delay={1000}
                        />
                        
                        <div className="space-y-3">
                          <motion.div 
                            className="flex items-center"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.4, duration: 0.5 }}
                            whileHover={{ x: 8 }}
                          >
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                              <span className="text-green-600 text-lg">1</span>
                            </div>
                            <div className="ml-4">
                              <p className="text-sm font-medium text-gray-900">创建账户仅需几秒钟</p>
                            </div>
                          </motion.div>
                          <motion.div 
                            className="flex items-center"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.6, duration: 0.5 }}
                            whileHover={{ x: 8 }}
                          >
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                              <span className="text-green-600 text-lg">2</span>
                            </div>
                            <div className="ml-4">
                              <p className="text-sm font-medium text-gray-900">免费试用高级功能</p>
                            </div>
                          </motion.div>
                          <motion.div 
                            className="flex items-center"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.8, duration: 0.5 }}
                            whileHover={{ x: 8 }}
                          >
                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                              <span className="text-green-600 text-lg">3</span>
                            </div>
                            <div className="ml-4">
                              <p className="text-sm font-medium text-gray-900">随时取消，无需承诺</p>
                            </div>
                          </motion.div>
                        </div>
                      </div>
                    </div>
                  </AnimatedBackground>

                  {/* Auth Forms */}
                  <div className="p-8 md:p-12 md:w-1/2">
                    <div className="max-w-md mx-auto">
                      <div className="flex border-b border-gray-200 mb-6">
                        <motion.button
                          className={`pb-4 px-4 text-sm font-medium ${
                            view === 'login'
                              ? 'text-green-600 border-b-2 border-green-600'
                              : 'text-gray-500 hover:text-gray-700'
                          }`}
                          onClick={() => changeView('login')}
                          whileHover={{ y: -2 }}
                          whileTap={{ y: 0 }}
                        >
                          登录
                        </motion.button>
                        <motion.button
                          className={`pb-4 px-4 text-sm font-medium ${
                            view === 'signup'
                              ? 'text-green-600 border-b-2 border-green-600'
                              : 'text-gray-500 hover:text-gray-700'
                          }`}
                          onClick={() => changeView('signup')}
                          whileHover={{ y: -2 }}
                          whileTap={{ y: 0 }}
                        >
                          注册
                        </motion.button>
                      </div>

                      <AnimatePresence mode="wait">
                        <motion.div
                          key={view}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2 }}
                        >
                          {view === 'login' ? (
                            <LoginForm onSuccess={onClose} />
                          ) : (
                            <SignupForm 
                              onSuccess={onClose} 
                              onLoginClick={() => changeView('login')} 
                            />
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default AuthModal; 