package com.lubaki;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertTrue;

public class PasswordHashTest {
    @Test
    void generateSampleHashes() {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        String[] users = {"customer01", "customer02", "customer03", "manager01", "staff01"};
        String[] rawPasswords = {"Customer01@123", "Customer02@123", "Customer03@123", "Manager01@123", "Staff01@123"};
        for (int i = 0; i < users.length; i++) {
            String hash = encoder.encode(rawPasswords[i]);
            System.out.println("USER: " + users[i] + " | PASS: " + rawPasswords[i] + " | HASH: " + hash);
            assertTrue(encoder.matches(rawPasswords[i], hash));
        }
    }
}
