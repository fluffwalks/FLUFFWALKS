package com.fluffwalks.backend.shared.controller;

import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
public class TestController {

    @GetMapping("/test")
    public String test() {
        log.info("=== TEST CONTROLLER HIT ===");
        return "Test controller is working!";
    }

    @GetMapping("/")
    public String root() {
        log.info("=== ROOT ENDPOINT HIT ===");
        return "FluffWalks Backend is running!";
    }
}
