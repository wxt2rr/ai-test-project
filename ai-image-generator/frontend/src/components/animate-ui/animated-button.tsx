import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { twMerge } from 'tailwind-merge';

type ButtonVariant = 'primary' | 'secondary' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface AnimatedButtonProps extends Omit<HTMLMotionProps<"button">, "size"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

const defaultVariants = {
  initial: { scale: 1 },
  hover: { 
    scale: 1.05, 
    y: -2,
    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
    transition: { 
      type: 'spring', 
      stiffness: 400, 
      damping: 10 
    } 
  },
  tap: { 
    scale: 0.98,
    transition: { 
      type: 'spring', 
      stiffness: 400, 
      damping: 15 
    } 
  }
};

const AnimatedButton: React.FC<AnimatedButtonProps> = ({
  variant = 'primary',
  size = 'md',
  children,
  className,
  whileHover,
  whileTap,
  initial,
  animate,
  exit,
  ...props
}) => {
  const baseClasses = 'inline-flex items-center justify-center rounded-full font-medium';
  
  const variantClasses = {
    primary: 'bg-[#b9fb62] hover:bg-[#a5e450] text-gray-800',
    secondary: 'bg-white hover:bg-gray-50 text-gray-800 border border-gray-200',
    outline: 'bg-transparent hover:bg-[#f6ffed] text-[#85c139] border border-[#b9fb62]',
  };
  
  const sizeClasses = {
    sm: 'px-4 py-1.5 text-sm',
    md: 'px-6 py-2.5 text-base',
    lg: 'px-8 py-3 text-lg',
  };
  
  const combinedClasses = twMerge(
    baseClasses,
    variantClasses[variant],
    sizeClasses[size],
    className
  );
  
  return (
    <motion.button 
      className={combinedClasses}
      initial={initial || defaultVariants.initial}
      whileHover={whileHover || defaultVariants.hover}
      whileTap={whileTap || defaultVariants.tap}
      animate={animate}
      exit={exit}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default AnimatedButton; 