package com.substring.auth.app.exceptions;

import com.substring.auth.app.dtos.ApiError;
import com.substring.auth.app.dtos.ErrorResponse;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.validation.BindingResult;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void authExceptionsMapToBadRequestWithPath() {
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/v1/auth/login");

        ResponseEntity<ApiError> response =
                handler.handleAuthException(new BadCredentialsException("bad creds"), request);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("bad creds", response.getBody().message());
        assertEquals("/api/v1/auth/login", response.getBody().path());
    }

    @Test
    void resourceNotFoundMapsTo404() {
        ResponseEntity<ErrorResponse> response =
                handler.handleResourceNotFoundException(new ResourceNotFoundException("missing"));

        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
        assertEquals("missing", response.getBody().message());
        assertEquals(404, response.getBody().statusCode());
    }

    @Test
    void validationErrorsAreJoinedIntoOneMessage() {
        BindingResult bindingResult = mock(BindingResult.class);
        when(bindingResult.getFieldErrors()).thenReturn(List.of(
                new FieldError("obj", "name", "Name is required"),
                new FieldError("obj", "phone", "Phone is required")));
        MethodArgumentNotValidException ex = mock(MethodArgumentNotValidException.class);
        when(ex.getBindingResult()).thenReturn(bindingResult);

        ResponseEntity<ErrorResponse> response = handler.handleValidationException(ex);

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("Name is required; Phone is required", response.getBody().message());
    }

    @Test
    void malformedRequestMapsToGenericBadRequest() {
        ResponseEntity<ErrorResponse> response = handler.handleMalformedRequest(new RuntimeException("boom"));

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("Malformed request: invalid id, date, or enum value", response.getBody().message());
    }

    @Test
    void illegalArgumentMapsToBadRequestWithMessage() {
        ResponseEntity<ErrorResponse> response =
                handler.handleIllegalArgumentException(new IllegalArgumentException("nope"));

        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
        assertEquals("nope", response.getBody().message());
        assertEquals(400, response.getBody().statusCode());
    }
}
