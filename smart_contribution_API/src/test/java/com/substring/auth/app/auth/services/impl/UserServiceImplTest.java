package com.substring.auth.app.auth.services.impl;

import com.substring.auth.app.auth.entities.Provider;
import com.substring.auth.app.auth.entities.Role;
import com.substring.auth.app.auth.entities.User;
import com.substring.auth.app.auth.payload.UserDto;
import com.substring.auth.app.auth.repositories.RoleRepository;
import com.substring.auth.app.auth.repositories.UserRepository;
import com.substring.auth.app.exceptions.ResourceNotFoundException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.modelmapper.ModelMapper;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private ModelMapper modelMapper;
    @Mock
    private RoleRepository roleRepository;
    @InjectMocks
    private UserServiceImpl service;

    @Test
    void createUserAssignsGuestRoleAndDefaultsProviderToLocal() {
        UserDto dto = UserDto.builder().email("a@b.com").build();
        User mapped = new User();
        Role guest = Role.builder().name("ROLE_GUEST").build();
        UserDto expected = UserDto.builder().email("a@b.com").build();
        when(userRepository.existsByEmail("a@b.com")).thenReturn(false);
        when(modelMapper.map(dto, User.class)).thenReturn(mapped);
        when(roleRepository.findByName("ROLE_GUEST")).thenReturn(Optional.of(guest));
        when(userRepository.save(mapped)).thenReturn(mapped);
        when(modelMapper.map(mapped, UserDto.class)).thenReturn(expected);

        UserDto result = service.createUser(dto);

        assertSame(expected, result);
        assertEquals(Provider.LOCAL, mapped.getProvider());
        assertTrue(mapped.getRoles().contains(guest));
    }

    @Test
    void createUserKeepsProvidedProvider() {
        UserDto dto = UserDto.builder().email("a@b.com").provider(Provider.GOOGLE).build();
        User mapped = new User();
        when(modelMapper.map(dto, User.class)).thenReturn(mapped);
        when(roleRepository.findByName("ROLE_GUEST")).thenReturn(Optional.empty());
        when(userRepository.save(mapped)).thenReturn(mapped);

        service.createUser(dto);

        assertEquals(Provider.GOOGLE, mapped.getProvider());
    }

    @Test
    void createUserRejectsMissingOrBlankEmail() {
        assertThrows(IllegalArgumentException.class, () -> service.createUser(new UserDto()));
        assertThrows(IllegalArgumentException.class,
                () -> service.createUser(UserDto.builder().email("  ").build()));
        verify(userRepository, never()).save(any());
    }

    @Test
    void createUserRejectsDuplicateEmail() {
        when(userRepository.existsByEmail("a@b.com")).thenReturn(true);

        IllegalArgumentException ex = assertThrows(IllegalArgumentException.class,
                () -> service.createUser(UserDto.builder().email("a@b.com").build()));

        assertEquals("User with given email already exists", ex.getMessage());
        verify(userRepository, never()).save(any());
    }

    @Test
    void getUserByEmailReturnsMappedUser() {
        User user = new User();
        UserDto dto = new UserDto();
        when(userRepository.findByEmail("a@b.com")).thenReturn(Optional.of(user));
        when(modelMapper.map(user, UserDto.class)).thenReturn(dto);

        assertSame(dto, service.getUserByEmail("a@b.com"));
    }

    @Test
    void getUserByEmailThrowsWhenMissing() {
        when(userRepository.findByEmail("x@y.com")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getUserByEmail("x@y.com"));
    }

    @Test
    void getUserByIdReturnsMappedUser() {
        UUID id = UUID.randomUUID();
        User user = new User();
        UserDto dto = new UserDto();
        when(userRepository.findById(id)).thenReturn(Optional.of(user));
        when(modelMapper.map(user, UserDto.class)).thenReturn(dto);

        assertSame(dto, service.getUserById(id.toString()));
    }

    @Test
    void getUserByIdThrowsWhenMissing() {
        UUID id = UUID.randomUUID();
        when(userRepository.findById(id)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getUserById(id.toString()));
    }

    @Test
    void getUserByIdRejectsMalformedUuid() {
        assertThrows(IllegalArgumentException.class, () -> service.getUserById("not-a-uuid"));
    }

    @Test
    void updateUserChangesOnlyProvidedFields() {
        UUID id = UUID.randomUUID();
        User existing = User.builder().id(id).name("Old").image("old.png").password("pw").enable(true).build();
        UserDto update = UserDto.builder().name("New").enable(false).provider(null).build();
        when(userRepository.findById(id)).thenReturn(Optional.of(existing));
        when(userRepository.save(existing)).thenReturn(existing);
        when(modelMapper.map(existing, UserDto.class)).thenReturn(new UserDto());

        service.updateUser(update, id.toString());

        assertEquals("New", existing.getName());
        assertEquals("old.png", existing.getImage());
        assertEquals("pw", existing.getPassword());
        assertFalse(existing.isEnable());
    }

    @Test
    void updateUserThrowsWhenMissing() {
        UUID id = UUID.randomUUID();
        when(userRepository.findById(id)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.updateUser(new UserDto(), id.toString()));
        verify(userRepository, never()).save(any());
    }

    @Test
    void deleteUserDeletesExistingUser() {
        UUID id = UUID.randomUUID();
        User user = new User();
        when(userRepository.findById(id)).thenReturn(Optional.of(user));

        service.deleteUser(id.toString());

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).delete(captor.capture());
        assertSame(user, captor.getValue());
    }

    @Test
    void deleteUserThrowsWhenMissing() {
        UUID id = UUID.randomUUID();
        when(userRepository.findById(id)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.deleteUser(id.toString()));
        verify(userRepository, never()).delete(any());
    }

    @Test
    void getAllUsersMapsEveryUser() {
        User u1 = new User();
        User u2 = new User();
        UserDto d1 = new UserDto();
        UserDto d2 = new UserDto();
        when(userRepository.findAll()).thenReturn(List.of(u1, u2));
        when(modelMapper.map(u1, UserDto.class)).thenReturn(d1);
        when(modelMapper.map(u2, UserDto.class)).thenReturn(d2);

        assertIterableEquals(List.of(d1, d2), service.getAllUsers());
    }

    @Test
    void getAllUsersReturnsEmptyWhenNoUsers() {
        when(userRepository.findAll()).thenReturn(List.of());

        assertFalse(service.getAllUsers().iterator().hasNext());
    }
}
