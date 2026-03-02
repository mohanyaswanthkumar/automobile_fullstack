package com.automobile.orderservice.client;

import com.automobile.orderservice.config.FeignConfig;
import com.automobile.orderservice.dto.VehicleResponse;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

@FeignClient(name = "vehicleservice", configuration = FeignConfig.class)
public interface VehicleClient {

    @GetMapping("/api/vehicles/{id}")
    VehicleResponse getVehicleById(@PathVariable("id") Long id);

    @PatchMapping("/api/vehicles/{id}/status")
    VehicleResponse updateVehicleStatus(
            @PathVariable("id") Long id,
            @RequestBody Map<String, String> statusBody);
}