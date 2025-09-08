// Google AI API 测试工具
export async function testGoogleAPI(apiUrl: string, apiKey: string, testPrompt: string) {
  try {
    const response = await fetch(`${apiUrl}?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: testPrompt }]
        }],
        generationConfig: {
          maxOutputTokens: 50
        }
      })
    });

    if (response.ok) {
      return {
        success: true,
        message: 'Google AI API连接正常'
      };
    } else {
      const error = await response.json();
      return {
        success: false,
        message: `Google AI API错误: ${error.error?.message || response.statusText}`
      };
    }
  } catch (error) {
    return {
      success: false,
      message: `Google AI API连接失败: ${error instanceof Error ? error.message : '未知错误'}`
    };
  }
}