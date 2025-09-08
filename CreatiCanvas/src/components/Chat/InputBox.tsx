'use client';

import { useState, KeyboardEvent } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { useConfigStore } from '@/stores/configStore';

interface InputBoxProps {
  onSend: (message: string) => void;
  disabled?: boolean;
}

export default function InputBox({ onSend, disabled = false }: InputBoxProps) {
  const [message, setMessage] = useState('');
  const { imageCount, setImageCount, referenceImages, toolMode, setToolMode } = useChatStore();
  const { getCurrentTextConfig, getCurrentImageConfig } = useConfigStore();
  
  // 根据工具模式判断当前会使用的模型
  const getActiveModel = () => {
    switch (toolMode) {
      case 'image':
        const imageConfig = getCurrentImageConfig();
        return imageConfig ? {
          name: imageConfig.name,
          type: 'image',
          icon: '🎨',
          color: 'text-orange-600'
        } : null;
      
      case 'text':
        const textConfig = getCurrentTextConfig();
        return textConfig ? {
          name: textConfig.name,
          type: 'text', 
          icon: '💬',
          color: 'text-blue-600'
        } : null;
      
      case 'agent':
        return {
          name: 'AI Agent',
          type: 'agent',
          icon: '🤖',
          color: 'text-purple-600'
        };
      
      case 'auto':
      default:
        const hasReferenceImages = referenceImages.length > 0;
        if (hasReferenceImages) {
          const imageConfig = getCurrentImageConfig();
          return imageConfig ? {
            name: imageConfig.name,
            type: 'image',
            icon: '🎨',
            color: 'text-orange-600'
          } : null;
        } else {
          const textConfig = getCurrentTextConfig();
          return textConfig ? {
            name: textConfig.name,
            type: 'text', 
            icon: '💬',
            color: 'text-blue-600'
          } : null;
        }
    }
  };
  
  const activeModel = getActiveModel();

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="p-4">
      <div className="relative">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder={disabled ? "AI 正在回复中..." : "输入您的设计需求"}
          disabled={disabled}
          className="w-full p-3 pr-16 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:text-gray-500"
          rows={3}
        />
        
        {/* 发送按钮 */}
        <button
          onClick={handleSend}
          disabled={disabled || !message.trim()}
          className="absolute bottom-3 right-3 w-8 h-8 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
        >
          <span className="text-sm">➤</span>
        </button>
      </div>

      {/* 模型状态指示 */}
      {activeModel && (
        <div className="mt-2 px-3 py-1 bg-gray-50 rounded-md">
          <div className="flex items-center justify-between text-xs">
            <div className="flex items-center">
              <span className={`mr-1 ${activeModel.color}`}>{activeModel.icon}</span>
              <span className="text-gray-600">当前模型：</span>
              <span className={`font-medium ${activeModel.color}`}>
                {activeModel.name}
              </span>
            </div>
            <span className="text-gray-500">
              {toolMode === 'auto' 
                ? (referenceImages.length > 0 ? `📷 ${referenceImages.length}张参考图` : '💭 自动选择')
                : toolMode === 'image' 
                  ? '🎨 图片生成模式'
                  : toolMode === 'text'
                    ? '💬 文本生成模式'
                    : '🤖 Agent模式'
              }
            </span>
          </div>
          
          {/* 调试信息（仅开发环境显示） */}
          {process.env.NODE_ENV === 'development' && (() => {
            const currentModel = toolMode === 'image' || (toolMode === 'auto' && referenceImages.length > 0)
              ? getCurrentImageConfig()
              : getCurrentTextConfig();
            return (
              <div className="mt-1 text-xs text-gray-400 font-mono">
                ID: {currentModel?.id || 'N/A'}
                {currentModel && (
                  <span className="ml-2">
                    | Endpoint: {currentModel.endpoint.substring(0, 30)}...
                  </span>
                )}
              </div>
            );
          })()}
        </div>
      )}

      {/* 底部工具栏 */}
      <div className="flex items-center justify-between mt-3">
        {/* 左侧工具 */}
        <div className="flex items-center space-x-3">
          <button className="p-2 text-gray-600 hover:text-gray-800 transition-colors">
            <span className="text-lg">📎</span>
          </button>
          
          {/* 工具模式选择器 */}
          <select
            value={toolMode}
            onChange={(e) => setToolMode(e.target.value as any)}
            className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 transition-colors bg-white"
          >
            <option value="auto">🔧 自动</option>
            <option value="image">🎨 生图</option>
            <option value="text">💬 生文</option>
            <option value="agent">🤖 Agent</option>
          </select>
          
          <button className="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 transition-colors">
            📋 模板
          </button>
        </div>

        {/* 右侧数量选择 */}
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-600">#</span>
          <select
            value={imageCount}
            onChange={(e) => setImageCount(Number(e.target.value))}
            className="text-sm border border-gray-300 rounded px-2 py-1"
          >
            {[1, 2, 3, 4].map(num => (
              <option key={num} value={num}>{num}</option>
            ))}
          </select>
          <button className="w-8 h-8 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors flex items-center justify-center">
            ↑
          </button>
        </div>
      </div>

      {/* 快捷操作 */}
      <div className="mt-3 flex flex-wrap gap-2">
        {(() => {
          const getSuggestions = () => {
            switch (toolMode) {
              case 'image':
                return referenceImages.length > 0 ? [
                  '基于参考图生成',
                  '优化图像风格',
                  '创建相似图片',
                  '修改图片细节'
                ] : [
                  '生成一张图片',
                  '创意插画设计',
                  '风景画作',
                  '卡通人物'
                ];
              
              case 'text':
                return [
                  '优化这个设计',
                  '给出创意建议',
                  '分析当前画布',
                  '设计思路说明'
                ];
              
              case 'agent':
                return [
                  '智能设计助手',
                  '完整设计方案',
                  '多步骤执行',
                  '创意工作流'
                ];
              
              case 'auto':
              default:
                return referenceImages.length > 0 ? [
                  '基于参考图生成',
                  '优化图像风格',
                  '分析图像内容',
                  '创建相似图片'
                ] : [
                  '生成一张图片',
                  '优化这个设计',
                  '给出创意建议',
                  '分析当前画布'
                ];
            }
          };
          
          return getSuggestions().map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => !disabled && setMessage(suggestion)}
              disabled={disabled}
              className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 transition-colors"
            >
              {suggestion}
            </button>
          ));
        })()}
      </div>
    </div>
  );
}