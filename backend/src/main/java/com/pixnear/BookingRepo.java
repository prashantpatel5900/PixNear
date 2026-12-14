package com.pixnear;
import java.time.*;
import java.util.List;
import org.springframework.data.jpa.repository.*;
public interface BookingRepo extends JpaRepository<Booking, Long> {
  List<Booking> findByCustomerId(Long id);
  List<Booking> findByPhotographerId(Long id);
  @Query("select count(b) from Booking b where b.photographerId = :pid and b.eventDate = :day and b.status in ('ACCEPTED','CONFIRMED') and b.startTime < :to and b.endTime > :from")
  long clashes(Long pid, LocalDate day, LocalTime from, LocalTime to);
}
