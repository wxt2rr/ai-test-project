'use client';

import { useState } from 'react';
import { useChatStore } from '@/stores/chatStore';
import { useConfigStore } from '@/stores/configStore';
import { AIService } from '@/services/aiService';
import { Cog6ToothIcon, ArrowLeftIcon } from '@heroicons/react/24/outline';
import MessageList from './MessageList';
import InputBox from './InputBox';
import ModelSelector from './ModelSelector';
import ReferenceImages from './ReferenceImages';

interface ChatPanelProps {
  width?: number;
}

export default function ChatPanel({ width = 320 }: ChatPanelProps) {
  const { 
    messages, 
    isLoading, 
    addMessage, 
    setLoading,
    referenceImages,
    imageCount,
    toolMode
  } = useChatStore();
  const { getCurrentTextConfig, getCurrentImageConfig } = useConfigStore();
  const [isExpanded, setIsExpanded] = useState(true);
  const [showModelSelector, setShowModelSelector] = useState(false);

  // Agent模式处理函数
  const handleAgentMode = async (content: string) => {
    // 添加用户消息
    addMessage({
      role: 'user',
      content,
      timestamp: Date.now(),
      referenceImages: referenceImages.length > 0 ? [...referenceImages] : undefined,
    });

    setLoading(true);

    try {
      console.log('Agent mode processing:', content);
      console.log('Reference images:', referenceImages);

      // 调用Agent处理服务
      const result = await AIService.processAgentRequest({
        prompt: content,
        referenceImages: referenceImages.length > 0 ? referenceImages : undefined,
        context: {
          // 可以传入画布状态等上下文信息
          hasCanvas: true,
          timestamp: Date.now()
        }
      });

      if (result.success) {
        addMessage({
          role: 'assistant',
          content: result.content || 'Agent处理完成',
          timestamp: Date.now(),
        });
      } else {
        addMessage({
          role: 'assistant',
          content: `❌ ${result.error}`,
          timestamp: Date.now(),
        });
      }
    } catch (error) {
      console.error('Agent mode failed:', error);
      addMessage({
        role: 'assistant',
        content: 'Agent模式处理失败，请重试。',
        timestamp: Date.now(),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (content: string) => {
    let modelConfig;
    let modelType;
    
    // 根据工具模式选择处理方式
    switch (toolMode) {
      case 'image':
        modelConfig = getCurrentImageConfig();
        modelType = 'image';
        if (!modelConfig) {
          alert('请先配置图片生成模型');
          return;
        }
        // 检查模型类型是否正确
        if (modelConfig.type !== 'image') {
          alert(`当前选择的模型 "${modelConfig.name}" 是${modelConfig.type === 'text' ? '文本' : '未知'}模型，请在设置中选择正确的图片生成模型`);
          return;
        }
        break;
      
      case 'text':
        modelConfig = getCurrentTextConfig();
        modelType = 'text';
        if (!modelConfig) {
          alert('请先配置文本生成模型');
          return;
        }
        // 检查模型类型是否正确
        if (modelConfig.type !== 'text') {
          alert(`当前选择的模型 "${modelConfig.name}" 是${modelConfig.type === 'image' ? '图片' : '未知'}模型，请在设置中选择正确的文本生成模型`);
          return;
        }
        break;
      
      case 'agent':
        // Agent模式处理
        await handleAgentMode(content);
        return;
      
      case 'auto':
      default:
        // 自动模式：有参考图时优先使用图片模型，否则使用文本模型
        const hasReferenceImages = referenceImages.length > 0;
        if (hasReferenceImages) {
          modelConfig = getCurrentImageConfig();
          modelType = 'image';
          if (!modelConfig) {
            alert('检测到参考图片，请先配置图片生成模型');
            return;
          }
        } else {
          modelConfig = getCurrentTextConfig();
          modelType = 'text';
          if (!modelConfig) {
            alert('请先配置文本生成模型');
            return;
          }
        }
        break;
    }

    // 添加用户消息（包含参考图片）
    addMessage({
      role: 'user',
      content,
      timestamp: Date.now(),
      referenceImages: referenceImages.length > 0 ? [...referenceImages] : undefined,
    });

    setLoading(true);

    try {
      console.log('=== 发送消息调试信息 ===');
      console.log('消息内容:', content);
      console.log('参考图片:', referenceImages);
      console.log('使用的模型配置:', {
        id: modelConfig.id,
        name: modelConfig.name,
        type: modelConfig.type,
        endpoint: modelConfig.endpoint,
        apiKey: modelConfig.apiKey ? `${modelConfig.apiKey.substring(0, 10)}...` : '未设置'
      });
      console.log('模型类型:', modelType);
      console.log('工具模式:', toolMode);

      let result;
      
      if (modelType === 'image') {
        // 调用图片生成API
        result = await AIService.generateImage({
          prompt: content,
          modelConfig,
          referenceImages,
          imageCount
        });
      } else {
        // 调用文本生成API
        result = await AIService.generateText({
          prompt: content,
          modelConfig,
          referenceImages
        });
      }

      if (result.success) {
        const messageData: any = {
          role: 'assistant',
          content: result.content || '生成完成',
          timestamp: Date.now(),
        };
        
        // 如果有生成的图片URL，添加到消息中
        if (result.imageUrl) {
          messageData.imageUrl = result.imageUrl;
        }
        
        addMessage(messageData);
      } else {
        // API调用失败时的处理
        addMessage({
          role: 'assistant',
          content: `❌ ${result.error}`,
          timestamp: Date.now(),
        });
      }
      
    } catch (error) {
      console.error('Failed to send message:', error);
      addMessage({
        role: 'assistant',
        content: '抱歉，消息发送失败，请重试。',
        timestamp: Date.now(),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div 
      className="bg-white border-l border-gray-300 flex flex-col transition-all duration-300 flex-shrink-0"
      style={{ 
        width: isExpanded ? `${width}px` : '48px'
      }}
    >
      {/* 头部 */}
      <div className="p-4 border-b border-gray-200 flex items-center justify-between">
        {isExpanded ? (
          <>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              <div className="text-sm">
                <div className="flex items-center">
                  {(() => {
                    switch (toolMode) {
                      case 'image':
                        return (
                          <>
                            <span className="text-orange-500 mr-1">🎨</span>
                            <span className="font-medium">图片生成模式</span>
                          </>
                        );
                      case 'text':
                        return (
                          <>
                            <span className="text-blue-500 mr-1">💬</span>
                            <span className="font-medium">文本生成模式</span>
                          </>
                        );
                      case 'agent':
                        return (
                          <>
                            <span className="text-purple-500 mr-1">🤖</span>
                            <span className="font-medium">AI Agent 模式</span>
                          </>
                        );
                      case 'auto':
                      default:
                        return referenceImages.length > 0 ? (
                          <>
                            <span className="text-orange-500 mr-1">🎨</span>
                            <span className="font-medium">智能模式 (图片)</span>
                          </>
                        ) : (
                          <>
                            <span className="text-blue-500 mr-1">💬</span>
                            <span className="font-medium">智能模式 (文本)</span>
                          </>
                        );
                    }
                  })()}
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowModelSelector(!showModelSelector)}
              className="p-1 text-gray-500 hover:text-gray-700 rounded"
            >
              <Cog6ToothIcon className="w-5 h-5" />
            </button>
          </>
        ) : (
          <button
            onClick={handleToggleExpand}
            className="w-full p-1 hover:bg-gray-100 rounded"
          >
            <ArrowLeftIcon className="w-5 h-5 mx-auto" />
          </button>
        )}
      </div>

      {/* 内容区域 */}
      {isExpanded && (
        <>
          {/* 模型选择器 */}
          {showModelSelector && <ModelSelector />}
          
          {/* 参考图片 */}
          <ReferenceImages />

          {/* 消息列表 */}
          <div className="flex-1 min-h-0">
            <MessageList messages={messages} isLoading={isLoading} />
          </div>

          {/* 输入框 */}
          <div className="border-t border-gray-200">
            <InputBox onSend={handleSendMessage} disabled={isLoading} />
          </div>
        </>
      )}
    </div>
  );
}