package com.lubaki.config;

import javax.sql.DataSource;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

@Component
public class DataSeeder implements ApplicationRunner {
    private final DataSource dataSource;

    public DataSeeder(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        try (Connection connection = dataSource.getConnection();
             Statement statement = connection.createStatement();
             ResultSet result = statement.executeQuery("SELECT COUNT(*) FROM Accounts")) {
            result.next();
            if (result.getLong(1) > 0) {
                // Nếu tài khoản cũ vẫn còn giữ chỗ REPLACE_WITH_BCRYPT_HASH, cập nhật sang hash BCrypt hợp lệ
                migratePlaceholderPasswords(statement);
                System.out.println("[LubakiHotel] Đã có dữ liệu, bỏ qua import data.sql.");
                return;
            }
        }

        ResourceDatabasePopulator populator =
                new ResourceDatabasePopulator(new ClassPathResource("db/data.sql"));
        populator.setContinueOnError(false);
        populator.execute(dataSource);
        System.out.println(" Đã import dữ liệu mẫu.");
    }

    private void migratePlaceholderPasswords(Statement statement) {
        try {
            statement.executeUpdate("UPDATE Accounts SET passWord = '$2a$10$9JiXYSkOjTbXHqdylXZ77O/BXzgxnV61Z/VXrLlHiPJVlRDfyjJai' WHERE userName = 'customer01' AND passWord = 'REPLACE_WITH_BCRYPT_HASH'");
            statement.executeUpdate("UPDATE Accounts SET passWord = '$2a$10$YBO1PXwMBFeq/5wHW9dnu.hmrNp24nkCwg9.OgCBeDMDkgUdS0Leq' WHERE userName = 'customer02' AND passWord = 'REPLACE_WITH_BCRYPT_HASH'");
            statement.executeUpdate("UPDATE Accounts SET passWord = '$2a$10$KMzGcB5DhWmkxrHQGpryheiDgb/tv8gzpafrCY8F9L8YrLsfRDU.W' WHERE userName = 'customer03' AND passWord = 'REPLACE_WITH_BCRYPT_HASH'");
            statement.executeUpdate("UPDATE Accounts SET passWord = '$2a$10$NO/ND8bLg7TrU3eUUs0uIu2zKCVj5UfsWjZXvef50cH3Z1GplIwEe' WHERE userName = 'manager01' AND passWord = 'REPLACE_WITH_BCRYPT_HASH'");
            statement.executeUpdate("UPDATE Accounts SET passWord = '$2a$10$EK1tHJxDs5ky4wcXMyu2mO7n/HwMu9izxi6stiIvu/JRqFSuAq7S6' WHERE userName = 'staff01' AND passWord = 'REPLACE_WITH_BCRYPT_HASH'");
        } catch (Exception ex) {
            System.err.println("Không thể tự động migrate mật khẩu placeholder: " + ex.getMessage());
        }
    }
}
