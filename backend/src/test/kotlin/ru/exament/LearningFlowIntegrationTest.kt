package ru.exament

import org.junit.jupiter.api.Assertions.assertEquals
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.Test
import org.springframework.beans.factory.annotation.Autowired
import org.springframework.boot.test.context.SpringBootTest
import ru.exament.api.SubmitAnswerRequest
import ru.exament.service.LearningService

@SpringBootTest
class LearningFlowIntegrationTest @Autowired constructor(
    private val learningService: LearningService
) {
    @Test
    fun `demo profile and adaptive task flow work`() {
        val dashboard = learningService.dashboard()
        assertEquals("Матвей", dashboard.student.name)

        val before = learningService.topic("geometry")!!.mastery
        val result = learningService.submit("geo-angle", SubmitAnswerRequest("70"))

        assertTrue(result.correct)
        assertTrue(result.mastery > before)
        assertTrue(learningService.stats().attempts >= 1)
        assertTrue(learningService.plan().isNotEmpty())
    }
}
