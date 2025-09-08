package com.posteragent.llm;

import com.alibaba.fastjson.JSON;
import com.alibaba.fastjson.JSONObject;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.openai.client.okhttp.OpenAIOkHttpClient;
import com.openai.core.JsonObject;
import com.openai.models.ChatCompletion;
import com.openai.models.ChatCompletionCreateParams;
import com.openai.models.ChatCompletionStreamOptions;
import com.openai.models.CompletionUsage;
import com.posteragent.config.SystemConfig;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.time.Duration;
import java.util.*;
import java.util.concurrent.CompletableFuture;

/**
 * OpenAI客户端实现
 */
@Component
public class OpenAIClient extends LLMClient {
    private final com.openai.client.OpenAIClient client;
    private final ObjectMapper objectMapper;

    public OpenAIClient(SystemConfig config) {
        super(config);
        SystemConfig.LLMConfig llmConfig = config.getLlm();
        this.objectMapper = new ObjectMapper();
        this.client = OpenAIOkHttpClient.builder()
                .apiKey(llmConfig.getApiKey())
                .baseUrl(llmConfig.getBaseUrl())
                .build();
    }

    @Override
    public CompletableFuture<LLMResponse> chat(List<LLMMessage> messages) {
        System.out.println("请求原始参数 " + JSON.toJSONString(messages));
        Map<String, String> stringStringMap = buildChatRequest(messages);
        ChatCompletionCreateParams params = ChatCompletionCreateParams.builder()
                .addUserMessage(stringStringMap.get("user"))
                .addSystemMessage(stringStringMap.get("system"))
                .model("qwen-plus")
                .build();
        System.out.println("请求大模型参数 " + JSON.toJSONString(params.messages()));
        ChatCompletion chatCompletion = client.chat().completions().create(params);
        System.out.println("请求大模型结果" + JSON.toJSONString(chatCompletion.choices()));
        return CompletableFuture.completedFuture(parseChatResponse(chatCompletion));
    }

    @Override
    public LLMResponse chatSync(List<LLMMessage> messages) {
        try {
            return chat(messages).get();
        } catch (Exception e) {
            logger.error("Chat request failed", e);
            return LLMResponse.error("Chat request failed: " + e.getMessage());
        }
    }

    @Override
    public CompletableFuture<String> generateText(String prompt) {
        List<LLMMessage> messages = new ArrayList<>();
        messages.add(new LLMMessage("user", prompt));

        return chat(messages)
                .thenApply(response -> response.isSuccess() ? response.getContent() : null);
    }

    @Override
    public String generateTextSync(String prompt) {
        try {
            return generateText(prompt).get();
        } catch (Exception e) {
            logger.error("Text generation failed", e);
            return null;
        }
    }

    @Override
    public CompletableFuture<LLMResponse> analyzeImage(String imageUrl, String prompt) {
        List<LLMMessage> messages = new ArrayList<>();
        messages.add(new LLMMessage("user", prompt, List.of(imageUrl)));

        ChatCompletionCreateParams params = ChatCompletionCreateParams.builder()
                .addUserMessage(Arrays.toString(messages.toArray()))
                .model("qwen-plus")
                .build();
        ChatCompletion chatCompletion = client.chat().completions().create(params);

        return CompletableFuture.completedFuture(parseChatResponse(chatCompletion));
    }

    @Override
    public String getModelInfo() {
        return "OpenAI " + config.getModel();
    }

    @Override
    public boolean isConnected() {
        return true;
    }

    private Map<String, String> buildChatRequest(List<LLMMessage> messages) {
        return convertMessages(messages);
    }

    private Map<String, String> buildVisionRequest(List<LLMMessage> messages) {
        return buildChatRequest(messages);
    }

    private Map<String, String> convertMessages(List<LLMMessage> messages) {
        Map<String, String> map = new HashMap<>();

        for (LLMMessage message : messages) {
            if (message.getImages() != null && !message.getImages().isEmpty()) {
                // 多模态消息
                List<Map<String, Object>> content = new ArrayList<>();

                // 文本部分
                Map<String, Object> textPart = new HashMap<>();
                textPart.put("type", "text");
                textPart.put("text", message.getContent());
                content.add(textPart);

                // 图片部分
                for (String imageUrl : message.getImages()) {
                    Map<String, Object> imagePart = new HashMap<>();
                    imagePart.put("type", "image_url");

                    Map<String, Object> imageUrlObj = new HashMap<>();
                    imageUrlObj.put("url", imageUrl);
                    imagePart.put("image_url", imageUrlObj);

                    content.add(imagePart);
                }

                map.put(message.getRole(), JSON.toJSONString(content));
            } else {
                // 纯文本消息
                map.put(message.getRole(), message.getContent());
            }
        }

        return map;
    }

    private LLMResponse parseChatResponse(ChatCompletion chatCompletion) {
        try {
            List<ChatCompletion.Choice> choices = chatCompletion.choices();
            if (choices != null && choices.size() > 0) {
                ChatCompletion.Choice choice = choices.get(0);
                String content = choice.message().content().get();
                CompletionUsage completionUsage = chatCompletion.usage().get();
                long tokensUsed = completionUsage.totalTokens();

                return new LLMResponse(content, config.getModel(), tokensUsed);
            } else {
                return LLMResponse.error("Invalid response format");
            }
        } catch (Exception e) {
            logger.error("Failed to parse OpenAI response", e);
            return LLMResponse.error("Failed to parse response: " + e.getMessage());
        }
    }
} 