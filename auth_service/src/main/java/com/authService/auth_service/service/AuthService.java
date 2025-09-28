package com.authService.auth_service.service;

import com.authService.auth_service.dto.UserDto;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import com.authService.auth_service.dto.AuthenticationRequest;
import com.authService.auth_service.dto.AuthenticationResponse;
import com.authService.auth_service.dto.RegisterRequest;
import com.authService.auth_service.model.Role;
import com.authService.auth_service.model.User;
import com.authService.auth_service.repository.UserRepository;
import com.authService.auth_service.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthenticationResponse register(RegisterRequest request) {
        User user = User.builder()
                .username(request.getUsername()) // profile username stored in "username"
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(Role.USER)
                .build();

        userRepository.save(user);

        // ➜ include userId and a few useful claims
        String token = jwtService.generateToken(
                Map.of(
                        "userId", user.getId(),
                        "username", user.getProfileUsername() != null ? user.getProfileUsername() : user.getUsername(),
                        "role", user.getRole().name()),
                user // User implements UserDetails or adapts to it (getUsername() == email)
        );

        return new AuthenticationResponse(token);
    }

    public AuthenticationResponse authenticate(AuthenticationRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()));

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow();

        String token = jwtService.generateToken(
                Map.of(
                        "userId", user.getId(),
                        "username", user.getProfileUsername() != null ? user.getProfileUsername() : user.getUsername(),
                        "role", user.getRole().name()),
                user);

        return new AuthenticationResponse(token);
    }

    public UserDto getCurrentUser(Authentication authentication) {
        String email = authentication.getName(); // from JWT subject (email)
        var user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return new UserDto(user.getId(), user.getProfileUsername(), user.getEmail());
    }
}
