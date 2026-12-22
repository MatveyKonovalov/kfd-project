package ru.exament.config

import org.springframework.boot.ApplicationArguments
import org.springframework.boot.ApplicationRunner
import org.springframework.stereotype.Component
import ru.exament.service.LearningService

@Component
class SeedRunner(private val learningService: LearningService) : ApplicationRunner {
    override fun run(args: ApplicationArguments) = learningService.seedIfEmpty()
}
