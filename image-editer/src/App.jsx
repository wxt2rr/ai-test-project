import React, { useState, useRef, useCallback } from 'react'
import { Excalidraw } from '@excalidraw/excalidraw'
import { Settings } from 'lucide-react'
import ModelConfigModal from './components/ModelConfigModal'
import AIEditModal from './components/AIEditModal'
import TopToolbar from './components/TopToolbar'
import { ModelConfigProvider } from './contexts/ModelConfigContext'
import './App.css'

function App() {
  const [excalidrawAPI, setExcalidrawAPI] = useState(null)
  const [isModelConfigOpen, setIsModelConfigOpen] = useState(false)
  const [isAIEditOpen, setIsAIEditOpen] = useState(false)
  const [selectedElements, setSelectedElements] = useState([])
  const [selectedImage, setSelectedImage] = useState(null)

  // 处理 Excalidraw 选择变化
  const handleSelectionChange = useCallback((elements, appState) => {
    const selected = elements.filter(el => appState.selectedElementIds[el.id])
    setSelectedElements(selected)
    
    // 检查是否选中了包含图像的元素
    const imageElement = selected.find(el => el.type === 'image')
    if (imageElement) {
      setSelectedImage(imageElement)
    }
  }, [])

  // 处理用户按下特定快捷键或点击特定按钮时打开AI编辑弹窗
  const handleOpenAIEdit = useCallback(() => {
    if (selectedElements.length > 0) {
      setIsAIEditOpen(true)
    }
  }, [selectedElements])

  // 处理AI生成完成后的图像添加
  const handleAIGenerationComplete = useCallback((imageDataUrl) => {
    if (excalidrawAPI) {
      // 创建新的图像元素添加到画布
      const newElement = {
        type: 'image',
        x: Math.random() * 200,
        y: Math.random() * 200,
        width: 200,
        height: 200,
        fileId: `ai-generated-${Date.now()}`,
        status: 'saved'
      }

      // 将图像添加到 Excalidraw
      excalidrawAPI.addFiles([{
        id: newElement.fileId,
        dataURL: imageDataUrl,
        mimeType: 'image/png'
      }])

      // 添加元素到场景
      const elements = excalidrawAPI.getSceneElements()
      excalidrawAPI.updateScene({
        elements: [...elements, newElement]
      })
    }
    setIsAIEditOpen(false)
  }, [excalidrawAPI])

  return (
    <ModelConfigProvider>
      <div className="app">
        <TopToolbar 
          onModelConfigOpen={() => setIsModelConfigOpen(true)}
          onAIEditOpen={handleOpenAIEdit}
          hasSelection={selectedElements.length > 0}
        />
        
        <div className="excalidraw-wrapper">
          <Excalidraw
            excalidrawAPI={(api) => setExcalidrawAPI(api)}
            onChange={(elements, appState) => handleSelectionChange(elements, appState)}
            UIOptions={{
              canvasActions: {
                saveAsImage: true,
                loadScene: true,
                export: true,
                saveToActiveFile: true
              }
            }}
          />
        </div>

        {isModelConfigOpen && (
          <ModelConfigModal onClose={() => setIsModelConfigOpen(false)} />
        )}

        {isAIEditOpen && (
          <AIEditModal
            selectedElements={selectedElements}
            selectedImage={selectedImage}
            onClose={() => setIsAIEditOpen(false)}
            onComplete={handleAIGenerationComplete}
          />
        )}
      </div>
    </ModelConfigProvider>
  )
}

export default App 