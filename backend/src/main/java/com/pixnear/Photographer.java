package com.pixnear;
import jakarta.persistence.*;
@Entity
public class Photographer {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
  @Column(unique = true) public Long userId;
  public String name, city, category, bio;
  public int ratePerHour;
  public boolean verified;
}
