package com.prs.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.List;
import java.util.Map;

public class ClaudeService implements AiService {

    private static final Logger log = LoggerFactory.getLogger(ClaudeService.class);

    private final WebClient webClient;
    private final String model;
    private final String apiKeyHelper;
    private final ObjectMapper objectMapper = new ObjectMapper();
    private String apiKey;

    public ClaudeService(String baseUrl, String model, String apiKeyHelper) {
        this.model = model;
        this.apiKeyHelper = apiKeyHelper;
        this.webClient = WebClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader("anthropic-version", "2023-06-01")
                .defaultHeader("x-build-cli-tool", "claude")
                .codecs(configurer -> configurer.defaultCodecs().maxInMemorySize(16 * 1024 * 1024))
                .build();
    }

    @PostConstruct
    public void init() {
        refreshApiKey();
    }

    private String getApiKey() {
        refreshApiKey();
        return apiKey;
    }

    private void refreshApiKey() {
        try {
            ProcessBuilder pb = new ProcessBuilder(apiKeyHelper.split("\\s+"));
            pb.redirectErrorStream(true);
            Process process = pb.start();
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {
                this.apiKey = reader.readLine();
            }
            int exitCode = process.waitFor();
            if (exitCode != 0 || this.apiKey == null || this.apiKey.isBlank()) {
                log.error("Failed to get API key from helper command (exit code: {})", exitCode);
            } else {
                log.info("Successfully retrieved Anthropic API key");
            }
        } catch (Exception e) {
            log.error("Error running API key helper: {}", e.getMessage());
        }
    }

    @Override
    public String generateSummary(String extractedText) {
        String prompt = """
                You are a medical report analyst. Summarize the following patient report concisely.
                Include key findings, diagnoses, medications, and recommendations.
                Be precise and use medical terminology where appropriate.

                Report:
                %s

                Summary:""".formatted(extractedText);

        return generate(prompt);
    }

    @Override
    public String chat(String context, String question) {
        String prompt = """
                You are a medical assistant with access to patient report summaries.
                Use the following report summaries to answer the question accurately.
                If the information is not available in the reports, say so.

                Patient Report Summaries:
                %s

                Question: %s

                Answer:""".formatted(context, question);

        return generate(prompt);
    }

    @Override
    public Flux<String> chatStream(String context, String question) {
        String prompt = """
                You are a medical assistant with access to patient report summaries.
                Use the following report summaries to answer the question accurately.
                If the information is not available in the reports, say so.

                Patient Report Summaries:
                %s

                Question: %s

                Answer:""".formatted(context, question);

        Map<String, Object> requestBody = Map.of(
                "model", model,
                "max_tokens", 4096,
                "stream", true,
                "messages", List.of(Map.of("role", "user", "content", prompt))
        );

        return webClient.post()
                .uri("/v1/messages")
                .header("Authorization", "Bearer " + getApiKey())
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(requestBody)
                .retrieve()
                .bodyToFlux(String.class)
                .filter(line -> line.startsWith("data: "))
                .map(line -> line.substring(6))
                .filter(data -> !data.equals("[DONE]"))
                .mapNotNull(data -> {
                    try {
                        JsonNode node = objectMapper.readTree(data);
                        if ("content_block_delta".equals(node.path("type").asText())) {
                            return node.path("delta").path("text").asText();
                        }
                    } catch (Exception ignored) {
                    }
                    return null;
                });
    }

    private String generate(String prompt) {
        Map<String, Object> requestBody = Map.of(
                "model", model,
                "max_tokens", 4096,
                "messages", List.of(Map.of("role", "user", "content", prompt))
        );

        try {
            String responseBody = webClient.post()
                    .uri("/v1/messages")
                    .header("Authorization", "Bearer " + getApiKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            if (responseBody != null) {
                JsonNode root = objectMapper.readTree(responseBody);
                JsonNode content = root.path("content");
                if (content.isArray() && !content.isEmpty()) {
                    return content.get(0).path("text").asText();
                }
            }
        } catch (Exception e) {
            log.error("Error calling Claude API: {}", e.getMessage());
        }
        return "";
    }
}
