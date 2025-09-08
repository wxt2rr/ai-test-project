'use client';

import { useEffect, useRef } from 'react';
import type { Message } from '@/types';

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
}

export default function MessageList({ messages, isLoading }: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      {messages.length === 0 ? (
        <div className="text-center text-gray-500 mt-8">
          <div className="mb-4 text-4xl">🤖</div>
          <p>开始与 AI 助手对话</p>
          <p className="text-sm mt-2">您可以：</p>
          <ul className="text-sm mt-2 space-y-1 text-left max-w-48 mx-auto">
            <li>• 描述创意想法</li>
            <li>• 请求生成图像</li>
            <li>• 寻求设计建议</li>
            <li>• 讨论项目方案</li>
          </ul>
        </div>
      ) : (
        <>
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${
                message.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2 ${
                  message.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <div className="whitespace-pre-wrap break-words">
                  {message.content}
                </div>
                
                {/* 显示参考图片 */}
                {message.referenceImages && message.referenceImages.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {message.referenceImages.map((img) => (
                      <div key={img.id} className="relative">
                        <img
                          src={img.url}
                          alt={img.name || '参考图'}
                          className="w-16 h-16 object-cover rounded border"
                        />
                        {/* 类型标识 */}
                        <div className="absolute -top-1 -left-1">
                          {img.type === 'upload' ? (
                            <div className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center">
                              <span className="text-xs text-white">📁</span>
                            </div>
                          ) : (
                            <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                              <span className="text-xs text-white">✂️</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {message.imageUrl && (
                  <img
                    src={message.imageUrl}
                    alt="Generated content"
                    className="mt-2 rounded max-w-full"
                  />
                )}
                <div
                  className={`text-xs mt-1 ${
                    message.role === 'user'
                      ? 'text-blue-100'
                      : 'text-gray-500'
                  }`}
                >
                  {formatTime(message.timestamp)}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 text-gray-800 rounded-lg px-4 py-2">
                <div className="flex items-center space-x-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
}