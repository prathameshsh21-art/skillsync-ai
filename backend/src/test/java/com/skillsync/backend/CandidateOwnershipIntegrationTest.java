package com.skillsync.backend;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillsync.backend.DTO.LoginRequest;
import com.skillsync.backend.DTO.RegisterRequest;
import com.skillsync.backend.entity.Candidate;
import com.skillsync.backend.entity.User;
import com.skillsync.backend.repository.CandidateRepository;
import com.skillsync.backend.repository.ConversationRepository;
import com.skillsync.backend.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class CandidateOwnershipIntegrationTest {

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

    @BeforeEach
    public void cleanDatabase() {
        removeCommittedFixtures();
    }

    @AfterEach
    public void removeFixtures() {
        removeCommittedFixtures();
    }

    private void removeCommittedFixtures() {
        conversationRepository.deleteAll();
        candidateRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    @DisplayName("Authenticated candidate can create and retrieve only their own profile")
    public void ownerCanSaveAndRetrieveOwnProfile() throws Exception {
        String token = tokenFor("Asha Rao", "asha@skillsync.ai", "ashaPass123");
        Candidate profile = profile("Asha Rao", "Java, SQL");

        mockMvc.perform(post("/api/candidate")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profile)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName", is("Asha Rao")))
                .andExpect(jsonPath("$.skills", is("Java, SQL")));

        mockMvc.perform(get("/api/candidate")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].fullName", is("Asha Rao")));
    }

    @Test
    @DisplayName("Candidate API responses do not include the user record or password hash")
    public void candidateResponsesOmitPasswordHash() throws Exception {
        String token = tokenFor("Asha Rao", "asha.safe@skillsync.ai", "ashaPass123");
        User savedUser = userRepository.findByEmail("asha.safe@skillsync.ai").orElseThrow();
        assertNotNull(savedUser.getPassword());
        assertFalse(savedUser.getPassword().isBlank());

        MvcResult created = mockMvc.perform(post("/api/candidate")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profile("Asha Rao", "Java, SQL"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.user").doesNotExist())
                .andExpect(jsonPath("$.fullName", is("Asha Rao")))
                .andReturn();
        assertPasswordAbsent(created, savedUser.getPassword());

        long candidateId = objectMapper.readTree(created.getResponse().getContentAsString()).path("id").asLong();

        MvcResult listed = mockMvc.perform(get("/api/candidate")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].password").doesNotExist())
                .andExpect(jsonPath("$[0].user").doesNotExist())
                .andExpect(jsonPath("$[0].skills", is("Java, SQL")))
                .andReturn();
        assertPasswordAbsent(listed, savedUser.getPassword());

        MvcResult fetched = mockMvc.perform(get("/api/candidate/" + candidateId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.user").doesNotExist())
                .andReturn();
        assertPasswordAbsent(fetched, savedUser.getPassword());

        MvcResult updated = mockMvc.perform(put("/api/candidate/" + candidateId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profile("Asha Rao", "Java, SQL, Spring"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.password").doesNotExist())
                .andExpect(jsonPath("$.user").doesNotExist())
                .andExpect(jsonPath("$.skills", is("Java, SQL, Spring")))
                .andReturn();
        assertPasswordAbsent(updated, savedUser.getPassword());
    }

    @Test
    @DisplayName("Another authenticated candidate cannot read, change, or delete a profile they do not own")
    public void otherUserCannotAccessOrModifyProfile() throws Exception {
        String tokenA = tokenFor("User A", "owner@skillsync.ai", "ownerPass123");
        String tokenB = tokenFor("User B", "other@skillsync.ai", "otherPass123");

        MvcResult created = mockMvc.perform(post("/api/candidate")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profile("User A", "Core Java"))))
                .andExpect(status().isOk())
                .andReturn();
        long candidateId = objectMapper.readTree(created.getResponse().getContentAsString()).path("id").asLong();

        mockMvc.perform(get("/api/candidate")
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));

        mockMvc.perform(get("/api/candidate/" + candidateId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        Candidate tampered = profile("Stolen Name", "Hacked skills");
        mockMvc.perform(put("/api/candidate/" + candidateId)
                        .header("Authorization", "Bearer " + tokenB)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(tampered)))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/candidate/" + candidateId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/candidate/" + candidateId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName", is("User A")))
                .andExpect(jsonPath("$.skills", is("Core Java")));
    }

    @Test
    @DisplayName("The owner can update and delete their own profile")
    public void ownerCanUpdateAndDeleteOwnProfile() throws Exception {
        String token = tokenFor("Meera Shah", "meera@skillsync.ai", "meeraPass123");

        MvcResult created = mockMvc.perform(post("/api/candidate")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profile("Meera Shah", "SQL"))))
                .andExpect(status().isOk())
                .andReturn();
        long candidateId = objectMapper.readTree(created.getResponse().getContentAsString()).path("id").asLong();

        mockMvc.perform(put("/api/candidate/" + candidateId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profile("Meera Shah", "SQL, Spring Boot"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.skills", is("SQL, Spring Boot")));

        mockMvc.perform(delete("/api/candidate/" + candidateId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(content().string("Candidate deleted successfully"));

        mockMvc.perform(get("/api/candidate")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @DisplayName("resumePath can be saved, preserved when omitted, and cleared when empty string is sent")
    public void resumePathSavePreserveAndClear() throws Exception {
        String token = tokenFor("Kiran Patel", "kiran@skillsync.ai", "kiranPass123");

        Candidate withResume = profile("Kiran Patel", "Java, Spring");
        withResume.setResumePath("kiran_resume.pdf");

        mockMvc.perform(post("/api/candidate")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(withResume)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resumePath", is("kiran_resume.pdf")));

        Candidate omittedResume = profile("Kiran Patel", "Java, Spring, SQL");
        mockMvc.perform(post("/api/candidate")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(omittedResume)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resumePath", is("kiran_resume.pdf")));

        Candidate clearedResume = profile("Kiran Patel", "Java, Spring, SQL");
        clearedResume.setResumePath("");
        mockMvc.perform(post("/api/candidate")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(clearedResume)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.resumePath").doesNotExist());
    }

    @Test
    @DisplayName("Candidate endpoints without a token return 401")
    public void unauthenticatedCandidateRequestsReturn401() throws Exception {
        mockMvc.perform(get("/api/candidate"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(post("/api/candidate")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profile("Nobody", "Java"))))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/candidate/1"))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(put("/api/candidate/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(profile("Nobody", "Java"))))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/api/candidate/1"))
                .andExpect(status().isUnauthorized());
    }

    private String tokenFor(String name, String email, String password) throws Exception {
        RegisterRequest register = new RegisterRequest();
        register.setName(name);
        register.setEmail(email);
        register.setPassword(password);
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isOk());

        LoginRequest login = new LoginRequest();
        login.setEmail(email);
        login.setPassword(password);
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(login)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).path("token").asText();
    }

    private void assertPasswordAbsent(MvcResult result, String passwordHash) throws Exception {
        String body = result.getResponse().getContentAsString();
        assertFalse(body.contains("\"password\""), "Response must not contain a password field");
        assertFalse(body.contains(passwordHash), "Response must not contain the stored password hash");
        assertFalse(body.contains("\"user\""), "Response must not contain the linked user record");
    }

    private Candidate profile(String fullName, String skills) {
        Candidate candidate = new Candidate();
        candidate.setFullName(fullName);
        candidate.setCollege("PVG COET");
        candidate.setDegree("B.Tech");
        candidate.setBranch("Computer Science");
        candidate.setTargetDomain("Java Developer");
        candidate.setSkills(skills);
        return candidate;
    }
}
