package com.fluffwalks.backend.features.walks.controller;

import com.fluffwalks.backend.features.walks.entity.Walk;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
interface WalkRepository extends JpaRepository<Walk, Long> {
}

@RestController
@RequestMapping("/api/walks")
public class WalkController {
    @Autowired
    private WalkRepository walkRepository;

    @GetMapping
    public List<Walk> getAllWalks() {
        return walkRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Walk> getWalkById(@PathVariable Long id) {
        Optional<Walk> walk = walkRepository.findById(id);
        return walk.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }
}