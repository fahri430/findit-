package com.findit.campus;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.io.IOException;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;

@SpringBootApplication
public class FindItApplication {

    public static void main(String[] args) {
        configureDatasourceFromDatabaseUrl();
        SpringApplication.run(FindItApplication.class, args);
    }

    static void configureDatasourceFromDatabaseUrl() {
        if (hasText(System.getenv("DB_URL")) || hasText(System.getProperty("spring.datasource.url"))) {
            return;
        }
        String databaseUrl = System.getenv("DATABASE_URL");
        if (!hasText(databaseUrl)) {
            databaseUrl = readEnvValue(Path.of(".env.local"), "DATABASE_URL");
        }
        if (!hasText(databaseUrl)) {
            databaseUrl = readEnvValue(Path.of(".env"), "DATABASE_URL");
        }
        if (!hasText(databaseUrl)) {
            return;
        }
        if (databaseUrl.startsWith("jdbc:")) {
            System.setProperty("spring.datasource.url", databaseUrl);
            return;
        }
        if (databaseUrl.startsWith("postgresql://") || databaseUrl.startsWith("postgres://")) {
            URI uri = URI.create(databaseUrl);
            String host = uri.getHost();
            if (!hasText(host)) {
                return;
            }
            int port = uri.getPort() > 0 ? uri.getPort() : 5432;
            String path = uri.getRawPath() != null ? uri.getRawPath() : "";
            String query = uri.getRawQuery() != null ? "?" + uri.getRawQuery() : "";
            System.setProperty("spring.datasource.url", "jdbc:postgresql://" + host + ":" + port + path + query);
            String userInfo = uri.getRawUserInfo();
            if (hasText(userInfo)) {
                int colon = userInfo.indexOf(':');
                String user = colon >= 0 ? userInfo.substring(0, colon) : userInfo;
                String pass = colon >= 0 ? userInfo.substring(colon + 1) : "";
                if (!hasText(System.getenv("DB_USERNAME"))) {
                    System.setProperty("spring.datasource.username", URLDecoder.decode(user, StandardCharsets.UTF_8));
                }
                if (!hasText(System.getenv("DB_PASSWORD")) && hasText(pass)) {
                    System.setProperty("spring.datasource.password", URLDecoder.decode(pass, StandardCharsets.UTF_8));
                }
            }
        }
    }

    private static String readEnvValue(Path envFile, String key) {
        if (!Files.isRegularFile(envFile)) {
            return null;
        }
        try {
            for (String rawLine : Files.readAllLines(envFile, StandardCharsets.UTF_8)) {
                String line = rawLine.trim();
                if (line.isEmpty() || line.startsWith("#")) {
                    continue;
                }
                if (line.startsWith("export ")) {
                    line = line.substring("export ".length()).trim();
                }
                int eq = line.indexOf('=');
                if (eq <= 0 || !line.substring(0, eq).trim().equals(key)) {
                    continue;
                }
                String value = line.substring(eq + 1).trim();
                if ((value.startsWith("\"") && value.endsWith("\""))
                        || (value.startsWith("'") && value.endsWith("'"))) {
                    value = value.substring(1, value.length() - 1);
                }
                return value;
            }
        } catch (IOException ignored) {
            // Fall back to default application.properties datasource settings
        }
        return null;
    }

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
