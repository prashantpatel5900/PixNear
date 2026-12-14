package com.pixnear;

import java.time.Instant;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
  record Register(String name, String email, String password, String role) {
  }

  record Login(String email, String password) {
  }

  private final UserRepo users;
  private final PhotographerRepo photographers;
  private final BCryptPasswordEncoder passwords;
  private final JwtEncoder jwt;

  AuthController(UserRepo u, PhotographerRepo p, BCryptPasswordEncoder b, JwtEncoder j) {
    users = u;
    photographers = p;
    passwords = b;
    jwt = j;
  }

  @PostMapping("/register")
  @Transactional
  public Map<String, String> register(@RequestBody Register r) {
    if (r.name() == null || r.name().isBlank() || r.email() == null || !r.email().contains("@")
        || r.password() == null || r.password().length() < 8
        || !("customer".equals(r.role()) || "photographer".equals(r.role())))
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Name, valid email and 8+ character password required");
    var email = r.email().trim().toLowerCase();
    if (users.findByEmail(email).isPresent())
      throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
    var u = new User();
    u.name = r.name();
    u.email = email;
    u.role = r.role();
    u.passwordHash = passwords.encode(r.password());
    users.save(u);
    if (u.role.equals("photographer")) {
      var p = new Photographer();
      p.userId = u.id;
      p.name = u.name;
      photographers.save(p);
    }
    return token(u);
  }

  @PostMapping("/login")
  public Map<String, String> login(@RequestBody Login r) {
    var u = users.findByEmail(String.valueOf(r.email()).trim().toLowerCase())
        .filter(x -> r.password() != null && passwords.matches(r.password(), x.passwordHash))
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong email or password"));
    return token(u);
  }

  private Map<String, String> token(User u) {
    var claims = JwtClaimsSet.builder().subject(u.id.toString()).claim("role", u.role)
        .issuedAt(Instant.now()).expiresAt(Instant.now().plusSeconds(86400)).build();
    var t = jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
    return Map.of("token", t, "role", u.role, "name", u.name);
  }
}
