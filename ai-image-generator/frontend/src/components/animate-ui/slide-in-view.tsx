import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, Variants, HTMLMotionProps } from 'framer-motion';

type Direction = 'up' | 'down' | 'left' | 'right' | 'none';
type Duration = 'fast' | 'medium' | 'slow';

interface SlideInViewProps extends Omit<HTMLMotionProps<"div">, "initial" | "animate" | "exit" | "transition"> {
  children: React.ReactNode;
  direction?: Direction;
  duration?: Duration;
  delay?: number;
  className?: string;
  once?: boolean;
  threshold?: number;
}

const getDirectionTransform = (direction: Direction) => {
  switch (direction) {
    case 'up':
      return { y: 50 };
    case 'down':
      return { y: -50 };
    case 'left':
      return { x: 50 };
    case 'right':
      return { x: -50 };
    case 'none':
      return { scale: 0.95 };
    default:
      return { y: 50 };
  }
};

const getDurationValue = (duration: Duration) => {
  switch (duration) {
    case 'fast':
      return 0.4;
    case 'medium':
      return 0.7;
    case 'slow':
      return 1;
    default:
      return 0.7;
  }
};

const SlideInView: React.FC<SlideInViewProps> = ({
  children,
  direction = 'up',
  duration = 'medium',
  delay = 0,
  className = '',
  once = true,
  threshold = 0.1,
  ...props
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { 
    once, 
    amount: threshold 
  });

  const variants: Variants = {
    hidden: {
      opacity: 0,
      ...getDirectionTransform(direction),
    },
    visible: {
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: {
        duration: getDurationValue(duration),
        delay,
        ease: [0.215, 0.61, 0.355, 1] // Cubic bezier for smooth movement
      }
    }
  };

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={variants}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default SlideInView; 