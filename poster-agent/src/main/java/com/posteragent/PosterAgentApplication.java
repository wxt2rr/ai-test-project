package com.posteragent;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * 海报设计Agent系统主应用类
 */
@SpringBootApplication
@EnableAsync
public class PosterAgentApplication {

    public static void main(String[] args) {
        SpringApplication.run(PosterAgentApplication.class, args);
    }
} 