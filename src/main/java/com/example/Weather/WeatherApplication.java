package com.example.Weather;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.jdbc.core.JdbcTemplate;

@SpringBootApplication
public class WeatherApplication {

	public static void main(String[] args) {
		SpringApplication.run(WeatherApplication.class, args);
	}

	@Bean
	public CommandLineRunner schemaUpdateRunner(JdbcTemplate jdbcTemplate) {
		return args -> {
			try {
				System.out.println("Applying schema updates via SQL...");
				// image_url の型を TEXT に変更（ddl-auto=update では自動更新されない場合があるため）
				jdbcTemplate.execute("ALTER TABLE posts ALTER COLUMN image_url TYPE TEXT");
				jdbcTemplate.execute("ALTER TABLE clothing_items ALTER COLUMN image_url TYPE TEXT");
				System.out.println("Schema updates applied successfully.");
			} catch (Exception e) {
				System.err.println("Schema update skipped or failed: " + e.getMessage());
			}
		};
	}

}
