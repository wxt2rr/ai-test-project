import React, { useState, useEffect } from 'react';
import { motion, useAnimation, AnimationControls } from 'framer-motion';

interface TypingTextProps {
  text: string;
  className?: string;
  speed?: number;
  delay?: number;
  cursor?: boolean;
  cursorStyle?: string;
  repeat?: boolean;
  repeatDelay?: number;
  onComplete?: () => void;
}

const TypingText: React.FC<TypingTextProps> = ({
  text,
  className = '',
  speed = 50,
  delay = 0,
  cursor = true,
  cursorStyle = '|',
  repeat = false,
  repeatDelay = 2000,
  onComplete
}) => {
  const [displayText, setDisplayText] = useState('');
  const [cursorVisible, setCursorVisible] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const controls = useAnimation();

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    let interval: NodeJS.Timeout;
    
    // 启动延迟
    timeout = setTimeout(() => {
      setIsTyping(true);
      let i = 0;
      
      // 打字机效果
      interval = setInterval(() => {
        setDisplayText(text.substring(0, i + 1));
        i++;
        
        // 打字完成
        if (i >= text.length) {
          clearInterval(interval);
          setIsTyping(false);
          
          if (onComplete) {
            onComplete();
          }
          
          // 如果需要重复
          if (repeat) {
            timeout = setTimeout(() => {
              setDisplayText('');
              setIsTyping(true);
              i = 0;
              
              // 重新开始打字
              interval = setInterval(() => {
                setDisplayText(text.substring(0, i + 1));
                i++;
                
                if (i >= text.length) {
                  clearInterval(interval);
                  setIsTyping(false);
                  
                  if (onComplete) {
                    onComplete();
                  }
                }
              }, speed);
            }, repeatDelay);
          }
        }
      }, speed);
    }, delay);
    
    // 光标闪烁
    if (cursor) {
      const cursorInterval = setInterval(() => {
        setCursorVisible(prev => !prev);
      }, 400);
      
      return () => {
        clearInterval(cursorInterval);
        clearInterval(interval);
        clearTimeout(timeout);
      };
    }
    
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [text, speed, delay, repeat, repeatDelay, onComplete, cursor]);

  return (
    <span className={className}>
      {displayText}
      {cursor && (
        <motion.span
          initial={{ opacity: 1 }}
          animate={{ opacity: cursorVisible ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="inline-block"
        >
          {cursorStyle}
        </motion.span>
      )}
    </span>
  );
};

export default TypingText; 