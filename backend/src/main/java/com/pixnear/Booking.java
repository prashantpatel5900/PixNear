package com.pixnear;

import jakarta.persistence.*;
import java.time.*;

@Entity
public class Booking {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  public Long id;
  public Long customerId, photographerId;
  public String customerName, photographerName, venue, status;
  public LocalDate eventDate;
  public LocalTime startTime, endTime;
  public int total;
}
