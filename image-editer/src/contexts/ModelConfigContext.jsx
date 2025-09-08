import React, { createContext, useContext, useState, useEffect } from 'react'

const ModelConfigContext = createContext()

export const useModelConfig = () => {
  const context = useContext(ModelConfigContext)
  if (!context) {
    throw new Error('useModelConfig must be used within a ModelConfigProvider')
  }
  return context
}

export const ModelConfigProvider = ({ children }) => {
  const [models, setModels] = useState([])
  const [defaultModelId, setDefaultModelId] = useState(null)

  // 从 localStorage 加载配置
  useEffect(() => {
    const savedModels = localStorage.getItem('ai-image-editor-models')
    const savedDefaultId = localStorage.getItem('ai-image-editor-default-model')
    
    if (savedModels) {
      try {
        const parsedModels = JSON.parse(savedModels)
        setModels(parsedModels)
      } catch (error) {
        console.error('Failed to parse saved models:', error)
      }
    }
    
    if (savedDefaultId) {
      setDefaultModelId(savedDefaultId)
    }
  }, [])

  // 保存配置到 localStorage
  const saveToStorage = (modelsToSave, defaultId) => {
    localStorage.setItem('ai-image-editor-models', JSON.stringify(modelsToSave))
    if (defaultId) {
      localStorage.setItem('ai-image-editor-default-model', defaultId)
    }
  }

  // 添加模型
  const addModel = (modelConfig) => {
    const newModel = {
      id: Date.now().toString(),
      ...modelConfig,
      createdAt: new Date().toISOString()
    }
    
    const updatedModels = [...models, newModel]
    setModels(updatedModels)
    
    // 如果是第一个模型，设为默认
    if (updatedModels.length === 1) {
      setDefaultModelId(newModel.id)
      saveToStorage(updatedModels, newModel.id)
    } else {
      saveToStorage(updatedModels, defaultModelId)
    }
    
    return newModel
  }

  // 更新模型
  const updateModel = (modelId, updates) => {
    const updatedModels = models.map(model => 
      model.id === modelId ? { ...model, ...updates } : model
    )
    setModels(updatedModels)
    saveToStorage(updatedModels, defaultModelId)
  }

  // 删除模型
  const deleteModel = (modelId) => {
    const updatedModels = models.filter(model => model.id !== modelId)
    setModels(updatedModels)
    
    // 如果删除的是默认模型，选择新的默认模型
    let newDefaultId = defaultModelId
    if (defaultModelId === modelId) {
      newDefaultId = updatedModels.length > 0 ? updatedModels[0].id : null
      setDefaultModelId(newDefaultId)
    }
    
    saveToStorage(updatedModels, newDefaultId)
  }

  // 设置默认模型
  const setDefaultModel = (modelId) => {
    setDefaultModelId(modelId)
    saveToStorage(models, modelId)
  }

  // 获取默认模型
  const getDefaultModel = () => {
    return models.find(model => model.id === defaultModelId) || models[0] || null
  }

  // 验证模型配置
  const validateModel = (config) => {
    const errors = {}
    
    if (!config.name?.trim()) {
      errors.name = '模型名称不能为空'
    }
    
    if (!config.apiUrl?.trim()) {
      errors.apiUrl = 'API 地址不能为空'
    } else if (!isValidUrl(config.apiUrl)) {
      errors.apiUrl = '请输入有效的 URL'
    }
    
    if (!config.apiKey?.trim()) {
      errors.apiKey = 'API Key 不能为空'
    }
    
    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  }

  const value = {
    models,
    defaultModelId,
    addModel,
    updateModel,
    deleteModel,
    setDefaultModel,
    getDefaultModel,
    validateModel
  }

  return (
    <ModelConfigContext.Provider value={value}>
      {children}
    </ModelConfigContext.Provider>
  )
}

// 辅助函数：验证 URL
function isValidUrl(string) {
  try {
    new URL(string)
    return true
  } catch (_) {
    return false
  }
} 