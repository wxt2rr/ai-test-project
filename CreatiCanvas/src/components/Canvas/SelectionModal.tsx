'use client';

import { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { 
  XMarkIcon,
  LightBulbIcon,
  ChatBubbleLeftRightIcon,
  PhotoIcon,
  PlayIcon
} from '@heroicons/react/24/outline';
import { useCanvasStore } from '@/stores/canvasStore';
import { useChatStore } from '@/stores/chatStore';
import { exportSelectedElements, debugExcalidrawAPI } from '@/utils/excalidrawUtils';
import type { ReferenceImage } from '@/types';

export default function SelectionModal() {
  const { 
    showSelectionModal, 
    selectedElements, 
    setShowSelectionModal,
    excalidrawAPI 
  } = useCanvasStore();
  const { addReferenceImage } = useChatStore();

  // 添加到聊天
  const handleAddToChat = async () => {
    if (selectedElements.length === 0) {
      alert('请先选择要处理的元素');
      return;
    }

    try {
      // 获取选中的图像元素
      const imageElements = selectedElements.filter(el => el.type === 'image');
      
      for (const element of imageElements) {
        // 将图像元素添加为参考图
        if (element.fileId) {
          const referenceImage: ReferenceImage = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            url: element.fileId, // 实际应该是图像的URL或base64数据
            type: 'upload',
            name: `选中图像_${element.id.slice(0, 8)}`,
          };
          addReferenceImage(referenceImage);
        }
      }
      
      alert(`已将 ${imageElements.length} 个图像添加到聊天框`);
    } catch (error) {
      console.error('添加到聊天失败:', error);
      alert('添加失败，请重试');
    } finally {
      setShowSelectionModal(false);
    }
  };

  // 魔法图片功能
  const handleMagicImage = async () => {
    if (selectedElements.length === 0) {
      alert('请先选择要处理的元素');
      return;
    }

    try {
      // 1. 先添加选中的图像元素
      await handleAddToChat();
      
      // 2. 截取选中区域
      if (excalidrawAPI) {
        // 调试 API
        debugExcalidrawAPI(excalidrawAPI);
        
        const selectedArea = await exportSelectedElements(selectedElements, excalidrawAPI);
        if (selectedArea) {
          const screenshotImage: ReferenceImage = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            url: selectedArea,
            type: 'screenshot',
            name: `选区截图_${Date.now()}`,
          };
          addReferenceImage(screenshotImage);
          alert('魔法图片处理完成！已添加选中图像和截图到聊天框');
        } else {
          alert('截图生成失败，但已添加选中元素到聊天框');
        }
      } else {
        alert('Excalidraw API 未就绪，但已添加选中元素到聊天框');
      }
    } catch (error) {
      console.error('魔法图片处理失败:', error);
      alert('处理失败，请重试');
    } finally {
      setShowSelectionModal(false);
    }
  };

  const handleClose = () => {
    setShowSelectionModal(false);
  };

  return (
    <Transition appear show={showSelectionModal} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-sm transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all border border-gray-100">
                {/* 头部 */}
                <div className="relative p-6 pb-4">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-semibold leading-6 text-gray-900 text-left"
                  >
                    已选中 {selectedElements.length} 个元素
                  </Dialog.Title>
                  
                  {/* 关闭按钮 */}
                  <button
                    onClick={handleClose}
                    className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors"
                  >
                    <XMarkIcon className="w-5 h-5 text-gray-400" />
                  </button>
                </div>

                {/* 选区预览 */}
                <div className="px-6 pb-4">
                  <div className="w-full h-32 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200 flex items-center justify-center">
                    <div className="text-center">
                      <LightBulbIcon className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                      <span className="text-sm text-gray-500">选区预览</span>
                    </div>
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="px-6 pb-6 space-y-3">
                  <button
                    onClick={handleAddToChat}
                    className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl hover:from-blue-100 hover:to-indigo-100 transition-all duration-200 text-blue-700"
                  >
                    <div className="flex items-center">
                      <ChatBubbleLeftRightIcon className="w-5 h-5 mr-3" />
                      添加到聊天
                    </div>
                    <div className="flex items-center text-xs text-blue-500">
                      <span>⌘</span>
                      <span className="ml-1">↵</span>
                    </div>
                  </button>

                  <button
                    onClick={handleMagicImage}
                    className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-200 rounded-xl hover:from-purple-100 hover:to-pink-100 transition-all duration-200 text-purple-700"
                  >
                    <div className="flex items-center">
                      <PhotoIcon className="w-5 h-5 mr-3" />
                      魔法图片
                    </div>
                    <div className="flex items-center text-xs text-purple-500">
                      <span>⌘</span>
                      <span className="ml-1">B</span>
                    </div>
                  </button>

                  <button
                    className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-xl hover:from-orange-100 hover:to-red-100 transition-all duration-200 text-orange-700 opacity-75"
                    disabled
                  >
                    <div className="flex items-center">
                      <PlayIcon className="w-5 h-5 mr-3" />
                      魔法视频
                    </div>
                    <div className="flex items-center text-xs text-orange-500">
                      <span>⌘</span>
                      <span className="ml-1">G</span>
                    </div>
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}

