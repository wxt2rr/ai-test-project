import React, { ButtonHTMLAttributes } from 'react';
import AnimatedButton from './animate-ui/animated-button';
import { HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className,
  ...props
}) => {
  // 过滤掉onDrag和其他潜在冲突的属性
  const { onDrag, ...compatProps } = props as any;
  
  return (
    <AnimatedButton
      variant={variant}
      size={size}
      className={className}
      {...compatProps}
    >
      {children}
    </AnimatedButton>
  );
};

export default Button; 