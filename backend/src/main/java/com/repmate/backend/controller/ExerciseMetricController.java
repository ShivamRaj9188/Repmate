package com.repmate.backend.controller;

import com.repmate.backend.model.ExerciseMetric;
import com.repmate.backend.model.WorkoutSession;
import com.repmate.backend.security.UserDetailsImpl;
import com.repmate.backend.service.ExerciseMetricService;
import com.repmate.backend.service.WorkoutSessionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.function.Function;

@RestController
@RequestMapping("/api/metrics")
public class ExerciseMetricController {

    private final ExerciseMetricService metricService;
    private final WorkoutSessionService sessionService;

    @Autowired
    public ExerciseMetricController(ExerciseMetricService metricService, WorkoutSessionService sessionService) {
        this.metricService = metricService;
        this.sessionService = sessionService;
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<?> getMetricsBySession(@PathVariable Long sessionId, Authentication authentication) {
        return withOwnSession(sessionId, authentication, session -> metricService.getMetricsBySessionId(sessionId));
    }

    // Fix: added @Valid to enforce bean validation (@Min, @DecimalMin) on incoming payload
    @PostMapping
    public ResponseEntity<?> createMetric(@Valid @RequestBody ExerciseMetric metric, Authentication authentication) {
        if (metric.getSession() == null || metric.getSession().getId() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "session.id is required"));
        }
        return withOwnSession(metric.getSession().getId(), authentication, session -> {
            metric.setId(null); // always a new row, never an overwrite of an existing one
            metric.setSession(session);
            return metricService.saveMetric(metric);
        });
    }

    /** Runs the action only if the session belongs to the authenticated user. */
    private ResponseEntity<?> withOwnSession(Long sessionId, Authentication authentication,
                                             Function<WorkoutSession, Object> action) {
        UserDetailsImpl principal = (UserDetailsImpl) authentication.getPrincipal();
        WorkoutSession session = sessionService.getSessionById(sessionId).orElse(null);
        if (session == null) {
            return ResponseEntity.notFound().build();
        }
        if (!session.getUser().getId().equals(principal.getId())) {
            return ResponseEntity.status(403).body(Map.of("error", "Access denied"));
        }
        return ResponseEntity.ok(action.apply(session));
    }
}
