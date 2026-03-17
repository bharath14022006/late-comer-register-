package com.system.Service;

import com.zaxxer.hikari.HikariDataSource;
import org.springframework.boot.jdbc.DataSourceBuilder;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import javax.sql.DataSource;

/**
 * DatabaseConfig
 * Java-based configuration for database connection.
 * Currently configured for H2 in-memory database.
 * 
 * To switch to MySQL, update the configuration below and use MySQL driver.
 */
@Configuration
public class DatabaseConfig {

    // H2 Database Configuration (default - works without MySQL)
    private static final String DB_URL = "jdbc:h2:mem:late_comer_db;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE";
    private static final String DB_USERNAME = "root";
    private static final String DB_PASSWORD = "Bha123";
    private static final String DB_DRIVER_CLASS = "org.h2.Driver";

    /**
     * Creates and configures the DataSource.
     * Using HikariCP for connection pooling for better performance.
     * @return Configured DataSource
     */
    @Bean
    @Primary
    public DataSource dataSource() {
        return DataSourceBuilder.create()
                .driverClassName(DB_DRIVER_CLASS)
                .url(DB_URL)
                .username(DB_USERNAME)
                .password(DB_PASSWORD)
                .type(HikariDataSource.class)
                .build();
    }

    /**
     * Configure HikariCP settings for optimal performance
     * These settings can be adjusted based on your needs
     */
    @Bean
    public HikariDataSource hikariDataSource(DataSource dataSource) {
        HikariDataSource hikariDataSource = (HikariDataSource) dataSource;
        hikariDataSource.setMaximumPoolSize(10);
        hikariDataSource.setMinimumIdle(5);
        hikariDataSource.setConnectionTimeout(30000);
        hikariDataSource.setIdleTimeout(600000);
        hikariDataSource.setMaxLifetime(1800000);
        return hikariDataSource;
    }
}
