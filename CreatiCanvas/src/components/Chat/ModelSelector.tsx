'use client';

import { useConfigStore } from '@/stores/configStore';

export default function ModelSelector() {
  const { 
    modelConfigs, 
    currentImageModel, 
    currentTextModel, 
    setCurrentImageModel, 
    setCurrentTextModel 
  } = useConfigStore();

  const imageModels = modelConfigs.filter(config => config.type === 'image');
  const textModels = modelConfigs.filter(config => config.type === 'text');

  return (
    <div className="p-3 border-b border-gray-200 bg-gray-50">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">模型</span>
        <label className="flex items-center">
          <span className="text-xs text-gray-500 mr-2">自动</span>
          <div className="relative inline-block w-10 h-5">
            <input
              type="checkbox"
              className="sr-only"
              defaultChecked
            />
            <div className="block bg-gray-600 w-10 h-5 rounded-full"></div>
            <div className="dot absolute left-1 top-0.5 bg-white w-4 h-4 rounded-full transition transform translate-x-5"></div>
          </div>
        </label>
      </div>

      <div className="flex space-x-4 mb-3">
        <button className="px-3 py-1 text-sm bg-white border border-orange-300 text-orange-600 rounded">
          图像
        </button>
        <button className="px-3 py-1 text-sm bg-gray-100 text-gray-600 rounded">
          视频
        </button>
        <button className="px-3 py-1 text-sm bg-gray-100 text-gray-600 rounded">
          文本
        </button>
      </div>

      {/* 图像模型列表 */}
      <div className="space-y-2">
        {imageModels.map((model) => (
          <label key={model.id} className="flex items-center justify-between p-2 hover:bg-gray-100 rounded cursor-pointer">
            <div className="flex items-center">
              <div className="w-6 h-6 bg-orange-100 rounded mr-3 flex items-center justify-center">
                <span className="text-xs">🎨</span>
              </div>
              <span className="text-sm text-gray-800">{model.name}</span>
            </div>
            <input
              type="radio"
              name="imageModel"
              checked={currentImageModel === model.id}
              onChange={() => setCurrentImageModel(model.id)}
              className="text-orange-500"
            />
          </label>
        ))}

        {textModels.map((model) => (
          <label key={model.id} className="flex items-center justify-between p-2 hover:bg-gray-100 rounded cursor-pointer">
            <div className="flex items-center">
              <div className="w-6 h-6 bg-blue-100 rounded mr-3 flex items-center justify-center">
                <span className="text-xs">💬</span>
              </div>
              <span className="text-sm text-gray-800">{model.name}</span>
            </div>
            <input
              type="radio"
              name="textModel"
              checked={currentTextModel === model.id}
              onChange={() => setCurrentTextModel(model.id)}
              className="text-blue-500"
            />
          </label>
        ))}
      </div>

      {imageModels.length === 0 && textModels.length === 0 && (
        <div className="text-center text-gray-500 text-sm py-4">
          请先配置AI模型
        </div>
      )}
    </div>
  );
}