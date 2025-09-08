import React from 'react';
import { 
  SparklesIcon, 
  RocketLaunchIcon, 
  PaintBrushIcon, 
  LightBulbIcon, 
  CloudArrowUpIcon, 
  LockClosedIcon 
} from '@heroicons/react/24/outline';

export interface FeatureCardProps {
  title: string;
  description: string;
  icon: string;
  className?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ 
  title, 
  description, 
  icon, 
  className = '' 
}) => {
  const getIcon = () => {
    switch (icon) {
      case 'sparkles':
        return <SparklesIcon className="w-8 h-8 text-green-600" />;
      case 'rocket':
        return <RocketLaunchIcon className="w-8 h-8 text-green-600" />;
      case 'brush':
        return <PaintBrushIcon className="w-8 h-8 text-green-600" />;
      case 'bulb':
        return <LightBulbIcon className="w-8 h-8 text-green-600" />;
      case 'cloud':
        return <CloudArrowUpIcon className="w-8 h-8 text-green-600" />;
      case 'lock':
        return <LockClosedIcon className="w-8 h-8 text-green-600" />;
      default:
        return <SparklesIcon className="w-8 h-8 text-green-600" />;
    }
  };

  return (
    <div className={`bg-white rounded-xl shadow-sm p-6 ${className}`}>
      <div className="mb-4">
        {getIcon()}
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500">{description}</p>
    </div>
  );
};

export default FeatureCard; 