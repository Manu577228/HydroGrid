package com.hydrogrid.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

@Configuration
class MonitoringSecurity {
    @Bean
    @Order(1)
    SecurityFilterChain monitoringFilterChain(HttpSecurity http,
                                               @Value("${HYDROGRID_MONITORING_TOKEN:}") String token) throws Exception {
        byte[] expected = ("Bearer " + token).getBytes(StandardCharsets.UTF_8);
        return http.securityMatcher("/actuator/**")
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(sessions -> sessions.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(access -> access
                        .requestMatchers(HttpMethod.GET, "/actuator/health", "/actuator/health/liveness",
                                "/actuator/health/readiness").permitAll()
                        .requestMatchers(HttpMethod.GET, "/actuator/prometheus").access((authentication, context) -> {
                            String supplied = context.getRequest().getHeader(HttpHeaders.AUTHORIZATION);
                            boolean allowed = !token.isBlank() && supplied != null
                                    && MessageDigest.isEqual(expected, supplied.getBytes(StandardCharsets.UTF_8));
                            return new AuthorizationDecision(allowed);
                        })
                        .anyRequest().denyAll())
                .build();
    }
}
