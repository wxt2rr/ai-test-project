package com.posteragent.tool;

import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * 工具集合
 */
@Component
public class ToolCollection {
    
    private final Map<String, BaseTool> tools = new HashMap<>();
    
    public ToolCollection() {}
    
    public ToolCollection(BaseTool... tools) {
        for (BaseTool tool : tools) {
            addTool(tool);
        }
    }
    
    /**
     * 添加工具
     */
    public void addTool(BaseTool tool) {
        tools.put(tool.getName(), tool);
    }
    
    /**
     * 移除工具
     */
    public void removeTool(String toolName) {
        tools.remove(toolName);
    }
    
    /**
     * 获取工具
     */
    public BaseTool getTool(String toolName) {
        return tools.get(toolName);
    }
    
    /**
     * 获取所有工具
     */
    public List<BaseTool> getAllTools() {
        return new ArrayList<>(tools.values());
    }
    
    /**
     * 获取工具名称列表
     */
    public List<String> getToolNames() {
        return new ArrayList<>(tools.keySet());
    }
    
    /**
     * 检查工具是否存在
     */
    public boolean hasTool(String toolName) {
        return tools.containsKey(toolName);
    }
    
    /**
     * 执行工具
     */
    public BaseTool.ToolResult executeTool(String toolName, Map<String, Object> args) {
        BaseTool tool = tools.get(toolName);
        if (tool == null) {
            return BaseTool.ToolResult.error("Tool not found: " + toolName);
        }
        
        if (!tool.validateParameters(args)) {
            return BaseTool.ToolResult.error("Invalid parameters for tool: " + toolName);
        }
        
        return tool.execute(args);
    }
    
    /**
     * 获取工具描述
     */
    public Map<String, Object> getToolDescriptions() {
        Map<String, Object> descriptions = new HashMap<>();
        for (BaseTool tool : tools.values()) {
            Map<String, Object> toolDesc = new HashMap<>();
            toolDesc.put("name", tool.getName());
            toolDesc.put("description", tool.getDescription());
            toolDesc.put("parameters", tool.getParameters());
            descriptions.put(tool.getName(), toolDesc);
        }
        return descriptions;
    }
} 