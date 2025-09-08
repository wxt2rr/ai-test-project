package com.wangxt.mcp.server.config;

import com.wangxt.mcp.server.tools.ToolsService;
import org.springframework.ai.tool.ToolCallbackProvider;
import org.springframework.ai.tool.method.MethodToolCallbackProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * @author wangxt
 * @date 2025/6/23 21:57
 * @desc
 */
@Configuration
public class ToolsRegister {

    @Bean
    public ToolCallbackProvider serverTools(ToolsService toolsService) {
        return MethodToolCallbackProvider.builder()
                .toolObjects(toolsService)
                .build();
    }
}
