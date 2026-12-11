package com.teamforge.notification;

import com.teamforge.user.User;
import com.teamforge.user.UserRepository;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {
    record NotificationView(Long id, Long projectId, String projectTitle, String type,
                            String message, boolean read, LocalDateTime createdAt) {}
    record NotificationList(List<NotificationView> notifications, long unreadCount) {}

    private final NotificationRepository notifications;
    private final UserRepository users;

    public NotificationController(NotificationRepository notifications, UserRepository users) {
        this.notifications = notifications;
        this.users = users;
    }

    @GetMapping
    @Transactional(readOnly = true)
    NotificationList list(Principal principal) {
        User user = findUser(principal);
        List<NotificationView> items = notifications.findByUserIdOrderByCreatedAtDescIdDesc(user.getId()).stream()
            .map(notification -> new NotificationView(
                notification.getId(),
                notification.getProject() == null ? null : notification.getProject().getId(),
                notification.getProject() == null ? null : notification.getProject().getTitle(),
                notification.getType(),
                notification.getMessage(),
                notification.isRead(),
                notification.getCreatedAt()))
            .toList();
        return new NotificationList(items, notifications.countByUserIdAndReadFalse(user.getId()));
    }

    @PostMapping("/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void readAll(Principal principal) {
        User user = findUser(principal);
        notifications.findByUserIdOrderByCreatedAtDescIdDesc(user.getId()).stream()
            .filter(notification -> !notification.isRead())
            .forEach(notification -> notification.setRead(true));
    }

    @PostMapping("/{id}/read")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    void readOne(Principal principal, @PathVariable Long id) {
        User user = findUser(principal);
        Notification notification = notifications.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
        if (!notification.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You cannot read this notification");
        }
        notification.setRead(true);
    }

    private User findUser(Principal principal) {
        return users.findByEmail(principal.getName())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}
