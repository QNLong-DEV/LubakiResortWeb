package com.lubaki;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = "recaptcha.enabled=false")
@AutoConfigureMockMvc
public class OpenApiSwaggerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;
    // http://localhost:8080/swagger-ui/index.html
    // mvn test -Dtest=OpenApiSwaggerIntegrationTest
    @Test
    void openApiDocsAndSwaggerUi_areAccessibleWithoutAuth_andContainSecurityScheme() throws Exception {
        String apiDocsJson = mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        JsonNode root = objectMapper.readTree(apiDocsJson);
        assertEquals("Lubaki Resort Booking API", root.path("info").path("title").asText());
        assertEquals("http", root.path("components").path("securitySchemes").path("bearerAuth").path("type").asText());
        assertEquals("bearer", root.path("components").path("securitySchemes").path("bearerAuth").path("scheme").asText());

        JsonNode paths = root.path("paths");
        assertTrue(paths.has("/api/auth/login"));
        assertTrue(paths.has("/api/rooms"));
        assertTrue(paths.has("/api/bookings"));
        assertTrue(paths.has("/api/manager/bookings"));

        mockMvc.perform(get("/swagger-ui/index.html"))
                .andExpect(status().isOk());
    }
}
