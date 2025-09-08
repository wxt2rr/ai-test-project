import React, { useState } from 'react';
import Button from './Button';
import AuthModal from './AuthModal';

const AuthExample: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<'login' | 'signup'>('login');

  const openLogin = () => {
    setView('login');
    setIsOpen(true);
  };

  const openSignup = () => {
    setView('signup');
    setIsOpen(true);
  };

  return (
    <div className="py-8 text-center">
      <h2 className="text-xl font-semibold text-gray-900 mb-6">身份验证示例</h2>
      <div className="flex justify-center space-x-4">
        <Button onClick={openLogin}>登录</Button>
        <Button variant="secondary" onClick={openSignup}>注册</Button>
      </div>

      <AuthModal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        defaultView={view}
      />
    </div>
  );
};

export default AuthExample; 