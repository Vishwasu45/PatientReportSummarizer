package com.prs.controller;

import com.prs.dto.ChatRequest;
import com.prs.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/patients/{patientId}/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @PostMapping
    public Map<String, String> chat(@PathVariable Long patientId, @RequestBody ChatRequest request) {
        String answer = chatService.chat(patientId, request.getQuestion());
        return Map.of("answer", answer);
    }
}
