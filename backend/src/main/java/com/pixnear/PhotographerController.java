package com.pixnear;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController @RequestMapping("/api")
public class PhotographerController {
  record Profile(String city, String category, String bio, int ratePerHour) {}
  private final PhotographerRepo repo;
  PhotographerController(PhotographerRepo r) { repo = r; }

  @GetMapping("/photographers")
  public List<Photographer> search(@RequestParam(defaultValue = "") String city,
      @RequestParam(defaultValue = "") String category, @RequestParam(defaultValue = "1000000") int max) {
    return repo.findByVerified(true).stream()
      .filter(p -> city.isBlank() || city.trim().equalsIgnoreCase(p.city))
      .filter(p -> category.isBlank() || String.valueOf(p.category).toLowerCase().contains(category.toLowerCase()))
      .filter(p -> p.ratePerHour <= max).toList();
  }

  @PutMapping("/photographers/me")
  public Photographer update(@RequestBody Profile in, Authentication a) {
    if (in.city() == null || in.city().isBlank() || in.ratePerHour() < 1 || in.ratePerHour() > 100000)
      throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "City and a rate between 1 and 100000 required");
    var p = repo.findByUserId(Long.valueOf(a.getName())).orElseThrow();
    p.city = in.city().trim(); p.category = in.category(); p.bio = in.bio(); p.ratePerHour = in.ratePerHour();
    return repo.save(p);
  }

  @GetMapping("/admin/pending")
  public List<Photographer> pending() { return repo.findByVerified(false); }

  @PutMapping("/admin/photographers/{id}/verify")
  public Photographer verify(@PathVariable Long id) {
    var p = repo.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    p.verified = true;
    return repo.save(p);
  }
}
