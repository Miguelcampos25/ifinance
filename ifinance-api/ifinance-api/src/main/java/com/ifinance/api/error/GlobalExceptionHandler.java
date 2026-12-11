package com.ifinance.api.error;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<List<ApiError>> handleValidation(MethodArgumentNotValidException ex) {
        List<ApiError> errors = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> new ApiError(e.getDefaultMessage(), e.getField() + ": " + e.getDefaultMessage()))
                .toList();
        return ResponseEntity.badRequest().body(errors);
    }

    @ExceptionHandler({ HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class })
    public ResponseEntity<List<ApiError>> handleBadRequest(Exception ex) {
        return build(HttpStatus.BAD_REQUEST, "Requisição inválida. Confira os dados enviados.", ex.getMessage());
    }

    @ExceptionHandler(BusinessException.class)
    public ResponseEntity<List<ApiError>> handleBusiness(BusinessException ex) {
        return build(HttpStatus.BAD_REQUEST, ex.getMessage(), ex.getMessage());
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<List<ApiError>> handleNotFound(NotFoundException ex) {
        return build(HttpStatus.NOT_FOUND, ex.getMessage(), ex.getMessage());
    }

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<List<ApiError>> handleConflict(ConflictException ex) {
        return build(HttpStatus.CONFLICT, ex.getMessage(), ex.getMessage());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<List<ApiError>> handleDataIntegrity(DataIntegrityViolationException ex) {
        log.warn("Violação de integridade de dados", ex);
        return build(HttpStatus.CONFLICT, "Os dados informados conflitam com um registro já existente.",
                "Violação de integridade de dados");
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<List<ApiError>> handleUnauthorized(UnauthorizedException ex) {
        return build(HttpStatus.UNAUTHORIZED, ex.getMessage(), ex.getMessage());
    }

    @ExceptionHandler(AuthenticationException.class)
    public ResponseEntity<List<ApiError>> handleAuthentication(AuthenticationException ex) {
        return build(HttpStatus.UNAUTHORIZED, "Usuário e/ou senha inválida!", ex.getMessage());
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<List<ApiError>> handleAccessDenied(AccessDeniedException ex) {
        return build(HttpStatus.FORBIDDEN, "Você não tem permissão para executar esta ação.", ex.getMessage());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<List<ApiError>> handleUnexpected(Exception ex) {
        if (ex instanceof ErrorResponse errorResponse) {
            String userMessage = errorResponse.getStatusCode().value() == HttpStatus.NOT_FOUND.value()
                    ? "Recurso não encontrado."
                    : "Não foi possível processar a requisição.";
            return ResponseEntity.status(errorResponse.getStatusCode())
                    .body(List.of(new ApiError(userMessage, ex.getMessage())));
        }
        log.error("Erro inesperado", ex);
        return build(HttpStatus.INTERNAL_SERVER_ERROR, "Erro interno. Tente novamente mais tarde.",
                ex.getClass().getSimpleName());
    }

    private ResponseEntity<List<ApiError>> build(HttpStatus status, String user, String developer) {
        return ResponseEntity.status(status).body(List.of(new ApiError(user, developer)));
    }
}
