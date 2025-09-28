package com.GemExtract.backend.service;

import com.GemExtract.backend.entity.Offre;
import com.GemExtract.backend.repository.OffreRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OffreService {

  private final OffreRepository repo;

  public Offre save(Offre offre) {
    offre.setDateExtraction(LocalDate.now());
    return repo.save(offre);
  }

  public List<Offre> getAll() {
    List<Offre> offres = repo.findAll();
    System.out.println("Fetched " + offres.size() + " offers: " + offres);
    if (offres.isEmpty()) {
      System.out.println(
          "Warning: Repository returned empty list despite DB having data. Check JPA config or DB connection.");
    }
    return offres;
  }
}
