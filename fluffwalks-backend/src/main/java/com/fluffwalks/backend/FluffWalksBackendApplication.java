package com.fluffwalks.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = "com.fluffwalks.backend")
public class FluffWalksBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(FluffWalksBackendApplication.class, args);
	}

}
