package com.GemExtract.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Offre {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 500)
    private String titre;

    @Column(length = 500)
    private String entreprise;

    @Column(length = 500)
    private String lieu;

    @Column(length = 500)
    private String type;

    @Column(length = 500)
    private String salaire;

    @Column(columnDefinition = "text")
    private String description;

    @Column(length = 500)
    private String source;

    @Column(length = 5000) // Increased from 500 to 1000
    private String url;

    private LocalDate dateExtraction;

    @Column(length = 500)
    private String typeContrat;

    @Column(length = 5000) // Increased from 500 to 1000
    private String lienOriginal;

    @Column(length = 1000)
    private String technologie;
}