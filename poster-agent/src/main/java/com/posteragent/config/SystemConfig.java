package com.posteragent.config;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * 系统配置类
 */
@Configuration
@ConfigurationProperties(prefix = "poster-agent")
public class SystemConfig {
    
    private LLMConfig llm = new LLMConfig();
    private DesignConfig design = new DesignConfig();
    private CanvasConfig canvas = new CanvasConfig();
    private StorageConfig storage = new StorageConfig();
    private ExportConfig export = new ExportConfig();
    
    // Getters and Setters
    public LLMConfig getLlm() {
        return llm;
    }
    
    public void setLlm(LLMConfig llm) {
        this.llm = llm;
    }
    
    public DesignConfig getDesign() {
        return design;
    }
    
    public void setDesign(DesignConfig design) {
        this.design = design;
    }
    
    public CanvasConfig getCanvas() {
        return canvas;
    }
    
    public void setCanvas(CanvasConfig canvas) {
        this.canvas = canvas;
    }
    
    public StorageConfig getStorage() {
        return storage;
    }
    
    public void setStorage(StorageConfig storage) {
        this.storage = storage;
    }
    
    public ExportConfig getExport() {
        return export;
    }
    
    public void setExport(ExportConfig export) {
        this.export = export;
    }
    
    /**
     * LLM配置
     */
    public static class LLMConfig {
        private String model = "gpt-4o";
        private String baseUrl = "https://api.openai.com/v1";
        private String apiKey;
        private int maxTokens = 4096;
        private double temperature = 0.0;
        private int timeout = 30000;
        
        // Getters and Setters
        public String getModel() { return model; }
        public void setModel(String model) { this.model = model; }
        
        public String getBaseUrl() { return baseUrl; }
        public void setBaseUrl(String baseUrl) { this.baseUrl = baseUrl; }
        
        public String getApiKey() { return apiKey; }
        public void setApiKey(String apiKey) { this.apiKey = apiKey; }
        
        public int getMaxTokens() { return maxTokens; }
        public void setMaxTokens(int maxTokens) { this.maxTokens = maxTokens; }
        
        public double getTemperature() { return temperature; }
        public void setTemperature(double temperature) { this.temperature = temperature; }
        
        public int getTimeout() { return timeout; }
        public void setTimeout(int timeout) { this.timeout = timeout; }
    }
    
    /**
     * 设计配置
     */
    public static class DesignConfig {
        private String defaultStyle = "modern";
        private int defaultWidth = 1920;
        private int defaultHeight = 1080;
        private String templatesPath = "templates";
        private String fontsPath = "fonts";
        private String imagesPath = "images";
        
        // Getters and Setters
        public String getDefaultStyle() { return defaultStyle; }
        public void setDefaultStyle(String defaultStyle) { this.defaultStyle = defaultStyle; }
        
        public int getDefaultWidth() { return defaultWidth; }
        public void setDefaultWidth(int defaultWidth) { this.defaultWidth = defaultWidth; }
        
        public int getDefaultHeight() { return defaultHeight; }
        public void setDefaultHeight(int defaultHeight) { this.defaultHeight = defaultHeight; }
        
        public String getTemplatesPath() { return templatesPath; }
        public void setTemplatesPath(String templatesPath) { this.templatesPath = templatesPath; }
        
        public String getFontsPath() { return fontsPath; }
        public void setFontsPath(String fontsPath) { this.fontsPath = fontsPath; }
        
        public String getImagesPath() { return imagesPath; }
        public void setImagesPath(String imagesPath) { this.imagesPath = imagesPath; }
    }
    
    /**
     * 画布配置
     */
    public static class CanvasConfig {
        private int maxLayers = 50;
        private int maxElements = 1000;
        private String defaultBackgroundColor = "#FFFFFF";
        private boolean enableHistory = true;
        private int maxHistoryVersions = 10;
        
        // Getters and Setters
        public int getMaxLayers() { return maxLayers; }
        public void setMaxLayers(int maxLayers) { this.maxLayers = maxLayers; }
        
        public int getMaxElements() { return maxElements; }
        public void setMaxElements(int maxElements) { this.maxElements = maxElements; }
        
        public String getDefaultBackgroundColor() { return defaultBackgroundColor; }
        public void setDefaultBackgroundColor(String defaultBackgroundColor) { this.defaultBackgroundColor = defaultBackgroundColor; }
        
        public boolean isEnableHistory() { return enableHistory; }
        public void setEnableHistory(boolean enableHistory) { this.enableHistory = enableHistory; }
        
        public int getMaxHistoryVersions() { return maxHistoryVersions; }
        public void setMaxHistoryVersions(int maxHistoryVersions) { this.maxHistoryVersions = maxHistoryVersions; }
    }
    
    /**
     * 存储配置
     */
    public static class StorageConfig {
        private String type = "local"; // local, s3, oss
        private String localPath = "storage";
        private String bucketName;
        private String accessKey;
        private String secretKey;
        private String region;
        
        // Getters and Setters
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        
        public String getLocalPath() { return localPath; }
        public void setLocalPath(String localPath) { this.localPath = localPath; }
        
        public String getBucketName() { return bucketName; }
        public void setBucketName(String bucketName) { this.bucketName = bucketName; }
        
        public String getAccessKey() { return accessKey; }
        public void setAccessKey(String accessKey) { this.accessKey = accessKey; }
        
        public String getSecretKey() { return secretKey; }
        public void setSecretKey(String secretKey) { this.secretKey = secretKey; }
        
        public String getRegion() { return region; }
        public void setRegion(String region) { this.region = region; }
    }
    
    /**
     * 导出配置
     */
    public static class ExportConfig {
        private String defaultFormat = "png";
        private int defaultQuality = 90;
        private String outputPath = "exports";
        private boolean enableWatermark = false;
        private String watermarkText = "PosterAgent";
        
        // Getters and Setters
        public String getDefaultFormat() { return defaultFormat; }
        public void setDefaultFormat(String defaultFormat) { this.defaultFormat = defaultFormat; }
        
        public int getDefaultQuality() { return defaultQuality; }
        public void setDefaultQuality(int defaultQuality) { this.defaultQuality = defaultQuality; }
        
        public String getOutputPath() { return outputPath; }
        public void setOutputPath(String outputPath) { this.outputPath = outputPath; }
        
        public boolean isEnableWatermark() { return enableWatermark; }
        public void setEnableWatermark(boolean enableWatermark) { this.enableWatermark = enableWatermark; }
        
        public String getWatermarkText() { return watermarkText; }
        public void setWatermarkText(String watermarkText) { this.watermarkText = watermarkText; }
    }
} 