package com.lubaki.common.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.nio.file.Path;

/**
 * Phục vụ file người dùng tải lên (ảnh đại diện) tại /uploads/**,
 * ví dụ /uploads/avatars/5-1a2b3c.png đọc từ {app.upload-dir}/avatars/5-1a2b3c.png.
 */
@Configuration
public class UploadResourceConfig implements WebMvcConfigurer {

    private final Path uploadDir;

    public UploadResourceConfig(@Value("${app.upload-dir:uploads}") String uploadDir) {
        this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations(uploadDir.toUri().toString());
    }
}
