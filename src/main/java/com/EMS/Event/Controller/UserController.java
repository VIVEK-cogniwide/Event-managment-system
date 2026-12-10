package com.EMS.Event.Controller;

import com.EMS.Event.Model.Event;
import com.EMS.Event.Service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.Set;

@RestController
public class UserController {
    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me/events")
    public ResponseEntity<Set<Event>> getCurrentUserEvents(@AuthenticationPrincipal Long userId) {
        Set<Event> events = userService.getEventsForUser(userId);
        return events == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(events);
    }

    @GetMapping("/{userId}/events")
    public ResponseEntity<Set<Event>> getUserEvents(
            @PathVariable Long userId,
            @AuthenticationPrincipal Long authenticatedUserId
    ) {
        if (!userId.equals(authenticatedUserId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).build();
        }
        Set<Event> events = userService.getEventsForUser(userId);
        return events == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(events);
    }
}
