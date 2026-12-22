package ru.exament.service

import org.springframework.jdbc.core.JdbcTemplate
import org.springframework.jdbc.core.query
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional
import ru.exament.api.*
import java.time.LocalDate
import java.time.LocalDateTime
import java.util.UUID
import kotlin.math.roundToInt

@Service
class LearningService(private val jdbc: JdbcTemplate) {

    @Transactional
    fun seedIfEmpty() {
        val count = jdbc.queryForObject("SELECT COUNT(*) FROM student", Int::class.java) ?: 0
        if (count > 0) return
        jdbc.update(
            "INSERT INTO student(id,name,exam_type,subject,target_score,exam_date) VALUES (?,?,?,?,?,?)",
            "demo-student", "Матвей", "ОГЭ", "Математика", 85, LocalDate.now().plusMonths(5)
        )
        val topics = listOf(
            TopicSeed("geometry", "Геометрия", "Геометрия", "Треугольники, углы, площади и окружности.", """
                <h3>Равнобедренный треугольник</h3>
                <p>Равнобедренным называется треугольник, у которого две стороны равны. Углы при основании такого треугольника равны.</p>
                <div class="theory-note"><b>Главное свойство</b><br/>Если угол при вершине равен α, то каждый угол при основании равен (180° − α) / 2.</div>
                <h3>Площадь треугольника</h3><p>Площадь равна половине произведения основания на высоту: S = (a · h) / 2.</p>
            """.trimIndent(), 0.34),
            TopicSeed("equations", "Уравнения", "Алгебра", "Линейные и квадратные уравнения.", """
                <h3>Линейное уравнение</h3><p>Линейное уравнение имеет вид ax + b = 0, где a ≠ 0. Чтобы найти x, перенесите свободный член и разделите обе части на коэффициент при x.</p>
                <div class="theory-note"><b>Пример</b><br/>3x − 7 = 11 → 3x = 18 → x = 6.</div>
                <p>При переносе слагаемого через знак равенства его знак меняется.</p>
            """.trimIndent(), 0.72),
            TopicSeed("fractions", "Дроби и проценты", "Алгебра", "Действия с обыкновенными и десятичными дробями.", """
                <h3>Сложение дробей</h3><p>Чтобы сложить дроби с разными знаменателями, приведите их к общему знаменателю, сложите числители и сохраните знаменатель.</p>
                <div class="theory-note"><b>Пример</b><br/>3/4 + 1/8 = 6/8 + 1/8 = 7/8 = 0,875.</div>
                <h3>Проценты</h3><p>Один процент — это одна сотая часть числа. Чтобы найти p% от числа a, умножьте a на p/100.</p>
            """.trimIndent(), 0.61),
            TopicSeed("probability", "Теория вероятностей", "Алгебра", "Вероятность событий и простейшие задачи.", """
                <h3>Классическая вероятность</h3><p>Если все исходы равновозможны, вероятность события равна отношению числа благоприятных исходов к общему числу исходов.</p>
                <div class="theory-note"><b>Формула</b><br/>P(A) = m / n, где m — благоприятные исходы, n — все исходы.</div>
                <p>Вероятность лежит в диапазоне от 0 до 1.</p>
            """.trimIndent(), 0.41),
            TopicSeed("functions", "Функции и графики", "Алгебра", "Линейная функция и чтение графиков.", """
                <h3>Линейная функция</h3><p>Линейная функция задаётся формулой y = kx + b. Коэффициент k определяет наклон прямой, а b — точку пересечения с осью Oy.</p>
                <div class="theory-note"><b>Пример</b><br/>Для y = 2x + 3 при x = 4 получаем y = 2 · 4 + 3 = 11.</div>
            """.trimIndent(), 0.82)
        )
        topics.forEach { t -> jdbc.update(
            "INSERT INTO topics(id,title,category,description,theory,mastery) VALUES (?,?,?,?,?,?)",
            t.id, t.title, t.category, t.description, t.theory, t.mastery
        ) }
        val tasks = listOf(
            TaskSeed("geo-angle", "geometry", "Углы равнобедренного треугольника", "В равнобедренном треугольнике угол при вершине равен 40°. Найдите угол при основании. Введите число градусов.", "70", "Сумма углов треугольника равна 180°. Углы при основании равны, поэтому каждый равен (180° − 40°) / 2 = 70°.", "Базовый", 8),
            TaskSeed("geo-area", "geometry", "Площадь прямоугольного треугольника", "Катеты прямоугольного треугольника равны 6 и 8. Найдите площадь.", "24", "Площадь прямоугольного треугольника равна половине произведения катетов: 6 · 8 / 2 = 24.", "Базовый", 10),
            TaskSeed("eq-linear", "equations", "Линейное уравнение", "Решите уравнение 3x − 7 = 11. Введите значение x.", "6", "Перенесём −7 вправо: 3x = 18. Делим на 3 и получаем x = 6.", "Базовый", 7),
            TaskSeed("eq-brackets", "equations", "Уравнение со скобками", "Решите уравнение 2(x + 3) = 18. Введите значение x.", "6", "Делим обе части на 2: x + 3 = 9, следовательно x = 6.", "Средний", 8),
            TaskSeed("frac-sum", "fractions", "Сложение дробей", "Вычислите 3/4 + 1/8. Ответ введите десятичной дробью.", "0.875", "Приведём к знаменателю 8: 3/4 = 6/8. Тогда 6/8 + 1/8 = 7/8 = 0,875.", "Базовый", 8),
            TaskSeed("frac-percent", "fractions", "Проценты от числа", "Найдите 15% от 200.", "30", "15% = 0,15. Умножаем 200 · 0,15 = 30.", "Базовый", 6),
            TaskSeed("prob-red", "probability", "Классическая вероятность", "В коробке 3 красных и 2 синих шара. Найдите вероятность достать красный шар. Ответ — десятичная дробь.", "0.6", "Всего 5 шаров, из них 3 красных. Вероятность равна 3/5 = 0,6.", "Базовый", 8),
            TaskSeed("func-value", "functions", "Значение функции", "Для функции y = 2x + 3 найдите y при x = 4.", "11", "Подставляем x = 4: y = 2 · 4 + 3 = 11.", "Базовый", 6)
        )
        tasks.forEach { t -> jdbc.update(
            "INSERT INTO tasks(id,topic_id,title,prompt,answer,explanation,difficulty,estimated_minutes) VALUES (?,?,?,?,?,?,?,?)",
            t.id, t.topicId, t.title, t.prompt, t.answer, t.explanation, t.difficulty, t.minutes
        ) }
        rebuildPlan()
    }

    fun getGoal(): StudentDto = student()

    @Transactional
    fun updateGoal(request: GoalRequest): StudentDto {
        require(request.examType in setOf("ОГЭ", "ЕГЭ")) { "Тип экзамена должен быть ОГЭ или ЕГЭ" }
        require(request.subject.isNotBlank()) { "Предмет не должен быть пустым" }
        require(request.targetScore in 1..100) { "Целевой балл должен быть от 1 до 100" }
        require(request.examDate.isAfter(LocalDate.now())) { "Дата экзамена должна быть позже сегодняшнего дня" }
        jdbc.update("UPDATE student SET exam_type=?, subject=?, target_score=?, exam_date=? WHERE id='demo-student'",
            request.examType, request.subject, request.targetScore, request.examDate)
        rebuildPlan()
        return student()
    }

    fun topics(): List<TopicDto> = jdbc.query(
        "SELECT * FROM topics ORDER BY mastery ASC"
    ) { rs, _ -> topicFrom(rs) }

    fun topic(id: String): TopicDto? = jdbc.query("SELECT * FROM topics WHERE id=?", { rs, _ -> topicFrom(rs) }, id).firstOrNull()

    fun tasks(topicId: String? = null): List<TaskDto> {
        val sql = """SELECT t.*, p.title AS topic_title FROM tasks t JOIN topics p ON p.id=t.topic_id ${if (topicId != null) "WHERE t.topic_id=?" else ""} ORDER BY p.mastery ASC, t.title"""
        return if (topicId == null) jdbc.query(sql) { rs, _ -> taskFrom(rs) }
        else jdbc.query(sql, { rs, _ -> taskFrom(rs) }, topicId)
    }

    fun task(id: String): TaskDto? = jdbc.query(
        "SELECT t.*, p.title AS topic_title FROM tasks t JOIN topics p ON p.id=t.topic_id WHERE t.id=?",
        { rs, _ -> taskFrom(rs) }, id
    ).firstOrNull()

    fun plan(): List<PlanItemDto> = jdbc.query(
        "SELECT p.*, t.title AS topic_title FROM plan_items p JOIN topics t ON t.id=p.topic_id ORDER BY p.scheduled_date, p.priority DESC"
    ) { rs, _ -> PlanItemDto(rs.getString("id"), rs.getString("topic_id"), rs.getString("topic_title"), rs.getString("task_id"), rs.getString("item_type"), rs.getString("title"), rs.getDate("scheduled_date").toLocalDate(), rs.getString("status"), rs.getInt("priority")) }

    fun dashboard(): DashboardDto {
        val s = student()
        val allPlan = plan()
        val topics = topics()
        val completed = jdbc.queryForObject("SELECT COUNT(*) FROM plan_items WHERE status='DONE'", Int::class.java) ?: 0
        val total = jdbc.queryForObject("SELECT COUNT(*) FROM plan_items", Int::class.java) ?: 0
        val avg = if (topics.isEmpty()) 0 else (topics.map { it.mastery }.average() * 100).roundToInt()
        val today = LocalDate.now()
        return DashboardDto(s, completed, total, avg, java.time.temporal.ChronoUnit.DAYS.between(today, s.examDate), allPlan, allPlan.filter { it.date == today }, topics)
    }

    @Transactional
    fun submit(taskId: String, request: SubmitAnswerRequest): SubmitResult {
        require(request.answer.isNotBlank()) { "Ответ не должен быть пустым" }
        val task = jdbc.query("SELECT * FROM tasks WHERE id=?", { rs, _ -> TaskRow(rs.getString("id"), rs.getString("topic_id"), rs.getString("answer"), rs.getString("explanation")) }, taskId).firstOrNull()
            ?: throw NoSuchElementException("Задание не найдено")
        val isCorrect = normalize(request.answer) == normalize(task.answer)
        updateBkt(task.topicId, isCorrect)
        jdbc.update("INSERT INTO attempts(id,task_id,topic_id,answer,is_correct,created_at) VALUES (?,?,?,?,?,?)",
            UUID.randomUUID().toString(), taskId, task.topicId, request.answer.take(120), isCorrect, java.sql.Timestamp.valueOf(LocalDateTime.now()))
        jdbc.update("UPDATE plan_items SET status='DONE' WHERE task_id=?", taskId)
        val newMastery = jdbc.queryForObject("SELECT mastery FROM topics WHERE id=?", Double::class.java, task.topicId) ?: 0.0
        rebuildPlan()
        return SubmitResult(isCorrect, task.answer, task.explanation, newMastery, true)
    }

    @Transactional
    fun diagnostic(request: DiagnosticRequest): List<TopicDto> {
        require(request.answers.isNotEmpty()) { "Диагностика не содержит ответов" }
        request.answers.forEach { answer ->
            require(answer.total > 0 && answer.correct in 0..answer.total) { "Некорректный результат диагностики" }
            repeat(answer.correct) { updateBkt(answer.topicId, true) }
            repeat(answer.total - answer.correct) { updateBkt(answer.topicId, false) }
        }
        rebuildPlan()
        return topics()
    }

    @Transactional
    fun rebuildPlan(): List<PlanItemDto> {
        // Сохраняем закрытые задачи, остальные пересобираем по слабым темам.
        jdbc.update("DELETE FROM plan_items WHERE status <> 'DONE'")
        val weakest = jdbc.query("SELECT id,title,mastery FROM topics ORDER BY mastery ASC") { rs, _ -> Triple(rs.getString("id"), rs.getString("title"), rs.getDouble("mastery")) }
        val today = LocalDate.now()
        var offset = 0
        weakest.forEachIndexed { index, (topicId, topicTitle, mastery) ->
            val theoryDate = today.plusDays((offset++).toLong())
            jdbc.update("INSERT INTO plan_items(id,topic_id,task_id,item_type,title,scheduled_date,status,priority) VALUES (?,?,?,?,?,?,?,?)",
                UUID.randomUUID().toString(), topicId, null, "THEORY", "Повторить тему «$topicTitle»", theoryDate, "PLANNED", 100 - (mastery * 100).roundToInt())
            val taskId = jdbc.query("SELECT id FROM tasks WHERE topic_id=? AND id NOT IN (SELECT task_id FROM attempts) ORDER BY id LIMIT 1", { rs, _ -> rs.getString("id") }, topicId).firstOrNull()
            if (taskId != null) {
                val taskTitle = jdbc.queryForObject("SELECT title FROM tasks WHERE id=?", String::class.java, taskId) ?: "Практика: $topicTitle"
                val practiceDate = today.plusDays((offset++).toLong())
                jdbc.update("INSERT INTO plan_items(id,topic_id,task_id,item_type,title,scheduled_date,status,priority) VALUES (?,?,?,?,?,?,?,?)",
                    UUID.randomUUID().toString(), topicId, taskId, "PRACTICE", taskTitle, practiceDate, "PLANNED", 100 - (mastery * 100).roundToInt())
            }
        }
        return plan()
    }

    fun stats(): StatsDto {
        val topics = topics()
        val attempts = jdbc.queryForObject("SELECT COUNT(*) FROM attempts", Int::class.java) ?: 0
        val correct = jdbc.queryForObject("SELECT COUNT(*) FROM attempts WHERE is_correct=TRUE", Int::class.java) ?: 0
        val average = if (topics.isEmpty()) 0 else (topics.map { it.mastery }.average() * 100).roundToInt()
        val accuracy = if (attempts == 0) 0 else (correct * 100.0 / attempts).roundToInt()
        val recent = jdbc.query("""SELECT t.title, p.title AS topic_title, a.is_correct, a.created_at FROM attempts a JOIN tasks t ON t.id=a.task_id JOIN topics p ON p.id=a.topic_id ORDER BY a.created_at DESC LIMIT 8""") { rs, _ ->
            RecentAttempt(rs.getString("title"), rs.getString("topic_title"), rs.getBoolean("is_correct"), rs.getTimestamp("created_at").toLocalDateTime().toLocalDate().toString())
        }
        val history = listOf(ScorePoint("Старт", 42), ScorePoint("Нед. 1", 49), ScorePoint("Нед. 2", 54), ScorePoint("Нед. 3", 61), ScorePoint("Сейчас", (50 + correct * 4).coerceAtMost(96)))
        return StatsDto(attempts, correct, accuracy, average, topics, history, recent)
    }

    fun explanation(taskId: String, question: String?): ExplanationDto {
        val task = jdbc.query("SELECT t.title,t.explanation,p.title AS topic_title FROM tasks t JOIN topics p ON p.id=t.topic_id WHERE t.id=?",
            { rs, _ -> Triple(rs.getString("title"), rs.getString("explanation"), rs.getString("topic_title")) }, taskId).firstOrNull()
            ?: throw NoSuchElementException("Задание не найдено")
        return ExplanationDto(task.first, task.second, "Попробуй решить похожее задание по теме «${task.third}». Разбор основан на учебном материале платформы.")
    }

    private fun updateBkt(topicId: String, correct: Boolean) {
        val row = jdbc.query("SELECT mastery,attempts,correct_count FROM topics WHERE id=?", { rs, _ -> Triple(rs.getDouble(1), rs.getInt(2), rs.getInt(3)) }, topicId).firstOrNull()
            ?: throw NoSuchElementException("Тема не найдена: $topicId")
        val prior = row.first.coerceIn(0.01, 0.99)
        val guess = 0.20
        val slip = 0.10
        val transition = 0.12
        val posterior = if (correct) {
            prior * (1 - slip) / (prior * (1 - slip) + (1 - prior) * guess)
        } else {
            prior * slip / (prior * slip + (1 - prior) * (1 - guess))
        }
        val updated = (posterior + (1 - posterior) * transition).coerceIn(0.01, 0.99)
        jdbc.update("UPDATE topics SET mastery=?, attempts=?, correct_count=? WHERE id=?",
            updated, row.second + 1, row.third + if (correct) 1 else 0, topicId)
    }

    private fun student(): StudentDto = jdbc.query(
        "SELECT * FROM student WHERE id='demo-student'", { rs, _ ->
            StudentDto(rs.getString("id"), rs.getString("name"), rs.getString("exam_type"), rs.getString("subject"), rs.getInt("target_score"), rs.getDate("exam_date").toLocalDate())
        }
    ).firstOrNull() ?: throw IllegalStateException("Демо-профиль не найден")

    private fun topicFrom(rs: java.sql.ResultSet) = TopicDto(rs.getString("id"), rs.getString("title"), rs.getString("category"), rs.getString("description"), rs.getDouble("mastery"), rs.getInt("attempts"), rs.getInt("correct_count"), rs.getString("theory"))
    private fun taskFrom(rs: java.sql.ResultSet) = TaskDto(rs.getString("id"), rs.getString("topic_id"), rs.getString("topic_title"), rs.getString("title"), rs.getString("prompt"), rs.getString("difficulty"), rs.getInt("estimated_minutes"))
    private fun normalize(value: String) = value.trim()
        .replace(',', '.')
        .filterNot { it.isWhitespace() }
        .lowercase()

    private data class TopicSeed(val id: String, val title: String, val category: String, val description: String, val theory: String, val mastery: Double)
    private data class TaskSeed(val id: String, val topicId: String, val title: String, val prompt: String, val answer: String, val explanation: String, val difficulty: String, val minutes: Int)
    private data class TaskRow(val id: String, val topicId: String, val answer: String, val explanation: String)
}
