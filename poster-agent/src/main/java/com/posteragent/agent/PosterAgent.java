package com.posteragent.agent;

import com.posteragent.config.SystemConfig;
import com.posteragent.llm.LLMClient;
import com.posteragent.tool.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.List;

/**
 * 海报设计主Agent类
 */
@Component
public class PosterAgent extends ToolCallAgent {
    private final LLMClient llmClient;

    private final ImageGenerationTool imageGenerationTool;

    private final LayoutDesignTool layoutDesignTool;

    public PosterAgent(LLMClient llmClient, ImageGenerationTool imageGenerationTool, LayoutDesignTool layoutDesignTool) {
        super(llmClient);
        this.llmClient = llmClient;
        this.imageGenerationTool = imageGenerationTool;
        this.layoutDesignTool = layoutDesignTool;
        this.name = "PosterAgent";
        this.description = "A versatile agent that can design posters using multiple tools";
        this.maxSteps = 20;
        this.maxObserve = 10000;

        // 设置系统提示
        this.systemPrompt = """
                You are PosterAgent, a specialized AI agent for designing posters. You have access to various tools to create high-quality poster designs.
                            
                Available tools:
                - image_generation: Generate images using AI based on text prompts
                - layout_design: Design layout for posters with various templates and styles
                %s
                            
                Your workflow:
                1. Analyze the user's request to understand what kind of poster they want
                2. Use layout_design tool to create a suitable layout
                3. Use image_generation tool to create necessary images
                4. Combine everything into a final poster design
                5. Return the result as JSON format for canvas rendering
                            
                When you need to use a tool, format your response as:
                TOOL_CALL: tool_name | param1=value1,param2=value2
                            
                Always provide helpful and creative design suggestions while following the user's requirements.
                """;

        this.nextStepPrompt = """
                Based on the current state and available tools, what should be the next step?
                Consider the user's requirements and use appropriate tools to progress towards the final poster design.
                """;

        // 设置特殊工具名称（终止工具）
        this.specialToolNames = Arrays.asList("terminate", "finish");
    }

    /**
     * 初始化Agent
     */
    public void initialize() {
        // 设置可用工具
        this.availableTools = new ToolCollection(
                imageGenerationTool,
                layoutDesignTool
        );
        this.howUseTool = String.format("""
                 You can use the following tools to help you create a poster.
                 If you need to use a tool, please use the following format:
                 ```
                 %s
                 ```
                """, availableTools.getToolDescriptions());
        logger.info("PosterAgent initialized with {} tools", availableTools.getAllTools().size());
    }

    /**
     * 创建海报设计
     */
    public AgentResult createPoster(String prompt) {
        try {
            logger.info("Creating poster with prompt: {}", prompt);

            // 构建完整的用户请求
            String fullPrompt = buildPosterPrompt(prompt);

            // 运行Agent
            return run(fullPrompt).get();

        } catch (Exception e) {
            logger.error("Failed to create poster", e);
            AgentResult result = new AgentResult();
            result.setSuccess(false);
            result.setErrorMessage("Failed to create poster: " + e.getMessage());
            return result;
        }
    }

    /**
     * 构建海报设计提示
     */
    private String buildPosterPrompt(String userPrompt) {
        return String.format("""
                Please create a poster design based on the following requirements:
                            
                User Request: %s
                            
                Please follow these steps:
                1. First, analyze the requirements and determine the appropriate layout style
                2. Use the layout_design tool to create a suitable layout
                3. Generate any necessary images using the image_generation tool
                4. Combine all elements into a final poster design
                5. Return the result as a JSON structure that can be used for canvas rendering
                            
                The final output should be a complete poster design in JSON format with all necessary elements positioned correctly.
                """, userPrompt);
    }

    /**
     * 获取Agent信息
     */
    public AgentInfo getAgentInfo() {
        AgentInfo info = new AgentInfo();
        info.setName(name);
        info.setDescription(description);
        info.setAvailableTools(availableTools.getToolNames());
        info.setMaxSteps(maxSteps);
        info.setCurrentStep(currentStep);
        return info;
    }

    /**
     * Agent信息类
     */
    public static class AgentInfo {
        private String name;
        private String description;
        private List<String> availableTools;
        private int maxSteps;
        private int currentStep;

        // Getters and Setters
        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public List<String> getAvailableTools() {
            return availableTools;
        }

        public void setAvailableTools(List<String> availableTools) {
            this.availableTools = availableTools;
        }

        public int getMaxSteps() {
            return maxSteps;
        }

        public void setMaxSteps(int maxSteps) {
            this.maxSteps = maxSteps;
        }

        public int getCurrentStep() {
            return currentStep;
        }

        public void setCurrentStep(int currentStep) {
            this.currentStep = currentStep;
        }
    }
} 