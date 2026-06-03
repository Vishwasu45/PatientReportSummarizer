package com.prs.config;

import com.prs.service.AiService;
import com.prs.service.ClaudeService;
import com.prs.service.OllamaService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AiServiceConfig {

    @Bean
    @ConditionalOnProperty(name = "ai.provider", havingValue = "ollama")
    public AiService ollamaService(@Value("${ollama.base-url}") String baseUrl,
                                   @Value("${ollama.model}") String model) {
        return new OllamaService(baseUrl, model);
    }

    @Bean
    @ConditionalOnProperty(name = "ai.provider", havingValue = "claude")
    public AiService claudeService(@Value("${anthropic.base-url}") String baseUrl,
                                   @Value("${anthropic.model}") String model,
                                   @Value("${anthropic.api-key-helper}") String apiKeyHelper) {
        return new ClaudeService(baseUrl, model, apiKeyHelper);
    }
}
