// Canvas 相关类型
export interface CanvasState {
  excalidrawAPI: any | null;
  elements: any[];
  selectedElements: any[];
  showSelectionModal: boolean;
}

// AI 相关类型
export interface ModelConfig {
  id: string;
  name: string;
  type: 'image' | 'text';
  endpoint: string;
  apiKey: string;
  maxTokens?: number;
  parameters?: Record<string, any>;
}

export interface AIGenerationRequest {
  prompt?: string;
  selectedImage?: string;
  selectedArea?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  modelConfig: ModelConfig;
}

export interface AIGenerationResponse {
  success: boolean;
  imageUrl?: string;
  imageData?: string;
  error?: string;
  requestId?: string;
}

// Chat 相关类型
export interface ReferenceImage {
  id: string;
  url: string;
  type: 'upload' | 'screenshot'; // 区分用户上传和截图
  name?: string;
}

// 工具模式类型
export type ToolMode = 'auto' | 'image' | 'text' | 'agent';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  type?: 'text' | 'image';
  imageUrl?: string;
  referenceImages?: ReferenceImage[];
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  referenceImages: ReferenceImage[];
  imageCount: number;
  toolMode: ToolMode; // 新增工具模式字段
}

// 配置相关类型
export interface ConfigState {
  modelConfigs: ModelConfig[];
  currentImageModel: string;
  currentTextModel: string;
}