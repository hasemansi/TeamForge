package com.teamforge.auth;

import com.teamforge.security.JwtService;
import com.teamforge.user.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.security.Principal;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    record Register(@NotBlank @Size(max = 100) String name, @NotBlank @Email @Size(max = 150) String email,
                    @NotNull @Size(min = 8, max = 72) String password, @NotNull Role role) {}
    record Login(@NotBlank String email, @NotBlank String password) {}
    record UserView(Long id, String name, String email, Role role) {
        static UserView of(User u) { return new UserView(u.getId(), u.getName(), u.getEmail(), u.getRole()); }
    }
    record Session(String token, UserView user) {}

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthController(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
        this.users = users; this.encoder = encoder; this.jwt = jwt;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    Session register(@Valid @RequestBody Register r) {
        if (r.role() == Role.ADMIN) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin accounts cannot be registered");
        String email = r.email().trim().toLowerCase();
        if (users.findByEmail(email).isPresent()) throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        return session(users.save(new User(r.name().trim(), email, encoder.encode(r.password()), r.role())));
    }

    @PostMapping("/login")
    Session login(@Valid @RequestBody Login r) {
        User u = users.findByEmail(r.email().trim().toLowerCase())
            .filter(x -> x.isEnabled() && encoder.matches(r.password(), x.getPasswordHash()))
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong email or password"));
        return session(u);
    }

    @PostMapping("/logout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void logout(Principal principal) {
        User u = users.findByEmail(principal.getName()).orElseThrow();
        u.revokeTokens();
        users.save(u);
    }

    @GetMapping("/me")
    UserView me(Principal principal) {
        return UserView.of(users.findByEmail(principal.getName()).orElseThrow());
    }

    private Session session(User u) { return new Session(jwt.create(u), UserView.of(u)); }
}
