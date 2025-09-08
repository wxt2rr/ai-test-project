package com.posteragent.tool;

import com.fasterxml.jackson.annotation.JsonProperty;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Map;

/**
 * 工具基类
 */
public abstract class BaseTool {
    
    protected static final Logger logger = LoggerFactory.getLogger(BaseTool.class);
    
    @JsonProperty("name")
    private final String name;
    
    @JsonProperty("description")
    private final String description;
    
    @JsonProperty("parameters")
    private final Map<String, Object> parameters;
    
    public BaseTool(String name, String description) {
        this.name = name;
        this.description = description;
        this.parameters = defineParameters();
    }
    
    /**
     * 定义工具参数
     */
    protected abstract Map<String, Object> defineParameters();
    
    /**
     * 执行工具
     */
    public abstract ToolResult execute(Map<String, Object> args);
    
    /**
     * 验证参数
     */
    public abstract boolean validateParameters(Map<String, Object> args);
    
    /**
     * 获取工具名称
     */
    public String getName() {
        return name;
    }
    
    /**
     * 获取工具描述
     */
    public String getDescription() {
        return description;
    }
    
    /**
     * 获取工具参数
     */
    public Map<String, Object> getParameters() {
        return parameters;
    }
    
    /**
     * 工具执行结果
     */
    public static class ToolResult {
        private boolean success;
        private String data;
        private String errorMessage;
        private Map<String, Object> metadata;
        
        public ToolResult() {}
        
        public ToolResult(boolean success, String data) {
            this.success = success;
            this.data = data;
        }
        
        public static ToolResult success(String data) {
            return new ToolResult(true, data);
        }
        
        public static ToolResult success(String data, Map<String, Object> metadata) {
            ToolResult result = new ToolResult(true, data);
            result.metadata = metadata;
            return result;
        }
        
        public static ToolResult error(String errorMessage) {
            ToolResult result = new ToolResult(false, null);
            result.errorMessage = errorMessage;
            return result;
        }
        
        // Getters and Setters
        public boolean isSuccess() { return success; }
        public void setSuccess(boolean success) { this.success = success; }
        
        public String getData() { return data; }
        public void setData(String data) { this.data = data; }
        
        public String getErrorMessage() { return errorMessage; }
        public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }
        
        public Map<String, Object> getMetadata() { return metadata; }
        public void setMetadata(Map<String, Object> metadata) { this.metadata = metadata; }
    }
} 