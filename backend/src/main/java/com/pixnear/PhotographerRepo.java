package com.pixnear;
import jakarta.persistence.LockModeType;
import java.util.*;
import org.springframework.data.jpa.repository.*;
public interface PhotographerRepo extends JpaRepository<Photographer, Long> {
  Optional<Photographer> findByUserId(Long userId);
  List<Photographer> findByVerified(boolean verified);
  @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select p from Photographer p where p.id = :id")
  Optional<Photographer> lock(Long id);
}
