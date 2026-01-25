package com.example.Weather.filter;

import org.springframework.lang.NonNull;
import com.example.Weather.util.JwtUtil;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.ArrayList;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;

    @Override
    protected void doFilterInternal(@NonNull HttpServletRequest request, @NonNull HttpServletResponse response, @NonNull FilterChain filterChain)
            throws ServletException, IOException {

        String uri = request.getRequestURI();
        String method = request.getMethod();
        System.out.println("🔍 Filter Chain: incoming request " + method + " " + uri);

        // OPTIONS リクエスト（CORS preflight）はスキップ
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            logger.info("OPTIONS request received for: " + request.getRequestURI());
            filterChain.doFilter(request, response);
            return;
        }

        try {
            String authHeader = request.getHeader("Authorization");
            logger.info("Request: " + method + " " + uri);
            logger.info("Authorization Header presence: " + (authHeader != null));

            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                logger.info("Token extracted: " + token.substring(0, Math.min(20, token.length())) + "...");

                try {
                    // トークンを検証
                    String email = jwtUtil.extractEmail(token);
                    logger.info("Email extracted: " + email);

                    if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                        if (!jwtUtil.isTokenExpired(token)) {
                            // UserDetailsオブジェクトを作成
                            org.springframework.security.core.userdetails.User userDetails = 
                                    new org.springframework.security.core.userdetails.User(email, "", new ArrayList<>());
                            
                            // 認証情報を設定
                            UsernamePasswordAuthenticationToken authentication = new UsernamePasswordAuthenticationToken(
                                    userDetails, null, new ArrayList<>());
                            authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                            // ユーザーIDをリクエスト属性に保存（後で使用）
                            Long userId = jwtUtil.extractUserId(token);
                            logger.info("User ID extracted: " + userId);
                            request.setAttribute("userId", userId);
                            request.setAttribute("userEmail", email);

                            SecurityContextHolder.getContext().setAuthentication(authentication);
                            logger.info("Authentication set successfully for user: " + email);
                        } else {
                            logger.warn("Token is expired");
                        }
                    }
                } catch (Exception e) {
                    logger.error("JWT Token validation error: " + e.getMessage(), e);
                }
            } else {
                logger.warn("No Bearer token found in Authorization header");
            }
        } catch (Exception e) {
            logger.error("JWT authentication filter error: " + e.getMessage(), e);
        }

        filterChain.doFilter(request, response);
    }
}
