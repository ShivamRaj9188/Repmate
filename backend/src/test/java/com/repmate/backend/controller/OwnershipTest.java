package com.repmate.backend.controller;

import com.repmate.backend.model.Achievement;
import com.repmate.backend.model.User;
import com.repmate.backend.model.WorkoutSession;
import com.repmate.backend.repository.AchievementRepository;
import com.repmate.backend.repository.UserRepository;
import com.repmate.backend.repository.WorkoutSessionRepository;
import com.repmate.backend.security.UserDetailsImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** One user must never read or write another user's data. */
@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:ownership;MODE=PostgreSQL",
        "spring.datasource.username=sa",
        "spring.datasource.password=",
        "app.jwt.secret=test-only-secret-test-only-secret-test-only-secret-test-only-secret"
})
@AutoConfigureMockMvc
class OwnershipTest {

    @Autowired MockMvc mvc;
    @Autowired UserRepository users;
    @Autowired WorkoutSessionRepository sessions;
    @Autowired AchievementRepository achievements;

    private User owner;
    private User stranger;
    private WorkoutSession session;

    @BeforeEach
    void setUp() {
        owner = newUser();
        stranger = newUser();
        session = sessions.save(WorkoutSession.builder()
                .user(owner).exerciseType("SQUAT").startTime(LocalDateTime.now()).build());
    }

    private User newUser() {
        return users.save(User.builder().name("Test").email(UUID.randomUUID() + "@repmate.test")
                .password("hash").role("USER").build());
    }

    private void postJson(String url, User as, String body, int expectedStatus) throws Exception {
        mvc.perform(post(url).with(user(UserDetailsImpl.build(as)))
                .contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().is(expectedStatus));
    }

    private void getAs(String url, User as, int expectedStatus) throws Exception {
        mvc.perform(get(url).with(user(UserDetailsImpl.build(as)))).andExpect(status().is(expectedStatus));
    }

    @Test
    void metricsAreOnlyForTheSessionOwner() throws Exception {
        String metric = "{\"session\":{\"id\":%d},\"reps\":10,\"avgSpeed\":1.5,\"accuracy\":90}".formatted(session.getId());
        String url = "/api/metrics/session/" + session.getId();

        postJson("/api/metrics", stranger, metric, 403);
        postJson("/api/metrics", owner, metric, 200);
        postJson("/api/metrics", owner, "{\"reps\":10}", 400);
        getAs(url, stranger, 403);
        getAs(url, owner, 200);
    }

    @Test
    void createSessionIgnoresClientSuppliedOwnerAndId() throws Exception {
        String body = "{\"id\":%d,\"user\":{\"id\":%d},\"exerciseType\":\"CURL\",\"startTime\":\"2026-01-01T10:00:00\",\"status\":\"COMPLETED\"}"
                .formatted(session.getId(), owner.getId());

        postJson("/api/sessions", stranger, body, 200);

        assertEquals("SQUAT", sessions.findById(session.getId()).orElseThrow().getExerciseType());
        assertEquals(1, sessions.findByUserIdOrderByStartTimeDesc(owner.getId()).size());
        assertEquals("IN_PROGRESS", sessions.findByUserIdOrderByStartTimeDesc(stranger.getId()).get(0).getStatus());
    }

    @Test
    void achievementsArePrivateAndDoNotExposeTheUser() throws Exception {
        achievements.save(Achievement.builder().user(owner).title("First workout").build());
        String url = "/api/achievements/user/" + owner.getId();

        getAs(url, stranger, 403);
        mvc.perform(get(url).with(user(UserDetailsImpl.build(owner))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("First workout"))
                .andExpect(jsonPath("$[0].user").doesNotExist());
    }

    @Test
    void wrongPasswordIsUnauthorizedNotServerError() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"nobody@repmate.test\",\"password\":\"wrong-password\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void workoutsComeBackNewestFirst() {
        sessions.save(WorkoutSession.builder()
                .user(owner).exerciseType("PUSH_UP").startTime(LocalDateTime.now().minusDays(3)).build());
        WorkoutSession newest = sessions.save(WorkoutSession.builder()
                .user(owner).exerciseType("PULL_UP").startTime(LocalDateTime.now().plusMinutes(1)).build());

        var found = sessions.findByUserIdOrderByStartTimeDesc(owner.getId());

        assertEquals(newest.getId(), found.get(0).getId());
        assertEquals("PUSH_UP", found.get(2).getExerciseType());
    }
}
