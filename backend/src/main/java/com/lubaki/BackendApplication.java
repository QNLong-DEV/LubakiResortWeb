package com.lubaki;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BackendApplication {
    public static void main(String[] args) {
        createDatabaseIfMissing();
        SpringApplication.run(BackendApplication.class, args);
    }
git
    private static void createDatabaseIfMissing() {
        String hostUrl = System.getenv().getOrDefault(
                "DB_SERVER_URL", "jdbc:mariadb://localhost:3306/");
        String username = System.getenv().getOrDefault("DB_USERNAME", "root");
        String password = System.getenv().getOrDefault("DB_PASSWORD", "sapassword");
        try (Connection connection = DriverManager.getConnection(hostUrl, username, password);
             Statement statement = connection.createStatement()) {
            statement.executeUpdate(
                    "CREATE DATABASE IF NOT EXISTS ResortBookingMockDB " +
                    "CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");
            System.out.println("[LubakiHotel] Database ResortBookingMockDB đã sẵn sàng.");
        } catch (Exception ex) {
            throw new IllegalStateException(
                    "Không tạo/kiểm tra được database. Hãy kiểm tra MariaDB đang chạy, " +
                    "DB_USERNAME/DB_PASSWORD và quyền CREATE DATABASE.", ex);
        }
    }
}
