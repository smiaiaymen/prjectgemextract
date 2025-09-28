package com.GemExtract.backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http.csrf(AbstractHttpConfigurer::disable).authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.GET, "/api/offres/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/gemini/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/offres/**").permitAll()
                .anyRequest().permitAll())
                .httpBasic(httpBasic -> httpBasic.disable())
                .build();
    }
}