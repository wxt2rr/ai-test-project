/**
 * Excalidraw 工具函数
 * 处理截图导出等功能
 */

// 将 Blob 转换为 base64 字符串
export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

// 导出选中元素为截图
export async function exportSelectedElements(
  elements: any[], 
  excalidrawAPI: any
): Promise<string | null> {
  try {
    if (!elements || elements.length === 0) {
      console.warn('No elements to export');
      return null;
    }

    if (!excalidrawAPI) {
      console.warn('No Excalidraw API available');
      return null;
    }

    console.log('Attempting to export', elements.length, 'elements');

    // 尝试多种导出方法
    let blob: Blob | null = null;

    // 方法1：使用 API 的 exportToBlob 方法（如果可用）
    if (typeof excalidrawAPI.exportToBlob === 'function') {
      console.log('Using API exportToBlob method');
      try {
        blob = await excalidrawAPI.exportToBlob({
          elements,
          mimeType: 'image/png',
          quality: 1.0,
          files: excalidrawAPI.getFiles?.() || null,
        });
      } catch (error) {
        console.warn('API exportToBlob failed:', error);
      }
    }

    // 方法2：直接从 @excalidraw/excalidraw 导入 exportToBlob
    if (!blob) {
      console.log('Using direct exportToBlob import');
      try {
        const { exportToBlob } = await import('@excalidraw/excalidraw');
        
        // 获取应用状态
        const appState = excalidrawAPI.getAppState?.() || {};
        const files = excalidrawAPI.getFiles?.() || null;

        blob = await exportToBlob({
          elements,
          appState: {
            ...appState,
            exportBackground: false, // 透明背景
            viewBackgroundColor: 'transparent',
          },
          files,
          mimeType: 'image/png',
          quality: 1.0,
        });
      } catch (error) {
        console.warn('Direct exportToBlob failed:', error);
      }
    }

    // 方法3：使用 canvas 手动绘制（备用方案）
    if (!blob) {
      console.log('Using fallback canvas method');
      blob = await createCanvasScreenshot(elements);
    }

    if (!blob) {
      console.error('All export methods failed');
      return null;
    }

    // 转换为 base64
    const base64 = await blobToBase64(blob);
    console.log('Screenshot exported successfully');
    return base64;

  } catch (error) {
    console.error('Export failed:', error);
    return null;
  }
}

// 备用方案：使用 Canvas API 手动创建截图
async function createCanvasScreenshot(elements: any[]): Promise<Blob | null> {
  try {
    // 计算元素的边界框
    if (elements.length === 0) return null;

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

    elements.forEach((element: any) => {
      minX = Math.min(minX, element.x || 0);
      minY = Math.min(minY, element.y || 0);
      maxX = Math.max(maxX, (element.x || 0) + (element.width || 0));
      maxY = Math.max(maxY, (element.y || 0) + (element.height || 0));
    });

    const width = Math.max(200, maxX - minX + 40); // 至少200px宽，两边各留20px边距
    const height = Math.max(150, maxY - minY + 40); // 至少150px高，上下各留20px边距

    // 创建 Canvas
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (!ctx) return null;

    // 设置背景为透明
    ctx.clearRect(0, 0, width, height);

    // 绘制选中区域的占位符（简单的矩形框）
    ctx.strokeStyle = '#6B7280';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, width - 40, height - 40);

    // 添加文本说明
    ctx.font = '14px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillStyle = '#9CA3AF';
    ctx.textAlign = 'center';
    ctx.fillText('选区预览', width / 2, height / 2 - 10);
    ctx.fillText(`${elements.length} 个元素`, width / 2, height / 2 + 10);

    // 转换为 Blob
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, 'image/png', 1.0);
    });

  } catch (error) {
    console.error('Canvas screenshot failed:', error);
    return null;
  }
}

// 检查 Excalidraw API 的可用方法
export function debugExcalidrawAPI(api: any) {
  if (!api) {
    console.log('No Excalidraw API available');
    return;
  }

  console.group('Excalidraw API Debug');
  console.log('API object:', api);
  console.log('Available methods:', Object.keys(api));
  
  // 检查关键方法
  const keyMethods = ['exportToBlob', 'getFiles', 'getAppState', 'getSceneElements'];
  keyMethods.forEach(method => {
    console.log(`${method}:`, typeof api[method]);
  });
  
  console.groupEnd();
}