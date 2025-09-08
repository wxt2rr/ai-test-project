package com.posteragent.controller;

import com.posteragent.agent.PosterAgent;
import com.posteragent.agent.ToolCallAgent.AgentResult;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * 海报设计REST API控制器
 */
@RestController
@RequestMapping("/v1/posters")
@CrossOrigin(origins = "*")
public class PosterController {
    
    @Autowired
    private PosterAgent posterAgent;
    
    /**
     * 生成海报
     */
    @PostMapping("/generate")
    public ResponseEntity<Map<String, Object>> generatePoster(@RequestBody Map<String, Object> request) {
        try {
            String prompt = (String) request.get("prompt");
            if (prompt == null || prompt.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Prompt is required"));
            }
            
            // 初始化Agent
            posterAgent.initialize();
            
            // 创建海报
            AgentResult result = posterAgent.createPoster(prompt);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", result.isSuccess());
            
            if (result.isSuccess()) {
                response.put("data", result.getOutput());
                response.put("metadata", result.getMetadata());
            } else {
                response.put("error", result.getErrorMessage());
            }
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                .body(Map.of("error", "Failed to generate poster: " + e.getMessage()));
        }
    }
    
    /**
     * 获取Agent信息
     */
    @GetMapping("/agent/info")
    public ResponseEntity<PosterAgent.AgentInfo> getAgentInfo() {
        posterAgent.initialize();
        return ResponseEntity.ok(posterAgent.getAgentInfo());
    }
    
    /**
     * 健康检查
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("service", "PosterAgent");
        health.put("timestamp", System.currentTimeMillis());
        return ResponseEntity.ok(health);
    }
} 