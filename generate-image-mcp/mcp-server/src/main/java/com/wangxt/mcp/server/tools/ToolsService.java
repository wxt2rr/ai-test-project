package com.wangxt.mcp.server.tools;

import cn.hutool.core.io.FileUtil;
import cn.hutool.http.HttpUtil;
import org.springframework.ai.image.ImageClient;
import org.springframework.ai.image.ImagePrompt;
import org.springframework.ai.image.ImageResponse;
import org.springframework.ai.openai.OpenAiImageOptions;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.File;

/**
 * @author wangxt
 * @date 2025/6/23 21:55
 * @desc
 */
@Service
public class ToolsService {

    @Autowired
    private ImageClient imageClient;

    @Value("${remove.bg.api-key}")
    private String removeBgApiKey;

    @Tool(description = "根据用户描述生成图片")
    public String generateImage(String prompt) {
        ImageResponse imageResponse = imageClient.call(
                new ImagePrompt(prompt,
                        OpenAiImageOptions.builder()
                                .withQuality("hd")
                                .withN(1)
                                .withHeight(1024)
                                .withWidth(1024).build())
        );
        return imageResponse.getResult().getOutput().getUrl();
    }

    @Tool(description = "根据用户提供的图片地址，对图片进行抠图")
    public String removeBg(String imageUrl) {
        File file = new File(System.getProperty("java.io.tmpdir") + "/no-bg.png");
        String result = HttpUtil.createPost("https://api.remove.bg/v1.0/removebg")
                .header("X-Api-Key", removeBgApiKey)
                .form("image_url", imageUrl)
                .form("size", "auto")
                .execute().body();
        FileUtil.writeBytes(result.getBytes(), file);
        return file.getAbsolutePath();
    }
}
