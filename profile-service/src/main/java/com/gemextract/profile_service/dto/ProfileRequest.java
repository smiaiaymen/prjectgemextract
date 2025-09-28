package com.gemextract.profile_service.dto;

import lombok.Getter;
import lombok.Setter;

@Getter @Setter
public class ProfileRequest {
    public String firstName;
    public String lastName;
    public String headline;
    public String bio;
    public String location;
    public String workMode;           // OnSite | Remote | Hybrid
    public Integer experienceYears;
    public String skillsCsv;
    public String domainsCsv;
    public String linkedin;
    public String github;
    public String portfolio;
    public Boolean completed;         // optional flag
    public Boolean skipped;           // optional flag
}