'use client';

import { useRef } from 'react';
import { useChatStore } from '@/stores/chatStore';
import type { ReferenceImage } from '@/types';

export default function ReferenceImages() {
  const { referenceImages, addReferenceImage, removeReferenceImage } = useChatStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const imageData = e.target?.result as string;
          const newImage: ReferenceImage = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            url: imageData,
            type: 'upload',
            name: file.name,
          };
          addReferenceImage(newImage);
        };
        reader.readAsDataURL(file);
      }
    });

    // 清空 input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="p-3 border-b border-gray-200">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">参考图片</span>
        <span className="text-xs text-gray-500">{referenceImages.length}/10</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {referenceImages.map((image) => (
          <div key={image.id} className="relative group">
            <div className="w-16 h-16 bg-gray-100 rounded border overflow-hidden">
              <img 
                src={image.url} 
                alt={image.name || '参考图'}
                className="w-full h-full object-cover"
              />
              {/* 类型标识 */}
              <div className="absolute top-1 left-1">
                {image.type === 'upload' ? (
                  <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                    <span className="text-xs text-white">📁</span>
                  </div>
                ) : (
                  <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-xs text-white">✂️</span>
                  </div>
                )}
              </div>
            </div>
            {/* 删除按钮 */}
            <button
              onClick={() => removeReferenceImage(image.id)}
              className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity"
            >
              ×
            </button>
          </div>
        ))}
        
        {/* 添加图片按钮 */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-16 h-16 bg-gray-50 border-2 border-dashed border-blue-300 rounded flex flex-col items-center justify-center hover:border-blue-400 hover:bg-blue-50 transition-colors group"
          title="点击上传参考图片"
        >
          <span className="text-lg text-blue-500 group-hover:text-blue-600">📁</span>
          <span className="text-xs text-blue-500 group-hover:text-blue-600">上传</span>
        </button>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>
    </div>
  );
}