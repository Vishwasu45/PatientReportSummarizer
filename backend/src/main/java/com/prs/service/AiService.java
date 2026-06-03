package com.prs.service;

import reactor.core.publisher.Flux;

public interface AiService {

    String generateSummary(String extractedText);

    String chat(String context, String question);

    Flux<String> chatStream(String context, String question);
}
