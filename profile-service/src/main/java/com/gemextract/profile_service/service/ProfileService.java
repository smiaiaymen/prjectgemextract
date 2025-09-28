package com.gemextract.profile_service.service;


import com.gemextract.profile_service.dto.ProfileRequest;
import com.gemextract.profile_service.entity.Profile;
import com.gemextract.profile_service.mapper.ProfileMapper;
import com.gemextract.profile_service.repository.ProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class ProfileService {

    private final ProfileRepository repo;

    @Transactional
    public Profile ensureForUser(Long userId) {
        return repo.findByUserId(userId).orElseGet(() ->
                repo.save(Profile.builder().userId(userId).build()));
    }

    @Transactional(readOnly = true)
    public Profile getForUser(Long userId) {
        return repo.findByUserId(userId).orElseThrow();
    }

    @Transactional
    public Profile updateForUser(Long userId, ProfileRequest req) {
        Profile p = ensureForUser(userId);
        ProfileMapper.applyPatch(p, req);
        return repo.save(p);
    }

    @Transactional
    public Profile skip(Long userId) {
        Profile p = ensureForUser(userId);
        p.setSkipped(true);
        p.setSkippedAt(Instant.now());
        return repo.save(p);
    }

    @Transactional
    public Profile complete(Long userId) {
        Profile p = ensureForUser(userId);
        p.setCompleted(true);
        p.setCompletedAt(Instant.now());
        p.setSkipped(false);
        return repo.save(p);
    }
}
