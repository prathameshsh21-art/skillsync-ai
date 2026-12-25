package com.skillsync.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillsync.backend.DTO.LoginRequest;
import com.skillsync.backend.DTO.RegisterRequest;
import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.ConversationRepository;
import com.skillsync.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class AuthenticationIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CandidateRepository candidateRepository;

    @Autowired
    private ConversationRepository conversationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    public void cleanDatabase() {
        conversationRepository.deleteAll();
        candidateRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("1. New user registration returns JWT token and stores BCrypt hashed password")
    public void testNewUserRegistration_Success() throws Exception {
        RegisterRequest registerRequest = new RegisterRequest();
        registerRequest.setName("John Doe");
        registerRequest.setEmail("john.doe@skillsync.ai");
        registerRequest.setPassword("securePassword123");

        MvcResult result = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", containsString("User registered successfully")))
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        // Verify stored in MySQL with BCrypt hash
        User savedUser = userRepository.findByEmail("john.doe@skillsync.ai").orElse(null);
        assertNotNull(savedUser, "User must be persisted in database");
        assertEquals("John Doe", savedUser.getName());
        assertTrue(passwordEncoder.matches("securePassword123", savedUser.getPassword()), "BCrypt must match password");
        assertNotEquals("securePassword123", savedUser.getPassword(), "Raw password must never be stored");
        assertTrue(savedUser.getPassword().startsWith("$2a$") || savedUser.getPassword().startsWith("$2b$"),
                "Password must use standard BCrypt prefix");
    }

    @Test
    @DisplayName("2. Duplicate user registration is properly rejected with 409 Conflict")
    public void testDuplicateRegistration_Rejected() throws Exception {
        RegisterRequest first = new RegisterRequest();
        first.setName("Jane Doe");
        first.setEmail("jane.doe@skillsync.ai");
        first.setPassword("firstPassword123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(first)))
                .andExpect(status().isOk());

        // Duplicate registration attempt
        RegisterRequest duplicate = new RegisterRequest();
        duplicate.setName("Jane Clone");
        duplicate.setEmail("jane.doe@skillsync.ai");
        duplicate.setPassword("secondPassword123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicate)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message", containsString("already registered")));
    }

    @Test
    @DisplayName("3. Login succeeds with correct credentials and returns JWT")
    public void testLogin_Success() throws Exception {
        RegisterRequest register = new RegisterRequest();
        register.setName("Alex Smith");
        register.setEmail("alex.smith@skillsync.ai");
        register.setPassword("mySecretPass123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isOk());

        LoginRequest login = new LoginRequest();
        login.setEmail("alex.smith@skillsync.ai");
        login.setPassword("mySecretPass123");

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message", is("Login successful!")))
                .andExpect(jsonPath("$.token").isString())
                .andExpect(jsonPath("$.token").isNotEmpty());
    }

    @Test
    @DisplayName("4. Login fails with incorrect credentials and returns 401 without basic auth header")
    public void testLogin_FailsWithIncorrectCredentials() throws Exception {
        RegisterRequest register = new RegisterRequest();
        register.setName("Test User");
        register.setEmail("test.user@skillsync.ai");
        register.setPassword("correctPassword");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isOk());

        LoginRequest wrongLogin = new LoginRequest();
        wrongLogin.setEmail("test.user@skillsync.ai");
        wrongLogin.setPassword("wrongPassword");

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(wrongLogin)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message", containsString("Invalid email or password")))
                .andReturn();

        // Critical verification: No WWW-Authenticate: Basic challenge header
        String authHeader = result.getResponse().getHeader("WWW-Authenticate");
        assertTrue(authHeader == null || !authHeader.toLowerCase().contains("basic"),
                "WWW-Authenticate header must not contain Basic auth challenge");
    }

    @Test
    @DisplayName("5. Protected endpoint without JWT returns JSON 401 and NO WWW-Authenticate: Basic header")
    public void testProtectedEndpoint_WithoutJwt_ReturnsJson401_NoBasicHeader() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/conversations"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.error", is("Unauthorized")))
                .andReturn();

        String authHeader = result.getResponse().getHeader("WWW-Authenticate");
        assertTrue(authHeader == null || !authHeader.toLowerCase().contains("basic"),
                "Browser native Basic Auth dialog must never be triggered; WWW-Authenticate must not be Basic");
    }

    @Test
    @DisplayName("6. Protected endpoint with invalid or expired JWT returns JSON 401 and NO WWW-Authenticate: Basic header")
    public void testProtectedEndpoint_WithInvalidJwt_ReturnsJson401() throws Exception {
        MvcResult result = mockMvc.perform(get("/api/conversations")
                        .header("Authorization", "Bearer invalid.malformed.token"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.error", is("Unauthorized")))
                .andReturn();

        String authHeader = result.getResponse().getHeader("WWW-Authenticate");
        assertTrue(authHeader == null || !authHeader.toLowerCase().contains("basic"),
                "Invalid JWT must not trigger Basic Auth challenge");
    }

    @Test
    @DisplayName("7. Protected endpoint with valid JWT succeeds")
    public void testProtectedEndpoint_WithValidJwt_Success() throws Exception {
        RegisterRequest register = new RegisterRequest();
        register.setName("Developer");
        register.setEmail("dev@skillsync.ai");
        register.setPassword("devPassword2026");

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isOk())
                .andReturn();

        String token = objectMapper.readTree(regResult.getResponse().getContentAsString()).path("token").asText();

        // Access protected endpoint with token
        mockMvc.perform(get("/api/conversations")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @DisplayName("8. Candidate profile can be saved and retrieved for authenticated user")
    public void testCandidateProfile_SaveAndRetrieve() throws Exception {
        RegisterRequest register = new RegisterRequest();
        register.setName("Sarah Connor");
        register.setEmail("sarah@skillsync.ai");
        register.setPassword("sarahPass123");

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isOk())
                .andReturn();

        String token = objectMapper.readTree(regResult.getResponse().getContentAsString()).path("token").asText();

        Candidate candidate = new Candidate();
        candidate.setFullName("Sarah Connor");
        candidate.setCollege("MIT");
        candidate.setDegree("B.Tech");
        candidate.setBranch("Computer Science");
        candidate.setTargetDomain("Java Backend Developer");
        candidate.setSkills("Java, Spring Boot, MySQL");

        // Save candidate
        mockMvc.perform(post("/api/candidate")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(candidate)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName", is("Sarah Connor")))
                .andExpect(jsonPath("$.targetDomain", is("Java Backend Developer")));

        // Get candidate
        mockMvc.perform(get("/api/candidate")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].fullName", is("Sarah Connor")));
    }

    @Test
    @DisplayName("9. GET /api/auth/profile requires JWT and returns safe user info when authenticated")
    public void testAuthProfileEndpoint_RequiresAuthentication() throws Exception {
        mockMvc.perform(get("/api/auth/profile"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error", is("Unauthorized")));

        RegisterRequest register = new RegisterRequest();
        register.setName("Priya Nair");
        register.setEmail("priya@skillsync.ai");
        register.setPassword("priyaPass123");

        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isOk())
                .andReturn();

        String token = objectMapper.readTree(regResult.getResponse().getContentAsString()).path("token").asText();

        mockMvc.perform(get("/api/auth/profile")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("priya@skillsync.ai")))
                .andExpect(jsonPath("$.name", is("Priya Nair")))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    @DisplayName("10. Registration rejects invalid input with 400 and validation messages")
    public void testRegistration_ValidationErrors() throws Exception {
        RegisterRequest blankName = new RegisterRequest();
        blankName.setName("   ");
        blankName.setEmail("valid@skillsync.ai");
        blankName.setPassword("validPass123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(blankName)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.message").isNotEmpty());

        RegisterRequest badEmail = new RegisterRequest();
        badEmail.setName("Test User");
        badEmail.setEmail("not-an-email");
        badEmail.setPassword("validPass123");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(badEmail)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.email").exists());

        RegisterRequest shortPassword = new RegisterRequest();
        shortPassword.setName("Test User");
        shortPassword.setEmail("short@skillsync.ai");
        shortPassword.setPassword("12345");

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(shortPassword)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.password").exists());
    }
}
