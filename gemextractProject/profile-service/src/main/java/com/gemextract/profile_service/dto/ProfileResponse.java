package com.gemextract.profile_service.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;

@Getter @Builder
public class ProfileResponse {
    public Long id;
    public Long userId;
    public String firstName;
    public String lastName;
    public String headline;
    public String bio;
    public String location;
    public String workMode;
    public Integer experienceYears;
    public String skillsCsv;
    public String domainsCsv;
    public String linkedin;
    public String github;
    public String portfolio;
    public Boolean completed;
    public Boolean skipped;
    public Instant createdAt;
    public Instant updatedAt;
}