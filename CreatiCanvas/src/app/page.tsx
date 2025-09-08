'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { useConfigStore } from '@/stores/configStore';
import ChatPanel from '@/components/Chat/ChatPanel';
import SelectionModal from '@/components/Canvas/SelectionModal';
import ModelConfig from '@/components/Settings/ModelConfig';
import ResizableDivider from '@/components/Common/ResizableDivider';

// 动态导入 Excalidraw 组件以避免 SSR 问题
const ExcalidrawWrapper = dynamic(
  () => import('@/components/Canvas/ExcalidrawWrapper'),
  {
    ssr: false,
    loading: () => (
      <div className="h-full w-full flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">加载画布中...</p>
        </div>
      </div>
    ),
  }
);

export default function HomePage() {
  const [showModelConfig, setShowModelConfig] = useState(false);
  const [chatPanelWidth, setChatPanelWidth] = useState(320);
  const { loadFromStorage, validateAndFixConfig } = useConfigStore();

  // 处理聊天面板宽度变化
  const handleChatPanelResize = useCallback((width: number) => {
    setChatPanelWidth(width);
    // 保存到本地存储
    if (typeof window !== 'undefined') {
      localStorage.setItem('creati-canvas-chat-width', width.toString());
    }
  }, []);

  useEffect(() => {
    // 在客户端加载配置
    loadFromStorage();
    
    // 验证并修复可能的配置问题
    setTimeout(() => {
      validateAndFixConfig();
    }, 100); // 等待配置加载完成后再验证
    
    // 加载保存的聊天面板宽度
    if (typeof window !== 'undefined') {
      const savedWidth = localStorage.getItem('creati-canvas-chat-width');
      if (savedWidth) {
        const width = parseInt(savedWidth, 10);
        if (width >= 280 && width <= 600) {
          setChatPanelWidth(width);
        }
      }
    }
  }, []); // 移除依赖项，只在组件挂载时执行一次

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      {/* 顶部工具栏 */}
      <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4">
        <div className="flex items-center space-x-4">
          <h1 className="text-xl font-semibold text-gray-800">CreatiCanvas</h1>
          <div className="text-sm text-gray-500">AI 创意画布编辑器</div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowModelConfig(true)}
            className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            ⚙️ 模型配置
          </button>
          
          <button
            className="px-3 py-1.5 text-sm bg-blue-500 text-white hover:bg-blue-600 rounded-md transition-colors"
            onClick={() => {
              // TODO: 实现导出功能
              alert('导出功能开发中...');
            }}
          >
            📤 导出
          </button>
        </div>
      </div>

      {/* 主体区域 */}
      <div className="flex-1 flex min-h-0">
        {/* 画布区域 */}
        <div className="flex-1 relative">
          <ExcalidrawWrapper />
        </div>

        {/* 可调节分隔条 */}
        <ResizableDivider 
          onResize={handleChatPanelResize}
          defaultWidth={chatPanelWidth}
          minWidth={280}
          maxWidth={600}
        />

        {/* 右侧聊天面板 */}
        <ChatPanel width={chatPanelWidth} />
      </div>

      {/* 弹窗组件 */}
      <SelectionModal />
      <ModelConfig 
        isOpen={showModelConfig} 
        onClose={() => setShowModelConfig(false)} 
      />

      {/* 使用说明提示 */}
      <div className="fixed bottom-4 left-4 bg-white rounded-lg shadow-lg p-4 max-w-sm border border-gray-200">
        <h3 className="font-medium mb-2">使用提示</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• 拖拽图片到画布上传</li>
          <li>• 选择元素后点击"AI生成"</li>
          <li>• 使用右侧聊天与AI交互</li>
          <li>• Cmd/Ctrl + G 快捷键触发AI生成</li>
        </ul>
        <button 
          className="mt-2 text-xs text-blue-600 hover:text-blue-800"
          onClick={(e) => {
            e.currentTarget.parentElement?.remove();
          }}
        >
          知道了
        </button>
      </div>
    </div>
  );
}