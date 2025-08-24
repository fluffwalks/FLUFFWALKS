package com.fluffwalks.backend.security.filters;

import com.fluffwalks.backend.security.jwt.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    
    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;
    
    // Rate limiting: Track failed attempts per IP
    private final ConcurrentHashMap<String, AtomicInteger> failedAttempts = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, Long> blockedIPs = new ConcurrentHashMap<>();
    
    // Security thresholds
    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final long BLOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes
    
    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {
        
        String clientIP = getClientIP(request);
        
        // Check if IP is blocked
        if (isIPBlocked(clientIP)) {
            log.warn("Blocked IP attempting access: {}", clientIP);
            response.setStatus(429); // 429 Too Many Requests
            response.getWriter().write("Too many failed attempts. Please try again later.");
            return;
        }
        
        final String authHeader = request.getHeader("Authorization");
        
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }
        
        try {
            String jwt = authHeader.substring(7);
            
            // Validate JWT format before processing
            if (jwt.trim().isEmpty()) {
                log.warn("Empty JWT token from IP: {}", clientIP);
                incrementFailedAttempts(clientIP);
                filterChain.doFilter(request, response);
                return;
            }
            
            String username = jwtService.extractUsername(jwt);
            
            if (username == null) {
                log.warn("Invalid JWT token format from IP: {}", clientIP);
                incrementFailedAttempts(clientIP);
                filterChain.doFilter(request, response);
                return;
            }
            
            if (SecurityContextHolder.getContext().getAuthentication() == null) {
                UserDetails userDetails = this.userDetailsService.loadUserByUsername(username);
                
                if (jwtService.isTokenValid(jwt, userDetails)) {
                    UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                            userDetails,
                            null,
                            userDetails.getAuthorities()
                    );
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                    
                    // Reset failed attempts on successful authentication
                    resetFailedAttempts(clientIP);
                    
                    log.debug("JWT authentication successful for user: {} from IP: {}", username, clientIP);
                } else {
                    log.warn("Invalid JWT token for user: {} from IP: {}", username, clientIP);
                    incrementFailedAttempts(clientIP);
                }
            }
        } catch (Exception e) {
            log.error("Error processing JWT token from IP {}: {}", clientIP, e.getMessage());
            incrementFailedAttempts(clientIP);
        }
        
        filterChain.doFilter(request, response);
    }
    
    private String getClientIP(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
    
    private boolean isIPBlocked(String clientIP) {
        Long blockedUntil = blockedIPs.get(clientIP);
        if (blockedUntil != null && System.currentTimeMillis() < blockedUntil) {
            return true;
        }
        // Remove expired block
        if (blockedUntil != null) {
            blockedIPs.remove(clientIP);
        }
        return false;
    }
    
    private void incrementFailedAttempts(String clientIP) {
        AtomicInteger attempts = failedAttempts.computeIfAbsent(clientIP, k -> new AtomicInteger(0));
        int currentAttempts = attempts.incrementAndGet();
        
        if (currentAttempts >= MAX_FAILED_ATTEMPTS) {
            long blockUntil = System.currentTimeMillis() + BLOCK_DURATION_MS;
            blockedIPs.put(clientIP, blockUntil);
            failedAttempts.remove(clientIP);
            log.warn("IP {} blocked for {} minutes due to {} failed attempts", 
                    clientIP, BLOCK_DURATION_MS / (60 * 1000), currentAttempts);
        }
    }
    
    private void resetFailedAttempts(String clientIP) {
        failedAttempts.remove(clientIP);
    }
}
