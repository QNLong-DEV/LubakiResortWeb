package com.lubaki.common.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Cấu hình Swagger / OpenAPI 3 cho toàn bộ REST API của Lubaki Resort.
 * Truy cập giao diện tài liệu tại: http://localhost:8080/swagger-ui/index.html
 */
@Configuration
public class OpenApiConfig {

    public static final String BEARER_SCHEME = "bearerAuth";

    @Bean
    public OpenAPI lubakiOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Lubaki Resort Booking API")
                        .version("1.0.0")
                        .description("""
                                Tài liệu REST API cho hệ thống đặt phòng & quản lý khu nghỉ dưỡng **Lubaki Resort**.

                                ### Hướng dẫn xác thực JWT trên Swagger UI
                                1. Gọi `POST /api/auth/login` với tài khoản mẫu (`customer1` / `123456` hoặc `manager1` / `123456`).
                                2. Sao chép giá trị `accessToken` trong phản hồi.
                                3. Bấm nút **Authorize** ở góc trên bên phải và dán token (Swagger tự thêm tiền tố `Bearer `).
                                """)
                        .contact(new Contact().name("Lubaki Resort Team")))
                .servers(List.of(
                        new Server().url("http://localhost:8080").description("Local Backend Server")
                ))
                .addSecurityItem(new SecurityRequirement().addList(BEARER_SCHEME))
                .components(new Components().addSecuritySchemes(
                        BEARER_SCHEME,
                        new SecurityScheme()
                                .name(BEARER_SCHEME)
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Nhập JWT accessToken lấy từ POST /api/auth/login")
                ));
    }
}
