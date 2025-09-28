package com.gemextract.profile_service.mapper;


import com.gemextract.profile_service.dto.ProfileRequest;
import com.gemextract.profile_service.dto.ProfileResponse;
import com.gemextract.profile_service.entity.Profile;

public class ProfileMapper {

    public static ProfileResponse toResponse(Profile p) {
        if (p == null) return null;
        return ProfileResponse.builder()
                .id(p.getId())
                .userId(p.getUserId())
                .firstName(p.getFirstName())
                .lastName(p.getLastName())
                .headline(p.getHeadline())
                .bio(p.getBio())
                .location(p.getLocation())
                .workMode(p.getWorkMode() != null ? p.getWorkMode().name() : null)
                .experienceYears(p.getExperienceYears())
                .skillsCsv(p.getSkillsCsv())
                .domainsCsv(p.getDomainsCsv())
                .linkedin(p.getLinkedin())
                .github(p.getGithub())
                .portfolio(p.getPortfolio())
                .completed(p.isCompleted())
                .skipped(p.isSkipped())
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .build();
    }

    public static void applyPatch(Profile p, ProfileRequest r) {
        if (r.firstName != null) p.setFirstName(r.firstName);
        if (r.lastName != null) p.setLastName(r.lastName);
        if (r.headline != null) p.setHeadline(r.headline);
        if (r.bio != null) p.setBio(r.bio);
        if (r.location != null) p.setLocation(r.location);
        if (r.workMode != null) {
            try { p.setWorkMode(Profile.WorkMode.valueOf(r.workMode)); } catch (IllegalArgumentException ignored) {}
        }
        if (r.experienceYears != null) p.setExperienceYears(r.experienceYears);
        if (r.skillsCsv != null) p.setSkillsCsv(r.skillsCsv);
        if (r.domainsCsv != null) p.setDomainsCsv(r.domainsCsv);
        if (r.linkedin != null) p.setLinkedin(r.linkedin);
        if (r.github != null) p.setGithub(r.github);
        if (r.portfolio != null) p.setPortfolio(r.portfolio);
        if (r.completed != null) p.setCompleted(r.completed);
        if (r.skipped != null) p.setSkipped(r.skipped);
    }
}
