import { create } from 'zustand';
import type { ChatState, Message, ReferenceImage, ToolMode } from '@/types';

interface ChatStore extends ChatState {
  addMessage: (message: Omit<Message, 'id'>) => void;
  setLoading: (loading: boolean) => void;
  addReferenceImage: (image: ReferenceImage) => void;
  removeReferenceImage: (id: string) => void;
  clearReferenceImages: () => void;
  setImageCount: (count: number) => void;
  setToolMode: (mode: ToolMode) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  isLoading: false,
  referenceImages: [],
  imageCount: 1,
  toolMode: 'auto',

  addMessage: (message) => {
    const newMessage: Message = {
      ...message,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      referenceImages: message.referenceImages || get().referenceImages,
    };
    set((state) => ({ 
      messages: [...state.messages, newMessage],
      referenceImages: [] // 发送消息后清空参考图片
    }));
  },

  setLoading: (loading) => set({ isLoading: loading }),
  
  addReferenceImage: (image) => {
    set((state) => ({
      referenceImages: [...state.referenceImages, image]
    }));
  },
  
  removeReferenceImage: (id) => {
    set((state) => ({
      referenceImages: state.referenceImages.filter(img => img.id !== id)
    }));
  },
  
  clearReferenceImages: () => set({ referenceImages: [] }),
  setImageCount: (count) => set({ imageCount: count }),
  setToolMode: (mode) => set({ toolMode: mode }),
  clearMessages: () => set({ messages: [] }),
}));