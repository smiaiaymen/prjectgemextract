package com.gemextract.profile_service.entity;



import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity @Table(name = "profiles")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Profile {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private Long userId;

    private String firstName;
    private String lastName;
    private String headline;

    @Column(length = 4000) private String bio;
    private String location;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private WorkMode workMode = WorkMode.OnSite;

    private Integer experienceYears;

    @Column(length = 2000) private String skillsCsv;
    @Column(length = 1000) private String domainsCsv;

    private String linkedin;
    private String github;
    private String portfolio;

    private boolean completed;
    private boolean skipped;
    private Instant completedAt;
    private Instant skippedAt;

    @CreationTimestamp private Instant createdAt;
    @UpdateTimestamp  private Instant updatedAt;

    public enum WorkMode { OnSite, Remote, Hybrid }
}

