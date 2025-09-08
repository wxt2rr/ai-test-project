package com.posteragent.tool;

import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

/**
 * 布局设计工具
 */
@Component
public class LayoutDesignTool extends BaseTool {
    
    public LayoutDesignTool() {
        super("layout_design", "Design layout for posters with various templates and styles");
    }
    
    @Override
    protected Map<String, Object> defineParameters() {
        Map<String, Object> params = new HashMap<>();
        params.put("width", Map.of(
            "type", "integer",
            "description", "Canvas width in pixels",
            "required", true
        ));
        params.put("height", Map.of(
            "type", "integer",
            "description", "Canvas height in pixels",
            "required", true
        ));
        params.put("style", Map.of(
            "type", "string",
            "description", "Design style",
            "enum", new String[]{"modern", "vintage", "business", "creative", "festival", "minimalist"},
            "default", "modern"
        ));
        params.put("layout_type", Map.of(
            "type", "string",
            "description", "Layout type",
            "enum", new String[]{"grid", "centered", "asymmetric", "masonry", "hero"},
            "default", "centered"
        ));
        params.put("elements", Map.of(
            "type", "array",
            "description", "List of design elements to arrange",
            "required", true
        ));
        return params;
    }
    
    @Override
    public ToolResult execute(Map<String, Object> args) {
        try {
            int width = (Integer) args.get("width");
            int height = (Integer) args.get("height");
            String style = (String) args.getOrDefault("style", "modern");
            String layoutType = (String) args.getOrDefault("layout_type", "centered");
            
            logger.info("Designing layout: {}x{}, style: {}, layout: {}", 
                       width, height, style, layoutType);
            
            // 生成布局设计
            Map<String, Object> layout = generateLayout(width, height, style, layoutType);
            
            Map<String, Object> metadata = new HashMap<>();
            metadata.put("width", width);
            metadata.put("height", height);
            metadata.put("style", style);
            metadata.put("layout_type", layoutType);
            metadata.put("generated_at", System.currentTimeMillis());
            
            return ToolResult.success(convertToJSON(layout), metadata);
            
        } catch (Exception e) {
            logger.error("Layout design failed", e);
            return ToolResult.error("Layout design failed: " + e.getMessage());
        }
    }
    
    @Override
    public boolean validateParameters(Map<String, Object> args) {
        if (!args.containsKey("width") || !args.containsKey("height")) {
            return false;
        }
        
        try {
            int width = (Integer) args.get("width");
            int height = (Integer) args.get("height");
            return width > 0 && height > 0;
        } catch (ClassCastException e) {
            return false;
        }
    }
    
    private Map<String, Object> generateLayout(int width, int height, String style, String layoutType) {
        Map<String, Object> layout = new HashMap<>();
        
        // 根据布局类型生成不同的布局
        switch (layoutType) {
            case "centered":
                layout = generateCenteredLayout(width, height, style);
                break;
            case "grid":
                layout = generateGridLayout(width, height, style);
                break;
            case "asymmetric":
                layout = generateAsymmetricLayout(width, height, style);
                break;
            case "hero":
                layout = generateHeroLayout(width, height, style);
                break;
            default:
                layout = generateCenteredLayout(width, height, style);
        }
        
        return layout;
    }
    
    private Map<String, Object> generateCenteredLayout(int width, int height, String style) {
        Map<String, Object> layout = new HashMap<>();
        
        // 标题区域
        Map<String, Object> titleArea = new HashMap<>();
        titleArea.put("x", width * 0.1);
        titleArea.put("y", height * 0.2);
        titleArea.put("width", width * 0.8);
        titleArea.put("height", height * 0.3);
        titleArea.put("type", "title");
        
        // 副标题区域
        Map<String, Object> subtitleArea = new HashMap<>();
        subtitleArea.put("x", width * 0.15);
        subtitleArea.put("y", height * 0.5);
        subtitleArea.put("width", width * 0.7);
        subtitleArea.put("height", height * 0.15);
        subtitleArea.put("type", "subtitle");
        
        // 图片区域
        Map<String, Object> imageArea = new HashMap<>();
        imageArea.put("x", width * 0.2);
        imageArea.put("y", height * 0.7);
        imageArea.put("width", width * 0.6);
        imageArea.put("height", height * 0.25);
        imageArea.put("type", "image");
        
        layout.put("title", titleArea);
        layout.put("subtitle", subtitleArea);
        layout.put("image", imageArea);
        layout.put("style", style);
        
        return layout;
    }
    
    private Map<String, Object> generateGridLayout(int width, int height, String style) {
        Map<String, Object> layout = new HashMap<>();
        
        // 3x3网格布局
        int cellWidth = width / 3;
        int cellHeight = height / 3;
        
        for (int row = 0; row < 3; row++) {
            for (int col = 0; col < 3; col++) {
                Map<String, Object> cell = new HashMap<>();
                cell.put("x", col * cellWidth);
                cell.put("y", row * cellHeight);
                cell.put("width", cellWidth);
                cell.put("height", cellHeight);
                cell.put("type", "cell");
                
                layout.put("cell_" + row + "_" + col, cell);
            }
        }
        
        layout.put("style", style);
        return layout;
    }
    
    private Map<String, Object> generateAsymmetricLayout(int width, int height, String style) {
        Map<String, Object> layout = new HashMap<>();
        
        // 左侧大区域
        Map<String, Object> leftArea = new HashMap<>();
        leftArea.put("x", 0);
        leftArea.put("y", 0);
        leftArea.put("width", width * 0.6);
        leftArea.put("height", height);
        leftArea.put("type", "main");
        
        // 右侧小区域
        Map<String, Object> rightArea = new HashMap<>();
        rightArea.put("x", width * 0.65);
        rightArea.put("y", height * 0.1);
        rightArea.put("width", width * 0.3);
        rightArea.put("height", height * 0.8);
        rightArea.put("type", "sidebar");
        
        layout.put("main", leftArea);
        layout.put("sidebar", rightArea);
        layout.put("style", style);
        
        return layout;
    }
    
    private Map<String, Object> generateHeroLayout(int width, int height, String style) {
        Map<String, Object> layout = new HashMap<>();
        
        // 背景图片区域
        Map<String, Object> backgroundArea = new HashMap<>();
        backgroundArea.put("x", 0);
        backgroundArea.put("y", 0);
        backgroundArea.put("width", width);
        backgroundArea.put("height", height);
        backgroundArea.put("type", "background");
        
        // 中央标题区域
        Map<String, Object> titleArea = new HashMap<>();
        titleArea.put("x", width * 0.1);
        titleArea.put("y", height * 0.4);
        titleArea.put("width", width * 0.8);
        titleArea.put("height", height * 0.2);
        titleArea.put("type", "hero_title");
        
        layout.put("background", backgroundArea);
        layout.put("title", titleArea);
        layout.put("style", style);
        
        return layout;
    }
    
    private String convertToJSON(Map<String, Object> layout) {
        // 简单的JSON转换，实际项目中应该使用Jackson
        StringBuilder json = new StringBuilder("{");
        boolean first = true;
        
        for (Map.Entry<String, Object> entry : layout.entrySet()) {
            if (!first) {
                json.append(",");
            }
            json.append("\"").append(entry.getKey()).append("\":");
            
            if (entry.getValue() instanceof Map) {
                json.append(convertToJSON((Map<String, Object>) entry.getValue()));
            } else if (entry.getValue() instanceof String) {
                json.append("\"").append(entry.getValue()).append("\"");
            } else {
                json.append(entry.getValue());
            }
            
            first = false;
        }
        
        json.append("}");
        return json.toString();
    }
} 