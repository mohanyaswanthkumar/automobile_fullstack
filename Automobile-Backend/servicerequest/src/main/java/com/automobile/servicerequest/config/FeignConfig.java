package com.automobile.servicerequest.config;

import feign.RequestInterceptor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

@Configuration
public class FeignConfig {

    @Bean
    public RequestInterceptor requestInterceptor() {
        return requestTemplate -> {
            ServletRequestAttributes attributes =
                    (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                String authHeader = attributes.getRequest().getHeader("Authorization");
                if (authHeader != null) {
                    requestTemplate.header("Authorization", authHeader);
                }
                // Also forward gateway headers so user-service trusts the call
                String xUser   = attributes.getRequest().getHeader("X-Auth-User");
                String xRole   = attributes.getRequest().getHeader("X-Auth-Role");
                String xUserId = attributes.getRequest().getHeader("X-Auth-UserId");
                if (xUser   != null) requestTemplate.header("X-Auth-User",   xUser);
                if (xRole   != null) requestTemplate.header("X-Auth-Role",   xRole);
                if (xUserId != null) requestTemplate.header("X-Auth-UserId", xUserId);
            }
        };
    }
}