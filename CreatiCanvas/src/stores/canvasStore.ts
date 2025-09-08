import { create } from 'zustand';
import type { CanvasState } from '@/types';

interface CanvasStore extends CanvasState {
  setExcalidrawAPI: (api: any) => void;
  updateElements: (elements: any[]) => void;
  setSelection: (elements: any[]) => void;
  setShowSelectionModal: (show: boolean) => void;
}

export const useCanvasStore = create<CanvasStore>((set, get) => ({
  excalidrawAPI: null,
  elements: [],
  selectedElements: [],
  showSelectionModal: false,

  setExcalidrawAPI: (api) => {
    console.log('Setting Excalidraw API:', api);
    set({ excalidrawAPI: api });
  },
  
  updateElements: (elements) => {
    const current = get();
    if (current.elements !== elements) {
      set({ elements });
    }
  },
  
  setSelection: (elements) => {
    const current = get();
    // 比较元素ID数组而不是对象引用
    const currentIds = current.selectedElements.map(el => el.id).sort().join(',');
    const newIds = elements.map((el: any) => el.id).sort().join(',');
    if (currentIds !== newIds) {
      set({ selectedElements: elements });
    }
  },
  
  setShowSelectionModal: (show) => {
    const current = get();
    if (current.showSelectionModal !== show) {
      set({ showSelectionModal: show });
    }
  },
}));

// 简化的选择器函数，避免深度比较
export const useCanvasStoreShallow = <T>(selector: (state: CanvasStore) => T) =>
  useCanvasStore(selector);