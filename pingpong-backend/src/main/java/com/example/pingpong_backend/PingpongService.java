package com.example.pingpong_backend;

import java.io.IOException;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

import org.springframework.stereotype.Service;

@Service
public class PingpongService {

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public PingResult sendPing(String receiverIp, int receiverPort, String message)
            throws IOException, InterruptedException {
        String encodedMessage = URLEncoder.encode(message, StandardCharsets.UTF_8);
        URI uri = URI.create("http://" + receiverIp + ':' + receiverPort
                + "/api/pong?message=" + encodedMessage);

        HttpRequest request = HttpRequest.newBuilder(uri)
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();

        long startedAt = System.nanoTime();
        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        long roundTripMilliseconds = (System.nanoTime() - startedAt) / 1_000_000;

        if (response.statusCode() >= 400) {
            throw new IOException("Receiver returned HTTP " + response.statusCode()
                    + ": " + response.body());
        }

        return new PingResult(response.body(), roundTripMilliseconds);
    }

    public record PingResult(String responseBody, long roundTripMilliseconds) {
    }
}
