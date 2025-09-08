import type { ModelConfig, ReferenceImage } from '@/types';

interface TextGenerationParams {
  prompt: string;
  modelConfig: ModelConfig;
  referenceImages?: ReferenceImage[];
}

interface ImageGenerationParams {
  prompt: string;
  modelConfig: ModelConfig;
  referenceImages: ReferenceImage[];
  imageCount?: number;
}

interface AgentParams {
  prompt: string;
  referenceImages?: ReferenceImage[];
  context?: any; // 上下文信息，比如当前画布状态
}

interface AIResponse {
  success: boolean;
  content?: string;
  imageUrl?: string;
  error?: string;
}

export class AIService {
  
  /**
   * Agent模式处理
   */
  static async processAgentRequest(params: AgentParams): Promise<AIResponse> {
    const { prompt, referenceImages, context } = params;
    
    try {
      // Agent模式的核心逻辑
      // 1. 分析用户意图
      const intent = await this.analyzeUserIntent(prompt);
      
      // 2. 根据意图选择合适的工具链
      const toolChain = await this.selectToolChain(intent, referenceImages, context);
      
      // 3. 执行工具链
      const result = await this.executeToolChain(toolChain, prompt, referenceImages, context);
      
      return result;
    } catch (error) {
      console.error('Agent processing failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Agent处理失败'
      };
    }
  }

  /**
   * 分析用户意图
   */
  private static async analyzeUserIntent(prompt: string): Promise<string> {
    // 简单的意图识别逻辑，后续可以使用NLP模型
    if (prompt.includes('生成') || prompt.includes('创建') || prompt.includes('画')) {
      return 'generate';
    } else if (prompt.includes('分析') || prompt.includes('优化') || prompt.includes('建议')) {
      return 'analyze';
    } else if (prompt.includes('修改') || prompt.includes('调整') || prompt.includes('编辑')) {
      return 'edit';
    } else {
      return 'general';
    }
  }

  /**
   * 选择工具链
   */
  private static async selectToolChain(
    intent: string, 
    referenceImages?: ReferenceImage[], 
    context?: any
  ): Promise<string[]> {
    const hasImages = referenceImages && referenceImages.length > 0;
    
    switch (intent) {
      case 'generate':
        return hasImages ? ['image_analysis', 'image_generation'] : ['image_generation'];
      case 'analyze':
        return hasImages ? ['image_analysis', 'text_generation'] : ['context_analysis', 'text_generation'];
      case 'edit':
        return ['image_analysis', 'image_generation', 'comparison'];
      default:
        return ['text_generation'];
    }
  }

  /**
   * 执行工具链
   */
  private static async executeToolChain(
    toolChain: string[], 
    prompt: string, 
    referenceImages?: ReferenceImage[], 
    context?: any
  ): Promise<AIResponse> {
    // 目前返回一个模拟结果，后续可以实现真正的工具链执行
    const steps = toolChain.map(tool => {
      switch (tool) {
        case 'image_analysis': return '📸 分析参考图片';
        case 'image_generation': return '🎨 生成图片内容';
        case 'text_generation': return '📝 生成文本回复';
        case 'context_analysis': return '🔍 分析当前上下文';
        case 'comparison': return '🔄 对比分析结果';
        default: return `🔧 执行${tool}`;
      }
    });

    return {
      success: true,
      content: `🤖 Agent执行完成\n\n执行步骤：\n${steps.map((step, i) => `${i + 1}. ${step}`).join('\n')}\n\n任务：${prompt}\n\n结果：Agent已分析您的需求并规划了执行方案。\n\n💡 提示：Agent模式仍在开发中，未来将支持更复杂的多步骤任务执行。`
    };
  }

  /**
   * 调用文本生成模型
   */
  static async generateText(params: TextGenerationParams): Promise<AIResponse> {
    const { prompt, modelConfig, referenceImages } = params;
    
    try {
      if (!modelConfig.apiKey) {
        throw new Error(`请先配置 ${modelConfig.name} 的 API Key`);
      }

      // 根据不同模型调用不同的API
      switch (modelConfig.id) {
        case 'gpt-4':
        case 'gpt-3.5-turbo':
          return await this.callOpenAIText(prompt, modelConfig, referenceImages);
        
        case 'claude-3-sonnet':
        case 'claude-3-haiku':
          return await this.callAnthropicText(prompt, modelConfig, referenceImages);
        
        case 'gemini-pro':
        case 'gemini-pro-vision':
        case 'gemini-1.5-pro':
        case 'gemini-1.5-flash':
        case '谷歌':
        case 'google':
          return await this.callGoogleText(prompt, modelConfig, referenceImages);
        
        default:
          return await this.callGenericText(prompt, modelConfig, referenceImages);
      }
    } catch (error) {
      console.error('Text generation failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '文本生成失败'
      };
    }
  }

  /**
   * 调用图片生成模型
   */
  static async generateImage(params: ImageGenerationParams): Promise<AIResponse> {
    const { prompt, modelConfig, referenceImages, imageCount = 1 } = params;
    
    try {
      if (!modelConfig.apiKey) {
        throw new Error(`请先配置 ${modelConfig.name} 的 API Key`);
      }

      // 根据不同模型调用不同的API
      switch (modelConfig.id) {
        case 'dall-e-3':
        case 'dall-e-2':
          return await this.callOpenAIImage(prompt, modelConfig, referenceImages, imageCount);
        
        case 'midjourney':
          return await this.callMidjourneyImage(prompt, modelConfig, referenceImages, imageCount);
        
        case 'stable-diffusion':
          return await this.callStableDiffusion(prompt, modelConfig, referenceImages, imageCount);
        
        case 'imagen-2':
        case 'imagen-3':
        case 'google-imagen':
        case '谷歌':
        case 'google':
        case 'gemini-imagen': // 添加可能的Gemini图片模型支持
          return await this.callGoogleImage(prompt, modelConfig, referenceImages, imageCount);
        
        case 'gemini-2.5-flash-image':
        case 'gemini-2.5-flash-image-preview':
          return await this.callGeminiFlashImage(prompt, modelConfig, referenceImages, imageCount);
        
        default:
          return await this.callGenericImage(prompt, modelConfig, referenceImages, imageCount);
      }
    } catch (error) {
      console.error('Image generation failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '图片生成失败'
      };
    }
  }

  /**
   * OpenAI GPT 文本生成
   */
  private static async callOpenAIText(
    prompt: string, 
    modelConfig: ModelConfig, 
    referenceImages?: ReferenceImage[]
  ): Promise<AIResponse> {
    const messages = [];
    
    // 构建系统消息
    messages.push({
      role: 'system',
      content: 'You are a creative AI assistant helping users with design and creative tasks.'
    });

    // 如果有参考图，添加图片分析提示
    if (referenceImages && referenceImages.length > 0) {
      messages.push({
        role: 'user',
        content: [
          {
            type: 'text',
            text: `我上传了 ${referenceImages.length} 张参考图片，请基于这些图片来回答我的问题：${prompt}`
          },
          ...referenceImages.map(img => ({
            type: 'image_url',
            image_url: {
              url: img.url
            }
          }))
        ]
      });
    } else {
      messages.push({
        role: 'user',
        content: prompt
      });
    }

    const response = await fetch(modelConfig.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${modelConfig.apiKey}`
      },
      body: JSON.stringify({
        model: modelConfig.id,
        messages,
        max_tokens: modelConfig.maxTokens || 4000,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || `API请求失败: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      success: true,
      content: data.choices[0]?.message?.content || '生成内容为空'
    };
  }

  /**
   * OpenAI DALL-E 图片生成
   */
  private static async callOpenAIImage(
    prompt: string,
    modelConfig: ModelConfig, 
    referenceImages: ReferenceImage[],
    imageCount: number
  ): Promise<AIResponse> {
    // 构建增强的提示词，包含参考图片的描述
    let enhancedPrompt = prompt;
    if (referenceImages.length > 0) {
      enhancedPrompt = `Based on the reference images provided, create: ${prompt}. Please maintain similar style, color palette, and artistic approach as shown in the reference images.`;
    }

    const response = await fetch(modelConfig.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${modelConfig.apiKey}`
      },
      body: JSON.stringify({
        model: modelConfig.id,
        prompt: enhancedPrompt,
        n: imageCount,
        size: '1024x1024',
        quality: 'standard'
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || `API请求失败: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      success: true,
      content: `已生成 ${imageCount} 张图片`,
      imageUrl: data.data[0]?.url || ''
    };
  }

  /**
   * Anthropic Claude 文本生成
   */
  private static async callAnthropicText(
    prompt: string,
    modelConfig: ModelConfig,
    referenceImages?: ReferenceImage[]
  ): Promise<AIResponse> {
    let content = prompt;
    
    if (referenceImages && referenceImages.length > 0) {
      content = `我上传了 ${referenceImages.length} 张参考图片，请基于这些图片来回答我的问题：${prompt}`;
    }

    const response = await fetch(modelConfig.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': modelConfig.apiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: modelConfig.id,
        max_tokens: modelConfig.maxTokens || 4000,
        messages: [
          {
            role: 'user',
            content
          }
        ]
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || `API请求失败: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      success: true,
      content: data.content[0]?.text || '生成内容为空'
    };
  }

  /**
   * Google AI (Gemini) 文本生成
   */
  private static async callGoogleText(
    prompt: string,
    modelConfig: ModelConfig,
    referenceImages?: ReferenceImage[]
  ): Promise<AIResponse> {
    try {
      // 构建请求内容
      const parts: any[] = [{ text: prompt }];
      
      // 如果有参考图片，添加到请求中
      if (referenceImages && referenceImages.length > 0) {
        for (const img of referenceImages) {
          if (img.url.startsWith('data:')) {
            // 处理 base64 图片
            const base64Data = img.url.split(',')[1];
            const mimeType = img.url.split(';')[0].split(':')[1];
            
            parts.push({
              inline_data: {
                mime_type: mimeType,
                data: base64Data
              }
            });
          }
        }
      }

      // Google AI API 端点通常是 https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent
      const apiUrl = modelConfig.endpoint.includes('generateContent') 
        ? modelConfig.endpoint 
        : `${modelConfig.endpoint}:generateContent`;

      const response = await fetch(`${apiUrl}?key=${modelConfig.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: parts
          }],
          generationConfig: {
            maxOutputTokens: modelConfig.maxTokens || 2048,
            temperature: 0.7
          }
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || `Google AI API请求失败: ${response.status}`);
      }

      const data = await response.json();
      
      return {
        success: true,
        content: data.candidates?.[0]?.content?.parts?.[0]?.text || 'Google AI 生成内容为空'
      };
    } catch (error) {
      console.error('Google AI Text generation failed:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Google AI 文本生成失败'
      };
    }
  }

  /**
   * 通用文本生成（兼容其他API）
   */
  private static async callGenericText(
    prompt: string,
    modelConfig: ModelConfig,
    referenceImages?: ReferenceImage[]
  ): Promise<AIResponse> {
    // 检查是否是图片模型被错误地用于文本生成
    if (modelConfig.type === 'image') {
      return {
        success: false,
        error: `模型 "${modelConfig.name}" 是图片生成模型，不能用于文本生成。请在设置中选择正确的文本生成模型（如 GPT-4、Claude、Gemini 等）`
      };
    }
    
    // 对于未知模型，返回友好提示
    return {
      success: false,
      error: `暂不支持文本模型 "${modelConfig.name}" (ID: ${modelConfig.id})。当前支持的文本模型：GPT-4、GPT-3.5、Claude 3、Gemini Pro 等`
    };
  }

  /**
   * Midjourney 图片生成（需要第三方服务）
   */
  private static async callMidjourneyImage(
    prompt: string,
    modelConfig: ModelConfig,
    referenceImages: ReferenceImage[],
    imageCount: number
  ): Promise<AIResponse> {
    // Midjourney通常需要通过第三方API服务
    return {
      success: false,
      error: 'Midjourney 需要通过第三方服务调用，请配置相应的代理API'
    };
  }

  /**
   * Stable Diffusion 图片生成
   */
  private static async callStableDiffusion(
    prompt: string,
    modelConfig: ModelConfig,
    referenceImages: ReferenceImage[],
    imageCount: number
  ): Promise<AIResponse> {
    // 这里可以接入Stability AI API或自部署的Stable Diffusion
    return {
      success: false,
      error: 'Stable Diffusion 集成开发中，请先使用其他图片模型'
    };
  }

  /**
   * Gemini 2.5 Flash Image 图片生成
   */
  private static async callGeminiFlashImage(
    prompt: string,
    modelConfig: ModelConfig,
    referenceImages: ReferenceImage[],
    imageCount: number
  ): Promise<AIResponse> {
    try {
      // 构建消息内容
      const content: any[] = [
        {
          type: 'text',
          text: prompt
        }
      ];

      // 添加参考图片（如果有）
      if (referenceImages && referenceImages.length > 0) {
        for (const refImage of referenceImages) {
          content.push({
            type: 'image_url',
            image_url: {
              url: refImage.url
            }
          });
        }
      }

      const messages = [
        {
          role: 'user',
          content: content
        }
      ];

      // 使用流式请求（根据文档要求）
      const response = await fetch(modelConfig.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${modelConfig.apiKey}`
        },
        body: JSON.stringify({
          model: modelConfig.id,
          messages: messages,
          stream: true, // 必须使用流式响应
          max_tokens: modelConfig.maxTokens || 4000,
          temperature: 0.7
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || `Gemini Flash Image API请求失败: ${response.status}`);
      }

      // 处理流式响应
      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('无法读取流式响应');
      }

      let fullContent = '';
      const decoder = new TextDecoder();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n').filter(line => line.trim() !== '');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;

              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content;
                if (content) {
                  fullContent += content;
                }
              } catch (e) {
                // 忽略解析错误的行
                continue;
              }
            }
          }
        }
      } finally {
        reader.releaseLock();
      }

      // 提取base64图片数据
      const base64Pattern = /data:image\/[^;]+;base64,([A-Za-z0-9+/=]+)/g;
      const matches = fullContent.match(base64Pattern);
      
      if (matches && matches.length > 0) {
        // 返回第一张生成的图片
        return {
          success: true,
          content: `已使用 Gemini 2.5 Flash Image 生成 ${matches.length} 张图片`,
          imageUrl: matches[0] // 返回base64数据作为imageUrl
        };
      } else {
        // 如果没有找到图片，但有文字内容
        return {
          success: true,
          content: fullContent || '图片生成完成，但未检测到图片数据'
        };
      }

    } catch (error) {
      console.error('Gemini Flash Image generation failed:', error);
      return {
        success: false,
        error: `Gemini Flash Image 生成失败: ${error instanceof Error ? error.message : '未知错误'}`
      };
    }
  }

  /**
   * Google AI (Imagen) 图片生成
   */
  private static async callGoogleImage(
    prompt: string,
    modelConfig: ModelConfig,
    referenceImages: ReferenceImage[],
    imageCount: number
  ): Promise<AIResponse> {
    try {
      // 检查是否是兔子API端点
      const isTuziAPI = modelConfig.endpoint.includes('api.tu-zi.com');
      
      if (isTuziAPI) {
        // 使用类似ChatGPT的格式调用兔子API
        const content: any[] = [
          {
            type: 'text',
            text: prompt
          }
        ];

        // 添加参考图片（如果有）
        if (referenceImages && referenceImages.length > 0) {
          for (const refImage of referenceImages) {
            content.push({
              type: 'image_url',
              image_url: {
                url: refImage.url
              }
            });
          }
        }

        const messages = [
          {
            role: 'user',
            content: content
          }
        ];

        const response = await fetch(modelConfig.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${modelConfig.apiKey}`
          },
          body: JSON.stringify({
            model: modelConfig.id, // 添加必需的model参数
            messages: messages,
            max_tokens: modelConfig.maxTokens || 4000,
            temperature: 0.7
          })
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error?.message || `Google Imagen API请求失败: ${response.status}`);
        }

        const data = await response.json();
        const responseContent = data.choices?.[0]?.message?.content || '';
        
        // 尝试提取base64图片数据
        const base64Pattern = /data:image\/[^;]+;base64,([A-Za-z0-9+/=]+)/g;
        const matches = responseContent.match(base64Pattern);
        
        if (matches && matches.length > 0) {
          return {
            success: true,
            content: `已使用 Google Imagen 生成 ${matches.length} 张图片`,
            imageUrl: matches[0]
          };
        } else {
          return {
            success: true,
            content: responseContent || '图片生成完成，但未检测到图片数据'
          };
        }
      } else {
        // 原始的Google Cloud Imagen API调用格式
        let enhancedPrompt = prompt;
        if (referenceImages.length > 0) {
          enhancedPrompt = `Create an image based on these reference images with the following description: ${prompt}`;
        }

        const response = await fetch(modelConfig.endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${modelConfig.apiKey}`,
          },
          body: JSON.stringify({
            prompt: enhancedPrompt,
            num_images: imageCount,
            image_size: '1024x1024',
            reference_images: referenceImages.map(img => img.url).filter(url => url)
          })
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error?.message || `Google Imagen API请求失败: ${response.status}`);
        }

        const data = await response.json();
        
        return {
          success: true,
          content: `已使用 Google Imagen 生成 ${imageCount} 张图片`,
          imageUrl: data.images?.[0]?.url || data.image_url || ''
        };
      }
    } catch (error) {
      console.error('Google Imagen generation failed:', error);
      return {
        success: false,
        error: `Google Imagen 生成失败: ${error instanceof Error ? error.message : '未知错误'}`
      };
    }
  }

  /**
   * 通用图片生成
   */
  private static async callGenericImage(
    prompt: string,
    modelConfig: ModelConfig,
    referenceImages: ReferenceImage[],
    imageCount: number
  ): Promise<AIResponse> {
    // 检查是否是文本模型被错误地用于图片生成
    if (modelConfig.type === 'text') {
      return {
        success: false,
        error: `模型 "${modelConfig.name}" 是文本生成模型，不能用于图片生成。请在设置中选择正确的图片生成模型（如 DALL-E 3、Google Imagen 等）`
      };
    }
    
    return {
      success: false,
      error: `暂不支持图片模型 "${modelConfig.name}" (ID: ${modelConfig.id})。当前支持的图片模型：DALL-E 2/3、Midjourney、Google Imagen、Stable Diffusion`
    };
  }
}