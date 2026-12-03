package com.lubaki.common.config;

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
}
