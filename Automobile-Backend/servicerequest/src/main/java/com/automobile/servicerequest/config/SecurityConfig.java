package com.automobile.servicerequest.config;

import com.automobile.servicerequest.security.GatewayAuthFilter;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
public class SecurityConfig {

    @Autowired
    private GatewayAuthFilter gatewayAuthFilter;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/actuator/**").permitAll()
                        .requestMatchers(HttpMethod.POST,  "/api/service-requests").hasRole("CUSTOMER")
                        .requestMatchers(HttpMethod.GET,   "/api/service-requests/my-requests").hasRole("CUSTOMER")
                        .requestMatchers(HttpMethod.GET,   "/api/service-requests/my-requests/**").hasRole("CUSTOMER")
                        .requestMatchers(HttpMethod.PATCH, "/api/service-requests/my-requests/**").hasRole("CUSTOMER")
                        .requestMatchers(HttpMethod.GET,   "/api/service-requests/assigned").hasRole("TECHNICIAN")
                        .requestMatchers(HttpMethod.GET,   "/api/service-requests/unassigned").hasRole("TECHNICIAN")
                        .requestMatchers(HttpMethod.PATCH, "/api/service-requests/*/self-assign").hasRole("TECHNICIAN")
                        .requestMatchers(HttpMethod.PATCH, "/api/service-requests/*/status").hasAnyRole("TECHNICIAN","ADMIN")
                        .requestMatchers("/api/service-requests/all").hasAnyRole("ADMIN","TECHNICIAN")
                        .requestMatchers("/api/service-requests/summary").hasAnyRole("ADMIN","TECHNICIAN")
                        .requestMatchers("/api/service-requests/search").hasAnyRole("ADMIN","TECHNICIAN")
                        .requestMatchers("/api/service-requests/status/**").hasAnyRole("ADMIN","TECHNICIAN")
                        .requestMatchers(HttpMethod.PATCH, "/api/service-requests/*/assign").hasRole("ADMIN")
                        .anyRequest().authenticated()
                )
                .addFilterBefore(gatewayAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}