'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { Excalidraw } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';
import { useCanvasStore } from '@/stores/canvasStore';
import { debugExcalidrawAPI } from '@/utils/excalidrawUtils';

export default function ExcalidrawWrapper() {
  // 分别获取状态和方法，避免重复渲染
  const setExcalidrawAPI = useCanvasStore(state => state.setExcalidrawAPI);
  const updateElements = useCanvasStore(state => state.updateElements);
  const setSelection = useCanvasStore(state => state.setSelection);
  const setShowSelectionModal = useCanvasStore(state => state.setShowSelectionModal);

  const [excalidrawAPI, setExcalidrawAPILocal] = useState<any>(null);
  
  // 使用 ref 来避免不必要的重新渲染
  const lastSelectedElementsRef = useRef<string>('');

  // 处理 Excalidraw API 初始化
  const handleExcalidrawAPI = useCallback((api: any) => {
    console.log('Excalidraw API initialized:', api);
    
    // 创建增强的 API 对象，确保包含所有必要的方法
    const enhancedAPI = {
      ...api,
      // 确保 getFiles 方法可用
      getFiles: api.getFiles || (() => null),
      // 确保 getAppState 方法可用
      getAppState: api.getAppState || (() => ({})),
      // 记录可用的方法
      availableMethods: Object.keys(api || {}),
    };
    
    console.log('Enhanced API methods:', Object.keys(enhancedAPI));
    
    // 调试 API 详情
    debugExcalidrawAPI(enhancedAPI);
    
    setExcalidrawAPILocal(enhancedAPI);
    setExcalidrawAPI(enhancedAPI);
  }, [setExcalidrawAPI]);

  // 处理画布变化 - 使用 useCallback 避免无限循环
  const handleCanvasChange = useCallback((elements: any[], appState: any) => {
    updateElements(elements);
    
    // 检测选择变化
    const selectedElements = elements.filter((el) => 
      appState.selectedElementIds && appState.selectedElementIds[el.id]
    );
    
    // 只有当选择真正发生变化时才更新状态
    const selectedElementIds = selectedElements.map(el => el.id).sort().join(',');
    if (selectedElementIds !== lastSelectedElementsRef.current) {
      lastSelectedElementsRef.current = selectedElementIds;
      setSelection(selectedElements);
      
      // 自动弹出选区弹框（当选择了元素时）
      if (selectedElements.length > 0) {
        console.log('Selected elements:', selectedElements.length);
        // 延迟一小段时间再显示弹框，避免频繁切换
        setTimeout(() => {
          const { selectedElements: currentSelection } = useCanvasStore.getState();
          if (currentSelection.length > 0) {
            setShowSelectionModal(true);
          }
        }, 300);
      } else {
        // 当取消选择时隐藏弹框
        setShowSelectionModal(false);
      }
    }
  }, [updateElements, setSelection, setShowSelectionModal]);

  // 监听键盘快捷键（用于触发AI生成）
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Cmd/Ctrl + G 触发AI生成
      if ((event.metaKey || event.ctrlKey) && event.key === 'g') {
        const { selectedElements } = useCanvasStore.getState();
        if (selectedElements.length > 0) {
          event.preventDefault();
          setShowSelectionModal(true);
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []); // 移除依赖项，避免无限循环

  // 使用 useCallback 缓存 renderTopRightUI 函数
  const renderTopRightUI = useCallback(() => (
    <div className="flex items-center gap-2">
      <button
        className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        onClick={() => {
          const { selectedElements } = useCanvasStore.getState();
          if (selectedElements.length > 0) {
            setShowSelectionModal(true);
          } else {
            alert('请先选择要处理的元素');
          }
        }}
      >
        AI生成
      </button>
    </div>
  ), [setShowSelectionModal]);

  return (
    <div className="h-full w-full">
      <Excalidraw
        excalidrawAPI={handleExcalidrawAPI}
        onChange={handleCanvasChange}
        initialData={{
          appState: {
            zenModeEnabled: false,
            viewBackgroundColor: '#ffffff',
          },
        }}
        renderTopRightUI={renderTopRightUI}
      />
    </div>
  );
}