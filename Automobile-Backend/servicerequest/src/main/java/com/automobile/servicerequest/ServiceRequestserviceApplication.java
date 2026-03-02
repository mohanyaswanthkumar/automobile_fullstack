package com.automobile.servicerequest;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients
public class ServiceRequestserviceApplication {

	public static void main(String[] args) {
		SpringApplication.run(ServiceRequestserviceApplication.class, args);
	}

}
