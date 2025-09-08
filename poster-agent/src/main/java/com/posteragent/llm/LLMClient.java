package com.posteragent.llm;

import com.posteragent.config.SystemConfig;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

/**
 * LLM客户端抽象类
 */
public abstract class LLMClient {

    protected static final Logger logger = LoggerFactory.getLogger(LLMClient.class);

    protected SystemConfig.LLMConfig config;

    public LLMClient(SystemConfig config) {
        this.config = config.getLlm();
    }

    /**
     * 发送聊天消息
     */
    public abstract CompletableFuture<LLMResponse> chat(List<LLMMessage> messages);

    /**
     * 发送聊天消息（同步版本）
     */
    public abstract LLMResponse chatSync(List<LLMMessage> messages);

    /**
     * 生成文本
     */
    public abstract CompletableFuture<String> generateText(String prompt);

    /**
     * 生成文本（同步版本）
     */
    public abstract String generateTextSync(String prompt);

    /**
     * 分析图像
     */
    public abstract CompletableFuture<LLMResponse> analyzeImage(String imageUrl, String prompt);

    /**
     * 获取模型信息
     */
    public abstract String getModelInfo();

    /**
     * 检查连接状态
     */
    public abstract boolean isConnected();

    /**
     * LLM消息类
     */
    public static class LLMMessage {
        private String role; // system, user, assistant
        private String content;
        private List<String> images; // 图片URL列表

        public LLMMessage() {
        }

        public LLMMessage(String role, String content) {
            this.role = role;
            this.content = content;
        }

        public LLMMessage(String role, String content, List<String> images) {
            this.role = role;
            this.content = content;
            this.images = images;
        }

        // Getters and Setters
        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }

        public List<String> getImages() {
            return images;
        }

        public void setImages(List<String> images) {
            this.images = images;
        }
    }

    /**
     * LLM响应类
     */
    public static class LLMResponse {
        private String content;
        private String model;
        private long tokensUsed;
        private long totalTokens;
        private Map<String, Object> metadata;
        private boolean success;
        private String errorMessage;

        public LLMResponse() {
        }

        public LLMResponse(String content) {
            this.content = content;
            this.success = true;
        }

        public LLMResponse(String content, String model, long tokensUsed) {
            this.content = content;
            this.model = model;
            this.tokensUsed = tokensUsed;
            this.success = true;
        }

        public static LLMResponse error(String errorMessage) {
            LLMResponse response = new LLMResponse();
            response.success = false;
            response.errorMessage = errorMessage;
            return response;
        }

        // Getters and Setters
        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }

        public String getModel() {
            return model;
        }

        public void setModel(String model) {
            this.model = model;
        }

        public long getTokensUsed() {
            return tokensUsed;
        }

        public void setTokensUsed(long tokensUsed) {
            this.tokensUsed = tokensUsed;
        }

        public long getTotalTokens() {
            return totalTokens;
        }

        public void setTotalTokens(long totalTokens) {
            this.totalTokens = totalTokens;
        }

        public Map<String, Object> getMetadata() {
            return metadata;
        }

        public void setMetadata(Map<String, Object> metadata) {
            this.metadata = metadata;
        }

        public boolean isSuccess() {
            return success;
        }

        public void setSuccess(boolean success) {
            this.success = success;
        }

        public String getErrorMessage() {
            return errorMessage;
        }

        public void setErrorMessage(String errorMessage) {
            this.errorMessage = errorMessage;
        }
    }
} 