'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import AuthExample from '../../components/AuthExample';
import SlideInView from '../../components/animate-ui/slide-in-view';

export default function AuthDemoPage() {
  // 淡入动画
  const fadeIn = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: {
        duration: 0.5
      }
    }
  };

  // 向上滑入动画
  const slideUp = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 30
      }
    }
  };

  return (
    <motion.div 
      className="min-h-screen flex flex-col"
      initial="hidden"
      animate="visible"
      variants={fadeIn}
    >
      <Navbar />
      <motion.main className="flex-grow flex items-center justify-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div 
            className="text-center mb-12"
            variants={slideUp}
          >
            <motion.h1 
              className="text-3xl font-bold text-gray-900 mb-4"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              登录注册弹窗演示
            </motion.h1>
            <motion.p 
              className="text-gray-600 max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.5 }}
            >
              点击下方按钮查看登录注册弹窗。这些弹窗采用了与落地页一致的设计风格和主题色。
            </motion.p>
          </motion.div>
          
          <SlideInView direction="up" duration="medium">
            <AuthExample />
          </SlideInView>
          
          <SlideInView direction="up" delay={0.3} duration="medium">
            <motion.div 
              className="mt-12 p-6 bg-gray-50 rounded-lg"
              whileHover={{ boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.05)" }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <h2 className="text-xl font-semibold text-gray-900 mb-4">使用说明</h2>
              <ul className="list-disc pl-5 space-y-2 text-gray-600">
                {[
                  '点击"登录"按钮打开登录界面',
                  '点击"注册"按钮打开注册界面',
                  '可以在弹窗内部切换登录和注册视图',
                  '支持社交媒体登录/注册选项',
                  '包含表单验证和错误提示'
                ].map((item, index) => (
                  <motion.li 
                    key={index}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + (index * 0.1) }}
                  >
                    {item}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </SlideInView>
        </div>
      </motion.main>
      <Footer />
    </motion.div>
  );
} 