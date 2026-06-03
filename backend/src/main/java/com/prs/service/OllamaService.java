package com.prs.service;

import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.Map;

public class OllamaService implements AiService {

    private final WebClient webClient;
    private final String model;

    public OllamaService(String baseUrl, String model) {
        this.webClient = WebClient.builder().baseUrl(baseUrl).build();
        this.model = model;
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

        return webClient.post()
                .uri("/api/generate")
                .bodyValue(Map.of("model", model, "prompt", prompt, "stream", true))
                .retrieve()
                .bodyToFlux(Map.class)
                .map(resp -> (String) resp.get("response"))
                .filter(s -> s != null);
    }

    private String generate(String prompt) {
        Map response = webClient.post()
                .uri("/api/generate")
                .bodyValue(Map.of("model", model, "prompt", prompt, "stream", false))
                .retrieve()
                .bodyToMono(Map.class)
                .block();
        return response != null ? (String) response.get("response") : "";
    }
}
