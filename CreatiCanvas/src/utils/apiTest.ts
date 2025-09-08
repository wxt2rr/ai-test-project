import type { ModelConfig } from '@/types';
import { testGoogleAPI } from './googleApiTest';

export async function testAPIConnection(modelConfig: ModelConfig): Promise<{
  success: boolean;
  message: string;
}> {
  try {
    if (!modelConfig.apiKey) {
      return {
        success: false,
        message: 'API Key未配置'
      };
    }

    // 根据模型类型进行简单测试
    if (modelConfig.type === 'text') {
      return await testTextAPI(modelConfig);
    } else {
      return await testImageAPI(modelConfig);
    }
  } catch (error) {
    return {
      success: false,
      message: error instanceof Error ? error.message : '连接测试失败'
    };
  }
}

async function testTextAPI(modelConfig: ModelConfig) {
  const testPrompt = 'Hello, please respond with a simple greeting.';
  
  let requestBody: any;
  let headers: any;

  // 根据不同的文本模型构造请求
  if (modelConfig.id.startsWith('gpt')) {
    // OpenAI格式
    requestBody = {
      model: modelConfig.id,
      messages: [{ role: 'user', content: testPrompt }],
      max_tokens: 50
    };
    headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${modelConfig.apiKey}`
    };
  } else if (modelConfig.id.includes('claude')) {
    // Anthropic格式
    requestBody = {
      model: modelConfig.id,
      max_tokens: 50,
      messages: [{ role: 'user', content: testPrompt }]
    };
    headers = {
      'Content-Type': 'application/json',
      'x-api-key': modelConfig.apiKey,
      'anthropic-version': '2023-06-01'
    };
  } else if (modelConfig.id.includes('gemini') || modelConfig.name.includes('Gemini') || modelConfig.id.includes('google')) {
    // Google AI格式
    const apiUrl = modelConfig.endpoint.includes('generateContent') 
      ? modelConfig.endpoint 
      : `${modelConfig.endpoint}:generateContent`;
      
    return testGoogleAPI(apiUrl, modelConfig.apiKey, testPrompt);
  } else {
    return {
      success: false,
      message: '不支持的文本模型类型'
    };
  }

  const response = await fetch(modelConfig.endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(requestBody)
  });

  if (response.ok) {
    return {
      success: true,
      message: 'API连接正常'
    };
  } else {
    const error = await response.json();
    return {
      success: false,
      message: `API错误: ${error.error?.message || response.statusText}`
    };
  }
}

async function testImageAPI(modelConfig: ModelConfig) {
  const testPrompt = 'a simple test image';
  
  let requestBody: any;
  let headers: any;

  if (modelConfig.id.startsWith('dall-e')) {
    // OpenAI DALL-E格式
    requestBody = {
      model: modelConfig.id,
      prompt: testPrompt,
      n: 1,
      size: '256x256'  // 使用最小尺寸节省配额
    };
    headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${modelConfig.apiKey}`
    };
  } else if (modelConfig.id.includes('imagen') || modelConfig.id.includes('google') || modelConfig.name.includes('Google')) {
    // Google Imagen 格式 (简化测试)
    return {
      success: true,
      message: 'Google Imagen API 配置检查通过，实际测试需要完整的 Google Cloud 认证'
    };
  } else if (modelConfig.id.includes('gemini-2.5-flash-image')) {
    // Gemini 2.5 Flash Image 测试
    return await testGeminiFlashImage(modelConfig);
  } else {
    return {
      success: false,
      message: '暂不支持测试此图像模型'
    };
  }

  const response = await fetch(modelConfig.endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(requestBody)
  });

  if (response.ok) {
    return {
      success: true,
      message: 'API连接正常'
    };
  } else {
    const error = await response.json();
    return {
      success: false,
      message: `API错误: ${error.error?.message || response.statusText}`
    };
  }
}

async function testGeminiFlashImage(modelConfig: ModelConfig) {
  try {
    const testPrompt = '生成一个简单的测试图片';
    
    const messages = [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: testPrompt
          }
        ]
      }
    ];

    const response = await fetch(modelConfig.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${modelConfig.apiKey}`
      },
      body: JSON.stringify({
        model: modelConfig.id,
        messages: messages,
        stream: false, // 测试时使用非流式响应
        max_tokens: 100
      })
    });

    if (response.ok) {
      const data = await response.json();
      return {
        success: true,
        message: `Gemini 2.5 Flash Image API连接正常 - ${data.choices?.[0]?.message?.content ? '响应正常' : '连接成功'}`
      };
    } else {
      const error = await response.json();
      return {
        success: false,
        message: `Gemini Flash Image API错误: ${error.error?.message || response.statusText}`
      };
    }
  } catch (error: any) {
    return {
      success: false,
      message: `Gemini Flash Image API连接失败: ${error.message}`
    };
  }
}