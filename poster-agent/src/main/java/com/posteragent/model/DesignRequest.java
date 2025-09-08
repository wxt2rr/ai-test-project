/*
package com.posteragent.model;

import jakarta.persistence.*;
import java.util.List;
import java.util.Map;

*/
/**
 * 设计请求模型
 *//*

@Entity
@Table(name = "design_requests")
public class DesignRequest {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(columnDefinition = "TEXT", nullable = false)
    private String prompt;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PosterType type = PosterType.GENERAL;
    
    @Embedded
    private Size size;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Style style = Style.MODERN;
    
    @ElementCollection
    @CollectionTable(name = "request_keywords", 
                    joinColumns = @JoinColumn(name = "request_id"))
    @Column(name = "keyword")
    private List<String> keywords;
    
    @ElementCollection
    @CollectionTable(name = "request_parameters", 
                    joinColumns = @JoinColumn(name = "request_id"))
    @MapKeyColumn(name = "param_key")
    @Column(name = "param_value", columnDefinition = "TEXT")
    private Map<String, Object> parameters;
    
    // Constructors
    public DesignRequest() {}
    
    public DesignRequest(String prompt) {
        this.prompt = prompt;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getPrompt() {
        return prompt;
    }
    
    public void setPrompt(String prompt) {
        this.prompt = prompt;
    }
    
    public PosterType getType() {
        return type;
    }
    
    public void setType(PosterType type) {
        this.type = type;
    }
    
    public Size getSize() {
        return size;
    }
    
    public void setSize(Size size) {
        this.size = size;
    }
    
    public Style getStyle() {
        return style;
    }
    
    public void setStyle(Style style) {
        this.style = style;
    }
    
    public List<String> getKeywords() {
        return keywords;
    }
    
    public void setKeywords(List<String> keywords) {
        this.keywords = keywords;
    }
    
    public Map<String, Object> getParameters() {
        return parameters;
    }
    
    public void setParameters(Map<String, Object> parameters) {
        this.parameters = parameters;
    }
    
    */
/**
     * 海报类型枚举
     *//*

    public enum PosterType {
        GENERAL,        // 通用海报
        BUSINESS,       // 商务海报
        EVENT,          // 活动海报
        PROMOTION,      // 促销海报
        SOCIAL_MEDIA,   // 社交媒体海报
        PRINT,          // 印刷海报
        DIGITAL         // 数字海报
    }
    
    */
/**
     * 设计风格枚举
     *//*

    public enum Style {
        MODERN,         // 现代简约
        VINTAGE,        // 复古怀旧
        BUSINESS,       // 商务专业
        CREATIVE,       // 创意艺术
        FESTIVAL,       // 节日庆典
        MINIMALIST,     // 极简主义
        COLORFUL,       // 多彩活泼
        ELEGANT         // 优雅精致
    }
    
    */
/**
     * 尺寸嵌入类
     *//*

    @Embeddable
    public static class Size {
        private int width;
        private int height;
        private String unit = "px";
        
        public Size() {}
        
        public Size(int width, int height) {
            this.width = width;
            this.height = height;
        }
        
        public Size(int width, int height, String unit) {
            this.width = width;
            this.height = height;
            this.unit = unit;
        }
        
        // Getters and Setters
        public int getWidth() { return width; }
        public void setWidth(int width) { this.width = width; }
        
        public int getHeight() { return height; }
        public void setHeight(int height) { this.height = height; }
        
        public String getUnit() { return unit; }
        public void setUnit(String unit) { this.unit = unit; }
        
        @Override
        public String toString() {
            return width + "x" + height + unit;
        }
    }
} */
