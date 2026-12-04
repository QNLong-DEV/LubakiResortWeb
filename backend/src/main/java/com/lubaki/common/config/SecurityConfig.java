    package com.lubaki.common.config;

    import com.lubaki.common.security.CustomUserDetailsService;
    import com.lubaki.common.security.JwtAuthenticationFilter;
    import com.lubaki.common.security.JwtService;
    import com.lubaki.common.security.TokenBlacklistService;
    import lombok.RequiredArgsConstructor;
    import org.springframework.context.annotation.Bean;
    import org.springframework.context.annotation.Configuration;
    import org.springframework.http.HttpMethod;
    import org.springframework.http.HttpStatus;
    import org.springframework.security.authentication.AuthenticationManager;
    import org.springframework.security.config.Customizer;
    import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
    import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
    import org.springframework.security.config.annotation.web.builders.HttpSecurity;
    import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
    import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
    import org.springframework.security.config.http.SessionCreationPolicy;
    import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
    import org.springframework.security.crypto.password.PasswordEncoder;
    import org.springframework.security.web.SecurityFilterChain;
    import org.springframework.security.web.authentication.HttpStatusEntryPoint;
    import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
    import org.springframework.web.cors.CorsConfiguration;
    import org.springframework.web.cors.CorsConfigurationSource;
    import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

    import java.util.List;

    @Configuration
    @EnableWebSecurity
    @EnableMethodSecurity
    @RequiredArgsConstructor
    public class SecurityConfig {

        private final JwtService jwtService;
        private final CustomUserDetailsService userDetailsService;
        private final TokenBlacklistService tokenBlacklistService;

        @Bean
        public PasswordEncoder passwordEncoder() {
            return new BCryptPasswordEncoder();
        }

        @Bean
        public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
            return config.getAuthenticationManager();
        }

        @Bean
        public CorsConfigurationSource corsConfigurationSource() {
            CorsConfiguration config = new CorsConfiguration();
            config.setAllowedOrigins(List.of("http://localhost:5173"));
            config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
            config.setAllowedHeaders(List.of("*"));
            config.setAllowCredentials(true);

            UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
            source.registerCorsConfiguration("/**", config);
            return source;
        }

        private JwtAuthenticationFilter jwtFilter() {
            return new JwtAuthenticationFilter(jwtService, userDetailsService, tokenBlacklistService);
        }

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
            http
                    .cors(Customizer.withDefaults())
                    .csrf(AbstractHttpConfigurer::disable)
                    .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                    .anonymous(a -> a.authorities("ROLE_GUEST"))
                    .authorizeHttpRequests(auth -> auth
                            .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                            .requestMatchers("/uploads/**", "/ws/chat/**", "/error").permitAll()
                            .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                            .requestMatchers("/api/auth/login", "/api/auth/register", "/api/auth/logout", "/api/auth/refresh").permitAll()
                            .requestMatchers(HttpMethod.GET, "/api/rooms/**", "/api/services/**", "/api/vouchers/available").permitAll()
                            .requestMatchers(HttpMethod.POST, "/api/bookings/quote").permitAll()
                            .requestMatchers("/api/payments/vnpay/ipn").permitAll()

                            // Quản lý
                            .requestMatchers("/api/manager/**").hasRole("MANAGER")

                            // Khách hàng
                            .requestMatchers("/api/bookings/**", "/api/conversations/**",
                                    "/api/reviews/**", "/api/payments/vnpay/create", "/api/payments/vnpay/return",
                                    "/api/notifications/**")
                            .hasRole("CUSTOMER")

                            // Hồ sơ & đổi mật khẩu (cả CUSTOMER lẫn MANAGER)
                            .requestMatchers("/api/auth/profile/**", "/api/auth/change-password/**").authenticated()

                            .anyRequest().authenticated())
                    .exceptionHandling(e -> e
                            .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
                    .addFilterBefore(jwtFilter(), UsernamePasswordAuthenticationFilter.class);

            return http.build();
        }
    }