package ru.exament

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication
class ExamentApplication

fun main(args: Array<String>) {
    runApplication<ExamentApplication>(*args)
}
