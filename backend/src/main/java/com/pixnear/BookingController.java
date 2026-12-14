package com.pixnear;

import java.time.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
  record Request(Long photographerId, LocalDate date, LocalTime start, int hours, String venue) {
  }

  private final BookingRepo bookings;
  private final PhotographerRepo photographers;
  private final UserRepo users;

  BookingController(BookingRepo b, PhotographerRepo p, UserRepo u) {
    bookings = b;
    photographers = p;
    users = u;
  }

  @PostMapping
  @Transactional
  public Booking create(@RequestBody Request r, Authentication a) {
    if (r.photographerId() == null || r.date() == null || r.start() == null || !r.date().isAfter(LocalDate.now())
        || r.hours() < 1 || r.hours() > 12 || r.start().toSecondOfDay() + r.hours() * 3600 >= 86400)
      throw error(HttpStatus.BAD_REQUEST, "Choose a future date and 1-12 hours ending before midnight");
    var p = photographers.lock(r.photographerId()).filter(x -> x.verified)
        .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "Photographer not found"));
    var b = new Booking();
    b.customerId = Long.valueOf(a.getName());
    b.customerName = users.findById(b.customerId).orElseThrow().name;
    b.photographerId = p.id;
    b.photographerName = p.name;
    b.venue = r.venue();
    b.eventDate = r.date();
    b.startTime = r.start();
    b.endTime = r.start().plusHours(r.hours());
    b.total = p.ratePerHour * r.hours(); // price server par calculate hota hai
    b.status = "PENDING";
    checkFree(b);
    return bookings.save(b);
  }

  @GetMapping
  public List<Booking> mine(Authentication a) {
    Long uid = Long.valueOf(a.getName());
    return photographers.findByUserId(uid).map(p -> bookings.findByPhotographerId(p.id))
        .orElseGet(() -> bookings.findByCustomerId(uid));
  }

  @PatchMapping("/{id}")
  @Transactional
  public Booking respond(@PathVariable Long id, @RequestParam boolean accept, Authentication a) {
    var me = photographers.findByUserId(Long.valueOf(a.getName())).orElseThrow();
    photographers.lock(me.id);
    var b = bookings.findById(id).filter(x -> x.photographerId.equals(me.id))
        .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "Booking not found"));
    if (!b.status.equals("PENDING"))
      throw error(HttpStatus.CONFLICT, "Already answered");
    if (accept)
      checkFree(b);
    b.status = accept ? "ACCEPTED" : "REJECTED";
    return bookings.save(b);
  }

  private void checkFree(Booking b) {
    if (bookings.clashes(b.photographerId, b.eventDate, b.startTime, b.endTime) > 0)
      throw error(HttpStatus.CONFLICT, "Slot not available");
  }

  private ResponseStatusException error(HttpStatus s, String m) {
    return new ResponseStatusException(s, m);
  }
}
