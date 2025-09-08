'use client';

import { useState } from 'react';
import { useConfigStore } from '@/stores/configStore';
import { testAPIConnection } from '@/utils/apiTest';
import type { ModelConfig } from '@/types';

interface ModelConfigProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ModelConfig({ isOpen, onClose }: ModelConfigProps) {
  const {
    modelConfigs,
    addModelConfig,
    updateModelConfig,
    removeModelConfig,
    currentImageModel,
    currentTextModel,
    setCurrentImageModel,
    setCurrentTextModel,
  } = useConfigStore();

  const [editingConfig, setEditingConfig] = useState<ModelConfig | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [testingConfig, setTestingConfig] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'image' as 'image' | 'text',
    endpoint: '',
    apiKey: '',
  });

  const handleCreateNew = () => {
    setIsCreating(true);
    setEditingConfig(null);
    setFormData({
      name: '',
      type: 'image',
      endpoint: '',
      apiKey: '',
    });
  };

  const handleEdit = (config: ModelConfig) => {
    setEditingConfig(config);
    setIsCreating(false);
    setFormData({
      name: config.name,
      type: config.type,
      endpoint: config.endpoint,
      apiKey: config.apiKey,
    });
  };

  const handleSave = () => {
    if (!formData.name || !formData.endpoint || !formData.apiKey) {
      alert('请填写所有必填字段');
      return;
    }

    const config: ModelConfig = {
      id: editingConfig?.id || Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: formData.name,
      type: formData.type,
      endpoint: formData.endpoint,
      apiKey: formData.apiKey,
    };

    if (editingConfig) {
      updateModelConfig(editingConfig.id, config);
    } else {
      addModelConfig(config);
      
      // 自动将新创建的模型设置为当前选择的模型
      if (config.type === 'image') {
        setCurrentImageModel(config.id);
        console.log(`新图片模型已设置为当前选择: ${config.name} (${config.id})`);
      } else if (config.type === 'text') {
        setCurrentTextModel(config.id);
        console.log(`新文本模型已设置为当前选择: ${config.name} (${config.id})`);
      }
    }

    handleCancel();
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingConfig(null);
    setFormData({
      name: '',
      type: 'image',
      endpoint: '',
      apiKey: '',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('确认删除此模型配置？')) {
      removeModelConfig(id);
    }
  };

  const handleTestAPI = async (config: ModelConfig) => {
    setTestingConfig(config.id);
    try {
      const result = await testAPIConnection(config);
      alert(result.success ? '✅ ' + result.message : '❌ ' + result.message);
    } catch (error) {
      alert('❌ 测试失败: ' + (error instanceof Error ? error.message : '未知错误'));
    } finally {
      setTestingConfig(null);
    }
  };

  const imageModels = modelConfigs.filter(config => config.type === 'image');
  const textModels = modelConfigs.filter(config => config.type === 'text');

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[800px] max-w-[90vw] max-h-[90vh] overflow-hidden">
        {/* 头部 */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">模型配置</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 内容 */}
        <div className="p-6 overflow-y-auto max-h-[70vh]">
          {/* 创建/编辑表单 */}
          {(isCreating || editingConfig) && (
            <div className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
              <h3 className="text-lg font-medium mb-4">
                {editingConfig ? '编辑模型' : '添加新模型'}
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    模型名称 *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="如: DALL-E 3"
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    模型类型 *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value as 'image' | 'text' })}
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="image">图像生成</option>
                    <option value="text">文本生成</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API URL *
                  </label>
                  <input
                    type="url"
                    value={formData.endpoint}
                    onChange={(e) => setFormData({ ...formData, endpoint: e.target.value })}
                    placeholder="https://api.openai.com/v1/images/generations"
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API Key *
                  </label>
                  <input
                    type="password"
                    value={formData.apiKey}
                    onChange={(e) => setFormData({ ...formData, apiKey: e.target.value })}
                    placeholder="sk-..."
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
                >
                  保存
                </button>
                <button
                  onClick={handleCancel}
                  className="px-4 py-2 text-gray-600 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
              </div>
            </div>
          )}

          {/* 添加按钮和说明 */}
          {!isCreating && !editingConfig && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <button
                  onClick={handleCreateNew}
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors"
                >
                  + 添加新模型
                </button>
                <div className="text-sm text-gray-500">
                  需要配置API Key才能使用AI功能
                </div>
              </div>
              
              {/* API配置说明 */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <h4 className="font-medium text-blue-800 mb-2">📝 常用API配置</h4>
                <div className="text-sm text-blue-700 space-y-2">
                  <div>
                    <strong>OpenAI (GPT-4/DALL-E 3):</strong>
                    <br />• 文本: https://api.openai.com/v1/chat/completions
                    <br />• 图片: https://api.openai.com/v1/images/generations
                    <br />• 获取API Key: <a href="https://platform.openai.com/api-keys" target="_blank" className="text-blue-600 underline">platform.openai.com</a>
                  </div>
                  <div>
                    <strong>Anthropic (Claude):</strong>
                    <br />• 文本: https://api.anthropic.com/v1/messages
                    <br />• 获取API Key: <a href="https://console.anthropic.com/" target="_blank" className="text-blue-600 underline">console.anthropic.com</a>
                  </div>
                  <div>
                    <strong>Google AI (Gemini/Imagen):</strong>
                    <br />• 文本: https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro
                    <br />• 图片: https://aiplatform.googleapis.com/v1/projects/YOUR_PROJECT/locations/us-central1/publishers/google/models/imagegeneration
                    <br />• 获取API Key: <a href="https://aistudio.google.com/app/apikey" target="_blank" className="text-blue-600 underline">aistudio.google.com</a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 图像生成模型列表 */}
          <div className="mb-6">
            <h3 className="text-lg font-medium mb-3">图像生成模型</h3>
            {imageModels.length === 0 ? (
              <p className="text-gray-500 text-sm">暂无图像生成模型</p>
            ) : (
              <div className="space-y-3">
                {imageModels.map((config) => (
                  <div key={config.id} className={`flex items-center justify-between p-3 border rounded-lg ${
                    currentImageModel === config.id 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200'
                  }`}>
                    <div className="flex items-center space-x-3">
                      <input
                        type="radio"
                        name="imageModel"
                        checked={currentImageModel === config.id}
                        onChange={() => setCurrentImageModel(config.id)}
                        className="text-blue-500"
                      />
                      <div>
                        <div className={`font-medium ${
                          currentImageModel === config.id ? 'text-blue-700' : ''
                        }`}>
                          {config.name}
                          {currentImageModel === config.id && (
                            <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-600 text-xs rounded-full">
                              当前选择
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500">{config.endpoint}</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleTestAPI(config)}
                        disabled={testingConfig === config.id}
                        className="px-3 py-1 text-green-600 hover:bg-green-50 rounded transition-colors disabled:opacity-50"
                      >
                        {testingConfig === config.id ? '测试中...' : '测试'}
                      </button>
                      <button
                        onClick={() => handleEdit(config)}
                        className="px-3 py-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => handleDelete(config.id)}
                        className="px-3 py-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 文本生成模型列表 */}
          <div>
            <h3 className="text-lg font-medium mb-3">文本生成模型</h3>
            {textModels.length === 0 ? (
              <p className="text-gray-500 text-sm">暂无文本生成模型</p>
            ) : (
              <div className="space-y-3">
                {textModels.map((config) => (
                  <div key={config.id} className={`flex items-center justify-between p-3 border rounded-lg ${
                    currentTextModel === config.id 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-200'
                  }`}>
                    <div className="flex items-center space-x-3">
                      <input
                        type="radio"
                        name="textModel"
                        checked={currentTextModel === config.id}
                        onChange={() => setCurrentTextModel(config.id)}
                        className="text-green-500"
                      />
                      <div>
                        <div className={`font-medium ${
                          currentTextModel === config.id ? 'text-green-700' : ''
                        }`}>
                          {config.name}
                          {currentTextModel === config.id && (
                            <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-600 text-xs rounded-full">
                              当前选择
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-500">{config.endpoint}</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleTestAPI(config)}
                        disabled={testingConfig === config.id}
                        className="px-3 py-1 text-green-600 hover:bg-green-50 rounded transition-colors disabled:opacity-50"
                      >
                        {testingConfig === config.id ? '测试中...' : '测试'}
                      </button>
                      <button
                        onClick={() => handleEdit(config)}
                        className="px-3 py-1 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => handleDelete(config.id)}
                        className="px-3 py-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                      >
                        删除
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 底部 */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
          >
            完成
          </button>
        </div>
      </div>
    </div>
  );
}