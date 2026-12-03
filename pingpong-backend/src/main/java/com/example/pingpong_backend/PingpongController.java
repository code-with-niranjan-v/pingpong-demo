package com.example.pingpong_backend;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class PingpongController {

    private final PingpongService pingpongService;
    private final List<ReceivedMessage> receivedMessages = Collections.synchronizedList(new ArrayList<>());

    @Value("${receiver.ip}")
    private String receiverIp;

    @Value("${receiver.port:8080}")
    private int receiverPort;

    public PingpongController(PingpongService pingpongService) {
        this.pingpongService = pingpongService;
    }

    @GetMapping("/ping")
    public ResponseEntity<PingResponse> ping(
            @RequestParam(defaultValue = "ping") String message) {
        try {
            PingpongService.PingResult result = pingpongService.sendPing(receiverIp, receiverPort, message);
            return ResponseEntity.ok(new PingResponse(
                    "success",
                    receiverIp,
                    receiverPort,
                    message,
                    result.responseBody(),
                    result.roundTripMilliseconds(),
                    Instant.now().toString()));
        } catch (Exception exception) {
            return ResponseEntity.status(502).body(new PingResponse(
                    "error",
                    receiverIp,
                    receiverPort,
                    message,
                    exception.getMessage(),
                    0,
                    Instant.now().toString()));
        }
    }

    @GetMapping("/pong")
    public PongResponse pong(@RequestParam(defaultValue = "ping") String message) {
        String timestamp = Instant.now().toString();
        receivedMessages.add(new ReceivedMessage(message, timestamp));

        if (receivedMessages.size() > 100) {
            receivedMessages.remove(0);
        }

        return new PongResponse("pong", message, timestamp);
    }

    @GetMapping("/messages")
    public List<ReceivedMessage> messages() {
        synchronized (receivedMessages) {
            return new ArrayList<>(receivedMessages);
        }
    }

    public record PingResponse(
            String status,
            String receiverIp,
            int receiverPort,
            String sentMessage,
            String response,
            long roundTripMilliseconds,
            String timestamp) {
    }

    public record PongResponse(String response, String receivedMessage, String timestamp) {
    }

    public record ReceivedMessage(String message, String timestamp) {
    }
}
