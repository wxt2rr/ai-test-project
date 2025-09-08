'use client';

import { useState, useCallback, useEffect } from 'react';

interface ResizableDividerProps {
  onResize: (width: number) => void;
  minWidth?: number;
  maxWidth?: number;
  defaultWidth?: number;
  className?: string;
}

export default function ResizableDivider({ 
  onResize, 
  minWidth = 280, 
  maxWidth = 600, 
  defaultWidth = 320,
  className = "" 
}: ResizableDividerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [currentWidth, setCurrentWidth] = useState(defaultWidth);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDragging) return;
    
    // 计算新宽度（从右边界向左的距离）
    const newWidth = window.innerWidth - e.clientX;
    const clampedWidth = Math.min(maxWidth, Math.max(minWidth, newWidth));
    
    setCurrentWidth(clampedWidth);
    onResize(clampedWidth);
  }, [isDragging, minWidth, maxWidth, onResize]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // 初始化时设置默认宽度
  useEffect(() => {
    onResize(defaultWidth);
  }, [defaultWidth, onResize]);

  return (
    <div 
      className={`w-1 bg-gray-200 hover:bg-blue-400 cursor-col-resize transition-colors flex-shrink-0 relative ${className}`}
      onMouseDown={handleMouseDown}
    >
      {/* 拖拽指示器 */}
      <div className="absolute inset-y-0 -left-1 -right-1 flex items-center justify-center">
        <div className={`w-3 h-8 bg-gray-300 rounded-sm transition-colors ${
          isDragging ? 'bg-blue-500' : 'hover:bg-gray-400'
        }`}>
          <div className="w-full h-full flex items-center justify-center">
            <div className="w-0.5 h-4 bg-white opacity-60"></div>
          </div>
        </div>
      </div>
      
      {/* 拖拽时的半透明遮罩 */}
      {isDragging && (
        <div className="fixed inset-0 bg-transparent z-50 pointer-events-none" />
      )}
    </div>
  );
}