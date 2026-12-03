package com.lubaki.common.util;

import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

/**
 * Tiện ích lưu file ảnh tải lên (JPG, PNG, WEBP <= 2MB) vào thư mục uploads/{folder}.
 */
public final class ImageUploadHelper {

    private static final long MAX_BYTES = 2 * 1024 * 1024;

    private ImageUploadHelper() {
    }

    public static String saveImage(String uploadDir, String folder, String prefix, MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Vui lòng chọn file ảnh.");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Dung lượng ảnh tối đa 2MB.");
        }
        String ext = detectExtension(file.getContentType());
        if (ext == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP.");
        }

        Path dir = Path.of(uploadDir, folder).toAbsolutePath().normalize();
        String fileName = prefix + "-" + UUID.randomUUID() + "." + ext;
        try {
            Files.createDirectories(dir);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, dir.resolve(fileName));
            }
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu file ảnh lên máy chủ.");
        }
        return "/uploads/" + folder + "/" + fileName;
    }

    private static String detectExtension(String contentType) {
        if ("image/jpeg".equalsIgnoreCase(contentType)) return "jpg";
        if ("image/png".equalsIgnoreCase(contentType)) return "png";
        if ("image/webp".equalsIgnoreCase(contentType)) return "webp";
        return null;
    }
}
