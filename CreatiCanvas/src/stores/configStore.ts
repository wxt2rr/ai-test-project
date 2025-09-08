import { create } from 'zustand';
import type { ConfigState, ModelConfig } from '@/types';

interface ConfigStore extends ConfigState {
  addModelConfig: (config: ModelConfig) => void;
  updateModelConfig: (id: string, config: Partial<ModelConfig>) => void;
  removeModelConfig: (id: string) => void;
  setCurrentImageModel: (modelId: string) => void;
  setCurrentTextModel: (modelId: string) => void;
  getCurrentImageConfig: () => ModelConfig | undefined;
  getCurrentTextConfig: () => ModelConfig | undefined;
  validateAndFixConfig: () => void; // 新增配置修复方法
  loadFromStorage: () => void;
  saveToStorage: () => void;
}

// 默认模型配置
const defaultModelConfigs: ModelConfig[] = [
  {
    id: 'dall-e-3',
    name: 'DALL-E 3',
    type: 'image',
    apiKey: '',
    endpoint: 'https://api.openai.com/v1/images/generations',
    maxTokens: 4000
  },
  {
    id: 'midjourney',
    name: 'Midjourney',
    type: 'image', 
    apiKey: '',
    endpoint: '',
    maxTokens: 1000
  },
  {
    id: 'gpt-4',
    name: 'GPT-4',
    type: 'text',
    apiKey: '',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    maxTokens: 8000
  },
  {
    id: 'claude-3-sonnet',
    name: 'Claude 3 Sonnet',
    type: 'text',
    apiKey: '',
    endpoint: 'https://api.anthropic.com/v1/messages',
    maxTokens: 4000
  },
  {
    id: 'gemini-1.5-pro',
    name: 'Gemini 1.5 Pro',
    type: 'text',
    apiKey: '',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro',
    maxTokens: 2048
  },
  {
    id: 'google-imagen',
    name: 'Google Imagen',
    type: 'image',
    apiKey: '',
    endpoint: 'https://aiplatform.googleapis.com/v1/projects/{PROJECT_ID}/locations/us-central1/publishers/google/models/imagegeneration',
    maxTokens: 1000
  },
  {
    id: 'gemini-2.5-flash-image',
    name: 'Gemini 2.5 Flash Image',
    type: 'image',
    apiKey: '',
    endpoint: 'https://api.tu-zi.com/v1/chat/completions',
    maxTokens: 4000
  },
  {
    id: 'gemini-2.5-flash-image-preview',
    name: 'Gemini 2.5 Flash Image Preview',
    type: 'image',
    apiKey: '',
    endpoint: 'https://api.tu-zi.com/v1/chat/completions',
    maxTokens: 4000
  }
];

export const useConfigStore = create<ConfigStore>((set, get) => ({
      modelConfigs: [],
      currentImageModel: 'gemini-2.5-flash-image',
      currentTextModel: 'gpt-4',

  addModelConfig: (config) => {
    set((state) => ({
      modelConfigs: [...state.modelConfigs, config],
    }));
    get().saveToStorage();
  },

  updateModelConfig: (id, updates) => {
    set((state) => ({
      modelConfigs: state.modelConfigs.map((config) =>
        config.id === id ? { ...config, ...updates } : config
      ),
    }));
    get().saveToStorage();
  },

  removeModelConfig: (id) => {
    set((state) => ({
      modelConfigs: state.modelConfigs.filter((config) => config.id !== id),
    }));
    get().saveToStorage();
  },

  setCurrentImageModel: (modelId) => {
    set({ currentImageModel: modelId });
    get().saveToStorage();
  },

  setCurrentTextModel: (modelId) => {
    set({ currentTextModel: modelId });
    get().saveToStorage();
  },

  getCurrentImageConfig: () => {
    const { modelConfigs, currentImageModel } = get();
    
    // 先尝试找到当前选择的模型
    const currentModel = modelConfigs.find(
      (config) => config.id === currentImageModel && config.type === 'image'
    );
    
    if (currentModel) {
      return currentModel;
    }
    
    // 如果当前选择的模型不存在，尝试找到第一个图片模型作为备选
    const firstImageModel = modelConfigs.find(config => config.type === 'image');
    if (firstImageModel) {
      console.log(`当前图片模型 "${currentImageModel}" 不存在，自动切换到: ${firstImageModel.name}`);
      // 自动更新当前选择
      get().setCurrentImageModel(firstImageModel.id);
      return firstImageModel;
    }
    
    return undefined;
  },

  getCurrentTextConfig: () => {
    const { modelConfigs, currentTextModel } = get();
    
    // 先尝试找到当前选择的模型
    const currentModel = modelConfigs.find(
      (config) => config.id === currentTextModel && config.type === 'text'
    );
    
    if (currentModel) {
      return currentModel;
    }
    
    // 如果当前选择的模型不存在，尝试找到第一个文本模型作为备选
    const firstTextModel = modelConfigs.find(config => config.type === 'text');
    if (firstTextModel) {
      console.log(`当前文本模型 "${currentTextModel}" 不存在，自动切换到: ${firstTextModel.name}`);
      // 自动更新当前选择
      get().setCurrentTextModel(firstTextModel.id);
      return firstTextModel;
    }
    
    return undefined;
  },

  validateAndFixConfig: () => {
    const { modelConfigs, currentImageModel, currentTextModel } = get();
    
    // 确保有默认配置
    if (modelConfigs.length === 0) {
      set({
        modelConfigs: defaultModelConfigs,
        currentImageModel: 'gemini-2.5-flash-image',
        currentTextModel: 'gpt-4',
      });
      get().saveToStorage();
      console.log('Fixed: Loaded default model configurations');
      return;
    }

    // 验证当前选择的模型是否存在且类型正确
    const currentImageConfig = modelConfigs.find(c => c.id === currentImageModel);
    const currentTextConfig = modelConfigs.find(c => c.id === currentTextModel);
    
    let needsSave = false;
    
    // 修复图片模型配置
    if (!currentImageConfig || currentImageConfig.type !== 'image') {
      const firstImageModel = modelConfigs.find(c => c.type === 'image');
      if (firstImageModel) {
        set({ currentImageModel: firstImageModel.id });
        console.log(`Fixed: Changed current image model from "${currentImageModel}" to "${firstImageModel.id}"`);
      } else {
        set({ currentImageModel: 'gemini-2.5-flash-image' });
        console.log(`Fixed: Reset current image model to default "gemini-2.5-flash-image"`);
      }
      needsSave = true;
    }
    
    // 修复文本模型配置
    if (!currentTextConfig || currentTextConfig.type !== 'text') {
      const firstTextModel = modelConfigs.find(c => c.type === 'text');
      if (firstTextModel) {
        set({ currentTextModel: firstTextModel.id });
        console.log(`Fixed: Changed current text model from "${currentTextModel}" to "${firstTextModel.id}"`);
      } else {
        set({ currentTextModel: 'gpt-4' });
        console.log(`Fixed: Reset current text model to default "gpt-4"`);
      }
      needsSave = true;
    }
    
    if (needsSave) {
      get().saveToStorage();
      console.log('Config validation and fix complete - saved to storage');
    } else {
      console.log('Config validation complete - no issues found');
    }
  },

  loadFromStorage: () => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('creati-canvas-config');
        if (stored) {
          const data = JSON.parse(stored);
          set({
            modelConfigs: data.modelConfigs?.length > 0 ? data.modelConfigs : defaultModelConfigs,
            currentImageModel: data.currentImageModel || 'gemini-2.5-flash-image',
            currentTextModel: data.currentTextModel || 'gpt-4',
          });
        } else {
          // 首次使用，加载默认配置
          set({
            modelConfigs: defaultModelConfigs,
            currentImageModel: 'dall-e-3',
            currentTextModel: 'gpt-4',
          });
          // 保存默认配置到存储
          get().saveToStorage();
        }
      } catch (error) {
        console.error('Failed to load config from storage:', error);
        // 加载失败时使用默认配置
        set({
          modelConfigs: defaultModelConfigs,
          currentImageModel: 'gemini-2.5-flash-image',
          currentTextModel: 'gpt-4',
        });
      }
    }
  },

  saveToStorage: () => {
    if (typeof window !== 'undefined') {
      try {
        const { modelConfigs, currentImageModel, currentTextModel } = get();
        localStorage.setItem('creati-canvas-config', JSON.stringify({
          modelConfigs,
          currentImageModel,
          currentTextModel,
        }));
      } catch (error) {
        console.error('Failed to save config to storage:', error);
      }
    }
  },
}));