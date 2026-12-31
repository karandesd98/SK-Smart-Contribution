package com.substring.auth.app.auth.services.impl;

import com.substring.auth.app.auth.payload.UserDto;
import com.substring.auth.app.auth.services.UserService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private UserService userService;
    @Mock
    private PasswordEncoder passwordEncoder;

    @Test
    void registerUserEncodesPasswordBeforeCreating() {
        AuthServiceImpl service = new AuthServiceImpl(userService, passwordEncoder);
        UserDto input = UserDto.builder().email("a@b.com").password("plain").build();
        UserDto created = UserDto.builder().email("a@b.com").build();
        when(passwordEncoder.encode("plain")).thenReturn("hashed");
        when(userService.createUser(input)).thenReturn(created);

        UserDto result = service.registerUser(input);

        assertSame(created, result);
        assertEquals("hashed", input.getPassword());
    }

    @Test
    void registerUserPropagatesCreationFailure() {
        AuthServiceImpl service = new AuthServiceImpl(userService, passwordEncoder);
        UserDto input = UserDto.builder().email("a@b.com").password("plain").build();
        when(passwordEncoder.encode("plain")).thenReturn("hashed");
        when(userService.createUser(input)).thenThrow(new IllegalArgumentException("exists"));

        assertThrows(IllegalArgumentException.class, () -> service.registerUser(input));
    }

    @Test
    void registerUserFailsWhenPasswordMissing() {
        AuthServiceImpl service = new AuthServiceImpl(userService, passwordEncoder);
        UserDto input = UserDto.builder().email("a@b.com").build();
        when(passwordEncoder.encode(null)).thenThrow(new IllegalArgumentException("rawPassword cannot be null"));

        assertThrows(IllegalArgumentException.class, () -> service.registerUser(input));
    }
}
