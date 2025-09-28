package com.gemextract.profile_service.controller;


import com.gemextract.profile_service.dto.ProfileRequest;
import com.gemextract.profile_service.dto.ProfileResponse;
import com.gemextract.profile_service.mapper.ProfileMapper;
import com.gemextract.profile_service.service.ProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService service;

    private Long currentUserId(Authentication auth) {
        if (auth == null || auth.getPrincipal() == null) throw new IllegalStateException("Unauthenticated");
        if (auth.getPrincipal() instanceof Long l) return l;
        return Long.valueOf(auth.getPrincipal().toString());
    }

    /** Create or return current user's profile (idempotent). */
    @GetMapping("/me")
    public ResponseEntity<ProfileResponse> me(Authentication auth) {
        var p = service.ensureForUser(currentUserId(auth));
        return ResponseEntity.ok(ProfileMapper.toResponse(p));
    }

    /** Patch current user's profile. */
    @PatchMapping("/me")
    public ResponseEntity<ProfileResponse> update(Authentication auth, @RequestBody ProfileRequest req) {
        var p = service.updateForUser(currentUserId(auth), req);
        return ResponseEntity.ok(ProfileMapper.toResponse(p));
    }

    /** Mark as completed. */
    @PostMapping("/complete")
    public ResponseEntity<ProfileResponse> complete(Authentication auth) {
        var p = service.complete(currentUserId(auth));
        return ResponseEntity.ok(ProfileMapper.toResponse(p));
    }

    /** Mark as skipped (user hit "Ignore"). */
    @PostMapping("/skip")
    public ResponseEntity<ProfileResponse> skip(Authentication auth) {
        var p = service.skip(currentUserId(auth));
        return ResponseEntity.ok(ProfileMapper.toResponse(p));
    }

    /** Optional: bootstrap profile row for a user id (internal call). */
    @PostMapping("/internal/bootstrap/{userId}")
    public ResponseEntity<ProfileResponse> bootstrap(@PathVariable Long userId) {
        var p = service.ensureForUser(userId);
        return ResponseEntity.ok(ProfileMapper.toResponse(p));
    }
}
