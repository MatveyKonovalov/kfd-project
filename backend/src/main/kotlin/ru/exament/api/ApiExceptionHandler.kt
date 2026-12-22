package ru.exament.api

import org.springframework.http.HttpStatus
import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.ExceptionHandler
import org.springframework.web.bind.annotation.RestControllerAdvice

@RestControllerAdvice
class ApiExceptionHandler {
    @ExceptionHandler(IllegalArgumentException::class)
    fun badRequest(ex: IllegalArgumentException) = ResponseEntity.status(HttpStatus.BAD_REQUEST)
        .body(mapOf("error" to (ex.message ?: "Некорректный запрос")))

    @ExceptionHandler(NoSuchElementException::class)
    fun notFound(ex: NoSuchElementException) = ResponseEntity.status(HttpStatus.NOT_FOUND)
        .body(mapOf("error" to (ex.message ?: "Объект не найден")))
}
