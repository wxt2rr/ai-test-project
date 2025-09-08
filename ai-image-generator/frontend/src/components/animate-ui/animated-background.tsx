import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface AnimatedBackgroundProps {
  children?: React.ReactNode;
  className?: string;
  variant?: 'gradient' | 'particles' | 'waves';
  intensity?: 'low' | 'medium' | 'high';
  color1?: string;
  color2?: string;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  speed: number;
  opacity: number;
  color: string;
}

const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({
  children,
  className = '',
  variant = 'gradient',
  intensity = 'medium',
  color1 = '#b9fb62',
  color2 = '#f6ffed',
}) => {
  const [particles, setParticles] = useState<Particle[]>([]);
  
  // 生成粒子
  useEffect(() => {
    if (variant !== 'particles') return;
    
    const particleCount = {
      low: 15,
      medium: 30,
      high: 50,
    }[intensity];
    
    const newParticles: Particle[] = [];
    
    for (let i = 0; i < particleCount; i++) {
      newParticles.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 10 + 5,
        speed: (Math.random() * 10 + 5) * (Math.random() > 0.5 ? 1 : -1),
        opacity: Math.random() * 0.6 + 0.2,
        color: Math.random() > 0.5 ? color1 : color2,
      });
    }
    
    setParticles(newParticles);
  }, [variant, intensity, color1, color2]);
  
  // 渐变背景
  const renderGradient = () => {
    const intensityValues = {
      low: 10,
      medium: 20,
      high: 30,
    };
    
    const animationSpeed = {
      low: 25,
      medium: 15,
      high: 10,
    };
    
    return (
      <motion.div 
        className="absolute inset-0 z-0 bg-gradient-to-br"
        style={{
          backgroundImage: `linear-gradient(45deg, ${color1}, ${color2})`,
          backgroundSize: '400% 400%',
        }}
        animate={{
          backgroundPosition: [
            '0% 0%',
            '100% 0%',
            '100% 100%',
            '0% 100%',
            '0% 0%',
          ],
        }}
        transition={{
          duration: animationSpeed[intensity],
          ease: 'linear',
          repeat: Infinity,
        }}
      />
    );
  };
  
  // 粒子背景
  const renderParticles = () => {
    return (
      <div className="absolute inset-0 z-0 overflow-hidden">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: particle.color,
              opacity: particle.opacity,
            }}
            animate={{
              x: [`${particle.x}%`, `${(particle.x + particle.speed) % 100}%`],
              y: [`${particle.y}%`, `${(particle.y + particle.speed / 2) % 100}%`],
            }}
            transition={{
              duration: 10,
              ease: 'linear',
              repeat: Infinity,
              repeatType: 'reverse',
            }}
          />
        ))}
      </div>
    );
  };
  
  // 波浪背景
  const renderWaves = () => {
    const waveCount = {
      low: 2,
      medium: 3,
      high: 5,
    }[intensity];
    
    const waves = Array.from({ length: waveCount }).map((_, i) => {
      const baseDelay = i * 0.5;
      const baseDuration = 10 - i;
      
      return (
        <motion.div
          key={i}
          className="absolute bottom-0 left-0 right-0 h-20 origin-bottom"
          style={{
            backgroundColor: i % 2 === 0 ? color1 : color2,
            opacity: 0.1 + (i * 0.05),
            borderTopLeftRadius: '50%',
            borderTopRightRadius: '50%',
          }}
          initial={{ scaleY: 0.8 }}
          animate={{ 
            scaleY: [0.8, 1.2, 0.8],
            scaleX: [1, 1.1, 1],
          }}
          transition={{
            duration: baseDuration,
            delay: baseDelay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      );
    });
    
    return <div className="absolute inset-0 z-0 overflow-hidden">{waves}</div>;
  };

  let backgroundContent;
  switch (variant) {
    case 'gradient':
      backgroundContent = renderGradient();
      break;
    case 'particles':
      backgroundContent = renderParticles();
      break;
    case 'waves':
      backgroundContent = renderWaves();
      break;
    default:
      backgroundContent = renderGradient();
  }

  return (
    <div className={`relative ${className}`}>
      {backgroundContent}
      <div className="relative z-10">{children}</div>
    </div>
  );
};

export default AnimatedBackground; 