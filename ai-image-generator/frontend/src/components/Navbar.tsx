import React, { useState } from 'react';
import Link from 'next/link';
import Button from './Button';
import { SparklesIcon, Bars3Icon } from '@heroicons/react/24/outline';
import AuthModal from './AuthModal';

const Navbar: React.FC = () => {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authView, setAuthView] = useState<'login' | 'signup'>('login');

  const openLogin = () => {
    setAuthView('login');
    setIsAuthModalOpen(true);
  };

  const openSignup = () => {
    setAuthView('signup');
    setIsAuthModalOpen(true);
  };

  return (
    <header className="w-full bg-white/95 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand Name */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <SparklesIcon className="w-8 h-8 text-[#b9fb62]" />
              <span className="text-xl font-bold text-gray-900">AI 图像生成器</span>
            </Link>
          </div>
          
          {/* Navigation Menu */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/generate" className="text-gray-600 hover:text-gray-900 font-medium">
              生成图像
            </Link>
            <Link href="/gallery" className="text-gray-600 hover:text-gray-900 font-medium">
              作品展示
            </Link>
            <Link href="/pricing" className="text-gray-600 hover:text-gray-900 font-medium">
              价格
            </Link>
            <Link href="/help" className="text-gray-600 hover:text-gray-900 font-medium">
              帮助中心
            </Link>
          </nav>
          
          {/* Auth Buttons */}
          <div className="flex items-center space-x-4">
            <button
              className="hidden md:inline-block text-gray-600 hover:text-gray-900 font-medium"
              onClick={openLogin}
            >
              登录
            </button>
            <Button 
              variant="primary" 
              size="sm" 
              className="hidden md:inline-flex"
              onClick={openSignup}
            >
              开始创作
            </Button>
            
            {/* Mobile Menu Button */}
            <button className="md:hidden rounded-md p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-600">
              <Bars3Icon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        defaultView={authView}
      />
    </header>
  );
}

export default Navbar; 