/*
package com.posteragent.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.Map;

*/
/**
 * 设计项目实体
 *//*

@Entity
@Table(name = "design_projects")
public class DesignProject {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ProjectStatus status = ProjectStatus.CREATED;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;
    
    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JoinColumn(name = "request_id")
    private DesignRequest request;
    
    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JoinColumn(name = "result_id")
    private DesignResult result;
    
    @Column(name = "canvas_json", columnDefinition = "TEXT")
    private String canvasJSON;
    
    @ElementCollection
    @CollectionTable(name = "project_metadata", 
                    joinColumns = @JoinColumn(name = "project_id"))
    @MapKeyColumn(name = "meta_key")
    @Column(name = "meta_value", columnDefinition = "TEXT")
    private Map<String, String> metadata;
    
    // Constructors
    public DesignProject() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
    
    public DesignProject(String name, String description) {
        this();
        this.name = name;
        this.description = description;
    }
    
    // Getters and Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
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
    
    public ProjectStatus getStatus() {
        return status;
    }
    
    public void setStatus(ProjectStatus status) {
        this.status = status;
    }
    
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
    
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
    
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
    
    public DesignRequest getRequest() {
        return request;
    }
    
    public void setRequest(DesignRequest request) {
        this.request = request;
    }
    
    public DesignResult getResult() {
        return result;
    }
    
    public void setResult(DesignResult result) {
        this.result = result;
    }
    
    public String getCanvasJSON() {
        return canvasJSON;
    }
    
    public void setCanvasJSON(String canvasJSON) {
        this.canvasJSON = canvasJSON;
    }
    
    public Map<String, String> getMetadata() {
        return metadata;
    }
    
    public void setMetadata(Map<String, String> metadata) {
        this.metadata = metadata;
    }
    
    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
    
    */
/**
     * 项目状态枚举
     *//*

    public enum ProjectStatus {
        CREATED,        // 已创建
        PROCESSING,     // 处理中
        COMPLETED,      // 已完成
        FAILED,         // 失败
        CANCELLED       // 已取消
    }
} */
