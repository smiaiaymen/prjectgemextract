package com.gateway.gateway.config;

import com.gateway.gateway.secuirty.JwtAuthFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.cloud.gateway.route.RouteLocator;
import org.springframework.cloud.gateway.route.builder.RouteLocatorBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@RequiredArgsConstructor
public class GatewayConfig {

        private final JwtAuthFilter jwtAuthFilter;

        @Bean
        public RouteLocator routeLocator(RouteLocatorBuilder builder) {
                return builder.routes()
                                .route("auth-service", r -> r
                                                .path("/api/auth/**")
                                                .uri("http://localhost:8081"))

                                .route("gemextract-gemini", r -> r
                                                .path("/api/gemini/**")
                                                .filters(f -> f.filter(jwtAuthFilter))
                                                .uri("http://localhost:8082"))

                                .route("gemextract-offres", r -> r
                                                .path("/api/offres/**")
                                                .filters(f -> f.filter(jwtAuthFilter))
                                                .uri("http://localhost:8082"))

                                // ✅ NEW: profile-service on 8083
                                .route("profile-service", r -> r
                                                .path("/api/profile/**")
                                                .filters(f -> f.filter(jwtAuthFilter))
                                                .uri("http://localhost:8083"))

                                .build();
        }
}
