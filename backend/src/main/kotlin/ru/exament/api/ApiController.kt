package ru.exament.api

import org.springframework.http.HttpStatus
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException
import ru.exament.service.LearningService
import java.time.LocalDate

@RestController
@CrossOrigin(origins = ["http://localhost:5173"])
@RequestMapping("/api")
class ApiController(private val learningService: LearningService) {

    @GetMapping("/health")
    fun health() = mapOf("status" to "ok", "service" to "exament-plus-api")

    @GetMapping("/dashboard")
    fun dashboard() = learningService.dashboard()

    @GetMapping("/goal")
    fun goal() = learningService.getGoal()

    @PutMapping("/goal")
    fun updateGoal(@RequestBody request: GoalRequest) = guarded { learningService.updateGoal(request) }

    @PostMapping("/diagnostic")
    fun diagnostic(@RequestBody request: DiagnosticRequest) = guarded { learningService.diagnostic(request) }

    @GetMapping("/topics")
    fun topics() = learningService.topics()

    @GetMapping("/topics/{id}")
    fun topic(@PathVariable id: String) = learningService.topic(id) ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Тема не найдена")

    @GetMapping("/tasks")
    fun tasks(@RequestParam(required = false) topicId: String?) = learningService.tasks(topicId)

    @GetMapping("/tasks/{id}")
    fun task(@PathVariable id: String) = learningService.task(id) ?: throw ResponseStatusException(HttpStatus.NOT_FOUND, "Задание не найдено")

    @PostMapping("/tasks/{id}/submit")
    fun submit(@PathVariable id: String, @RequestBody request: SubmitAnswerRequest) = guarded { learningService.submit(id, request) }

    @GetMapping("/plan")
    fun plan() = learningService.plan()

    @PostMapping("/plan/rebuild")
    fun rebuildPlan() = learningService.rebuildPlan()

    @GetMapping("/calendar")
    fun calendar(@RequestParam(required = false) year: Int?, @RequestParam(required = false) month: Int?): List<PlanItemDto> {
        val items = learningService.plan()
        if (year == null || month == null) return items
        return items.filter { it.date.year == year && it.date.monthValue == month }
    }

    @GetMapping("/stats")
    fun stats() = learningService.stats()

    @PostMapping("/assistant/explain")
    fun explain(@RequestBody request: AssistantRequest) = learningService.explanation(request.taskId, request.question)

    private fun <T> guarded(block: () -> T): T = try {
        block()
    } catch (ex: IllegalArgumentException) {
        throw ResponseStatusException(HttpStatus.BAD_REQUEST, ex.message ?: "Некорректный запрос")
    } catch (ex: NoSuchElementException) {
        throw ResponseStatusException(HttpStatus.NOT_FOUND, ex.message ?: "Не найдено")
    }
}
