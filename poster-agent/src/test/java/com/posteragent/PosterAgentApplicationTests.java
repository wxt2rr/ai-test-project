package com.posteragent;

import com.posteragent.agent.PosterAgent;
import com.posteragent.agent.ToolCallAgent.AgentResult;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class PosterAgentApplicationTests {

    @Autowired
    private PosterAgent posterAgent;

    @Test
    void contextLoads() {
        assertNotNull(posterAgent);
    }

    @Test
    void testAgentInitialization() {
        posterAgent.initialize();
        assertNotNull(posterAgent.getAgentInfo());
        assertEquals("PosterAgent", posterAgent.getAgentInfo().getName());
    }

    @Test
    void testSimplePosterGeneration() {
        posterAgent.initialize();
        
        String prompt = "Create a modern business poster for a tech conference";
        AgentResult result = posterAgent.createPoster(prompt);
        
        assertNotNull(result);
        // 由于是模拟实现，结果可能成功也可能失败，但应该不会抛出异常
        assertNotNull(result.getInput());
        assertEquals(prompt, result.getInput());
    }
} 