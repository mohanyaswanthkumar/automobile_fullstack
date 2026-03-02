package com.automobile.apigateway.filter;

import com.automobile.apigateway.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.List;

@Component
public class JwtAuthenticationFilter implements GlobalFilter, Ordered {

    @Autowired
    private JwtUtil jwtUtil;

    /**
     * Fully public endpoints - no token needed for ANY method
     */
    private static final List<String> PUBLIC_EXACT = List.of(
            "/api/users/register",
            "/api/users/login"
    );

    /**
     * Public only for GET requests - all other methods (PUT/POST/DELETE/PATCH) require a token
     */
    private static final List<String> PUBLIC_GET_PREFIXES = List.of(
            "/api/vehicles/all",
            "/api/vehicles/available",
            "/api/vehicles/search",
            "/api/vehicles/filter"
    );

    /**
     * These path prefixes are public for GET only (e.g. GET /api/vehicles/5 is public)
     */
    private static final List<String> PUBLIC_GET_PATH_PREFIXES = List.of(
            "/api/vehicles/"
    );

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path   = request.getURI().getPath();
        String method = request.getMethod() != null ? request.getMethod().name() : "GET";

        // Actuator - always public
        if (path.startsWith("/actuator")) {
            return chain.filter(exchange);
        }

        // Exact public endpoints (register/login) - no token needed
        if (PUBLIC_EXACT.stream().anyMatch(path::equals)) {
            return chain.filter(exchange);
        }

        // GET-only public named endpoints (all, available, search, filter)
        if ("GET".equals(method) && PUBLIC_GET_PREFIXES.stream().anyMatch(path::startsWith)) {
            return chain.filter(exchange);
        }

        // GET /api/vehicles/{id} - public for GET only
        if ("GET".equals(method) && PUBLIC_GET_PATH_PREFIXES.stream().anyMatch(path::startsWith)) {
            return chain.filter(exchange);
        }

        // Everything else requires a valid Bearer token
        if (!request.getHeaders().containsKey(HttpHeaders.AUTHORIZATION)) {
            return onError(exchange, "Authorization header is missing", HttpStatus.UNAUTHORIZED);
        }

        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return onError(exchange, "Authorization header must start with Bearer", HttpStatus.UNAUTHORIZED);
        }

        String token = authHeader.substring(7);

        try {
            if (!jwtUtil.validateToken(token)) {
                return onError(exchange, "JWT token is invalid or expired", HttpStatus.UNAUTHORIZED);
            }
        } catch (Exception e) {
            return onError(exchange, "JWT token validation failed: " + e.getMessage(), HttpStatus.UNAUTHORIZED);
        }

        // Extract claims and forward as headers to downstream services
        String username = jwtUtil.extractUsername(token);
        String role     = jwtUtil.extractRole(token);
        Long   userId   = jwtUtil.extractUserId(token);

        ServerHttpRequest mutatedRequest = request.mutate()
                .header("X-Auth-User",   username)
                .header("X-Auth-Role",   role)
                .header("X-Auth-UserId", userId != null ? userId.toString() : "")
                .build();

        return chain.filter(exchange.mutate().request(mutatedRequest).build());
    }

    private Mono<Void> onError(ServerWebExchange exchange, String message, HttpStatus status) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().add("Content-Type", "application/json");
        var buffer = response.bufferFactory()
                .wrap(("{\"error\": \"" + message + "\"}").getBytes());
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        return -1;
    }
}