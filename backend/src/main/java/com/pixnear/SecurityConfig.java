package com.pixnear;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.util.List;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.*;

@Configuration
public class SecurityConfig {
  @Value("${app.jwt-secret}") String secret;
  @Value("${app.frontend}") String frontend;

  SecretKeySpec key() { return new SecretKeySpec(secret.getBytes(), "HmacSHA256"); }
  @Bean JwtEncoder encoder() { return new NimbusJwtEncoder(new ImmutableSecret<>(key())); }
  @Bean JwtDecoder decoder() { return NimbusJwtDecoder.withSecretKey(key()).macAlgorithm(MacAlgorithm.HS256).build(); }
  @Bean BCryptPasswordEncoder passwords() { return new BCryptPasswordEncoder(); }

  @Bean SecurityFilterChain chain(HttpSecurity http) throws Exception {
    var roles = new JwtGrantedAuthoritiesConverter();
    roles.setAuthoritiesClaimName("role");
    roles.setAuthorityPrefix("ROLE_");
    var conv = new JwtAuthenticationConverter();
    conv.setJwtGrantedAuthoritiesConverter(roles);
    var cors = new CorsConfiguration().applyPermitDefaultValues();
    cors.setAllowedOrigins(List.of(frontend));
    cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH"));
    var source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/**", cors);
    return http.csrf(c -> c.disable()).cors(c -> c.configurationSource(source))
      .authorizeHttpRequests(a -> a
        .requestMatchers("/api/auth/**", "/error").permitAll()
        .requestMatchers(HttpMethod.GET, "/api/photographers").permitAll()
        .requestMatchers("/api/admin/**").hasRole("admin")
        .requestMatchers("/api/photographers/me").hasRole("photographer")
        .requestMatchers(HttpMethod.POST, "/api/bookings").hasRole("customer")
        .requestMatchers(HttpMethod.PATCH, "/api/bookings/**").hasRole("photographer")
        .anyRequest().authenticated())
      .oauth2ResourceServer(o -> o.jwt(j -> j.jwtAuthenticationConverter(conv)))
      .build();
  }

  @Bean CommandLineRunner admin(UserRepo users, @Value("${app.admin-email}") String email, @Value("${app.admin-password}") String pass) {
    return args -> {
      if (email.isBlank() || pass.isBlank() || users.findByEmail(email).isPresent()) return;
      var u = new User();
      u.name = "Admin"; u.email = email; u.role = "admin"; u.passwordHash = passwords().encode(pass);
      users.save(u);
    };
  }
}
