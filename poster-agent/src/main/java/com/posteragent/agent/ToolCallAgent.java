package com.posteragent.agent;

import com.posteragent.llm.LLMClient;
import com.posteragent.llm.LLMClient.LLMMessage;
import com.posteragent.llm.LLMClient.LLMResponse;
import com.posteragent.tool.BaseTool;
import com.posteragent.tool.ToolCollection;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

/**
 * 工具调用Agent基类
 */
public abstract class ToolCallAgent {

    protected static final Logger logger = LoggerFactory.getLogger(ToolCallAgent.class);

    protected String name;
    protected String description;
    protected String systemPrompt;
    protected String nextStepPrompt;
    protected int maxObserve = 10000;
    protected int maxSteps = 20;

    protected LLMClient llmClient;

    protected String howUseTool;
    protected ToolCollection availableTools;
    protected List<String> specialToolNames = new ArrayList<>();

    protected List<LLMMessage> conversationHistory = new ArrayList<>();
    protected int currentStep = 0;

    public ToolCallAgent(LLMClient client) {
        this.llmClient = client;
    }

    /**
     * 运行Agent
     */
    public CompletableFuture<AgentResult> run(String userInput) {
        return CompletableFuture.supplyAsync(() -> {
            try {
                // 初始化对话历史
                conversationHistory.clear();
                currentStep = 0;

                // 添加系统提示
                conversationHistory.add(new LLMMessage("system", String.format(systemPrompt, howUseTool)));

                // 添加用户输入
                conversationHistory.add(new LLMMessage("user", userInput));

                AgentResult result = new AgentResult();
                result.setSuccess(true);
                result.setInput(userInput);

                // 执行Agent逻辑
                while (currentStep < maxSteps) {
                    currentStep++;
                    logger.info("Executing step {} of {}", currentStep, maxSteps);

                    // 获取LLM响应
                    LLMResponse response = llmClient.chatSync(conversationHistory);

                    if (!response.isSuccess()) {
                        result.setSuccess(false);
                        result.setErrorMessage("LLM request failed: " + response.getErrorMessage());
                        break;
                    }

                    // 添加助手响应到历史
                    conversationHistory.add(new LLMMessage("assistant", response.getContent()));

                    // 解析工具调用
                    ToolCall toolCall = parseToolCall(response.getContent());

                    if (toolCall != null) {
                        // 执行工具
                        BaseTool.ToolResult toolResult = executeTool(toolCall);

                        // 添加工具结果到历史
                        String toolResultMessage = formatToolResult(toolCall, toolResult);
                        conversationHistory.add(new LLMMessage("user", toolResultMessage));

                        // 检查是否完成
                        if (isTerminationTool(toolCall.getToolName())) {
                            result.setOutput(toolResult.getData());
                            result.setMetadata(toolResult.getMetadata());
                            break;
                        }
                    } else {
                        // 没有工具调用，可能是最终回答
                        result.setOutput(response.getContent());
                        break;
                    }
                }

                if (currentStep >= maxSteps) {
                    result.setSuccess(false);
                    result.setErrorMessage("Maximum steps reached");
                }

                logger.info("Agent execution completed. Success: {}", result.isSuccess());
                return result;

            } catch (Exception e) {
                logger.error("Agent execution failed", e);
                AgentResult result = new AgentResult();
                result.setSuccess(false);
                result.setErrorMessage("Agent execution failed: " + e.getMessage());
                return result;
            }
        });
    }

    /**
     * 解析工具调用
     */
    protected ToolCall parseToolCall(String content) {
        // 简单的工具调用解析，实际项目中应该使用更复杂的解析逻辑
        if (content.contains("TOOL_CALL:")) {
            String[] parts = content.split("TOOL_CALL:");
            if (parts.length >= 2) {
                String toolCallStr = parts[1].trim();
                String[] toolParts = toolCallStr.split("\\|");

                if (toolParts.length >= 2) {
                    String toolName = toolParts[0].trim();
                    String argsStr = toolParts[1].trim();

                    Map<String, Object> args = parseArguments(argsStr);

                    return new ToolCall(toolName, args);
                }
            }
        }
        return null;
    }

    /**
     * 解析参数
     */
    protected Map<String, Object> parseArguments(String argsStr) {
        Map<String, Object> args = new HashMap<>();

        // 简单的参数解析，格式: key1=value1,key2=value2
        String[] pairs = argsStr.split(",");
        for (String pair : pairs) {
            String[] keyValue = pair.split("=");
            if (keyValue.length == 2) {
                String key = keyValue[0].trim();
                String value = keyValue[1].trim();

                // 尝试转换为数字
                try {
                    if (value.contains(".")) {
                        args.put(key, Double.parseDouble(value));
                    } else {
                        args.put(key, Integer.parseInt(value));
                    }
                } catch (NumberFormatException e) {
                    args.put(key, value);
                }
            }
        }

        return args;
    }

    /**
     * 执行工具
     */
    protected BaseTool.ToolResult executeTool(ToolCall toolCall) {
        logger.info("Executing tool: {} with args: {}", toolCall.getToolName(), toolCall.getArgs());

        BaseTool tool = availableTools.getTool(toolCall.getToolName());
        if (tool == null) {
            return BaseTool.ToolResult.error("Tool not found: " + toolCall.getToolName());
        }

        return tool.execute(toolCall.getArgs());
    }

    /**
     * 格式化工具结果
     */
    protected String formatToolResult(ToolCall toolCall, BaseTool.ToolResult result) {
        if (result.isSuccess()) {
            return String.format("TOOL_RESULT: %s | SUCCESS | %s",
                    toolCall.getToolName(), result.getData());
        } else {
            return String.format("TOOL_RESULT: %s | ERROR | %s",
                    toolCall.getToolName(), result.getErrorMessage());
        }
    }

    /**
     * 检查是否为终止工具
     */
    protected boolean isTerminationTool(String toolName) {
        return specialToolNames.contains(toolName);
    }

    /**
     * 清理资源
     */
    public void cleanup() {
        conversationHistory.clear();
        currentStep = 0;
    }

    /**
     * 工具调用类
     */
    public static class ToolCall {
        private String toolName;
        private Map<String, Object> args;

        public ToolCall(String toolName, Map<String, Object> args) {
            this.toolName = toolName;
            this.args = args;
        }

        // Getters and Setters
        public String getToolName() {
            return toolName;
        }

        public void setToolName(String toolName) {
            this.toolName = toolName;
        }

        public Map<String, Object> getArgs() {
            return args;
        }

        public void setArgs(Map<String, Object> args) {
            this.args = args;
        }
    }

    /**
     * Agent结果类
     */
    public static class AgentResult {
        private boolean success;
        private String input;
        private String output;
        private String errorMessage;
        private Map<String, Object> metadata;

        public AgentResult() {
        }

        // Getters and Setters
        public boolean isSuccess() {
            return success;
        }

        public void setSuccess(boolean success) {
            this.success = success;
        }

        public String getInput() {
            return input;
        }

        public void setInput(String input) {
            this.input = input;
        }

        public String getOutput() {
            return output;
        }

        public void setOutput(String output) {
            this.output = output;
        }

        public String getErrorMessage() {
            return errorMessage;
        }

        public void setErrorMessage(String errorMessage) {
            this.errorMessage = errorMessage;
        }

        public Map<String, Object> getMetadata() {
            return metadata;
        }

        public void setMetadata(Map<String, Object> metadata) {
            this.metadata = metadata;
        }
    }
} 