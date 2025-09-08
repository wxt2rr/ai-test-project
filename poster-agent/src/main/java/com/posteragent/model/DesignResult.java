/*
package com.posteragent.model;

import jakarta.persistence.*;
import java.util.List;
import java.util.Map;

*/
/**
 * 设计结果模型
 *//*

@Entity
@Table(name = "design_results")
public class DesignResult {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "poster_path")
    private String posterPath;
    
    @Column(name = "thumbnail_path")
    private String thumbnailPath;
    
    @Embedded
    private DesignMetadata metadata;
    
    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JoinColumn(name = "result_id")
    private List<DesignElement> elements;
    
    @Embedded
    private ColorScheme colorScheme;
    
    @Embedded
    private LayoutInfo layout;
    
    @ElementCollection
    @CollectionTable(name = "result_metadata", 
                    joinColumns = @JoinColumn(name = "result_id"))
    @MapKeyColumn(name = "meta_key")
    @Column(name = "meta_value", columnDefinition = "TEXT")
    private Map<String, String> additionalMetadata;
    
    // Constructors
    public DesignResult() {}
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getPosterPath() {
        return posterPath;
    }
    
    public void setPosterPath(String posterPath) {
        this.posterPath = posterPath;
    }
    
    public String getThumbnailPath() {
        return thumbnailPath;
    }
    
    public void setThumbnailPath(String thumbnailPath) {
        this.thumbnailPath = thumbnailPath;
    }
    
    public DesignMetadata getMetadata() {
        return metadata;
    }
    
    public void setMetadata(DesignMetadata metadata) {
        this.metadata = metadata;
    }
    
    public List<DesignElement> getElements() {
        return elements;
    }
    
    public void setElements(List<DesignElement> elements) {
        this.elements = elements;
    }
    
    public ColorScheme getColorScheme() {
        return colorScheme;
    }
    
    public void setColorScheme(ColorScheme colorScheme) {
        this.colorScheme = colorScheme;
    }
    
    public LayoutInfo getLayout() {
        return layout;
    }
    
    public void setLayout(LayoutInfo layout) {
        this.layout = layout;
    }
    
    public Map<String, String> getAdditionalMetadata() {
        return additionalMetadata;
    }
    
    public void setAdditionalMetadata(Map<String, String> additionalMetadata) {
        this.additionalMetadata = additionalMetadata;
    }
    
    */
/**
     * 设计元素嵌入类
     *//*

    @Embeddable
    public static class DesignElement {
        private String id;
        private String type;
        private String name;
        private int x;
        private int y;
        private int width;
        private int height;
        private double rotation;
        private double opacity;
        private boolean visible;
        private int zIndex;
        
        @ElementCollection
        @CollectionTable(name = "element_properties", 
                        joinColumns = @JoinColumn(name = "element_id"))
        @MapKeyColumn(name = "prop_key")
        @Column(name = "prop_value", columnDefinition = "TEXT")
        private Map<String, Object> properties;
        
        // Constructors
        public DesignElement() {}
        
        public DesignElement(String id, String type, String name) {
            this.id = id;
            this.type = type;
            this.name = name;
        }
        
        // Getters and Setters
        public String getId() { return id; }
        public void setId(String id) { this.id = id; }
        
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
        
        public int getX() { return x; }
        public void setX(int x) { this.x = x; }
        
        public int getY() { return y; }
        public void setY(int y) { this.y = y; }
        
        public int getWidth() { return width; }
        public void setWidth(int width) { this.width = width; }
        
        public int getHeight() { return height; }
        public void setHeight(int height) { this.height = height; }
        
        public double getRotation() { return rotation; }
        public void setRotation(double rotation) { this.rotation = rotation; }
        
        public double getOpacity() { return opacity; }
        public void setOpacity(double opacity) { this.opacity = opacity; }
        
        public boolean isVisible() { return visible; }
        public void setVisible(boolean visible) { this.visible = visible; }
        
        public int getZIndex() { return zIndex; }
        public void setZIndex(int zIndex) { this.zIndex = zIndex; }
        
        public Map<String, Object> getProperties() { return properties; }
        public void setProperties(Map<String, Object> properties) { this.properties = properties; }
    }
    
    */
/**
     * 配色方案嵌入类
     *//*

    @Embeddable
    public static class ColorScheme {
        private String primary;
        private String secondary;
        private String accent;
        private String background;
        private String text;
        
        // Constructors
        public ColorScheme() {}
        
        public ColorScheme(String primary, String secondary, String accent, String background, String text) {
            this.primary = primary;
            this.secondary = secondary;
            this.accent = accent;
            this.background = background;
            this.text = text;
        }
        
        // Getters and Setters
        public String getPrimary() { return primary; }
        public void setPrimary(String primary) { this.primary = primary; }
        
        public String getSecondary() { return secondary; }
        public void setSecondary(String secondary) { this.secondary = secondary; }
        
        public String getAccent() { return accent; }
        public void setAccent(String accent) { this.accent = accent; }
        
        public String getBackground() { return background; }
        public void setBackground(String background) { this.background = background; }
        
        public String getText() { return text; }
        public void setText(String text) { this.text = text; }
    }
    
    */
/**
     * 布局信息嵌入类
     *//*

    @Embeddable
    public static class LayoutInfo {
        private String layoutType;
        private int columns;
        private int rows;
        private double aspectRatio;
        private String alignment;
        
        // Constructors
        public LayoutInfo() {}
        
        // Getters and Setters
        public String getLayoutType() { return layoutType; }
        public void setLayoutType(String layoutType) { this.layoutType = layoutType; }
        
        public int getColumns() { return columns; }
        public void setColumns(int columns) { this.columns = columns; }
        
        public int getRows() { return rows; }
        public void setRows(int rows) { this.rows = rows; }
        
        public double getAspectRatio() { return aspectRatio; }
        public void setAspectRatio(double aspectRatio) { this.aspectRatio = aspectRatio; }
        
        public String getAlignment() { return alignment; }
        public void setAlignment(String alignment) { this.alignment = alignment; }
    }
    
    */
/**
     * 设计元数据嵌入类
     *//*

    @Embeddable
    public static class DesignMetadata {
        private String designStyle;
        private String templateId;
        private String version;
        private long generationTime;
        private String generatedBy;
        
        // Constructors
        public DesignMetadata() {}
        
        // Getters and Setters
        public String getDesignStyle() { return designStyle; }
        public void setDesignStyle(String designStyle) { this.designStyle = designStyle; }
        
        public String getTemplateId() { return templateId; }
        public void setTemplateId(String templateId) { this.templateId = templateId; }
        
        public String getVersion() { return version; }
        public void setVersion(String version) { this.version = version; }
        
        public long getGenerationTime() { return generationTime; }
        public void setGenerationTime(long generationTime) { this.generationTime = generationTime; }
        
        public String getGeneratedBy() { return generatedBy; }
        public void setGeneratedBy(String generatedBy) { this.generatedBy = generatedBy; }
    }
} */
