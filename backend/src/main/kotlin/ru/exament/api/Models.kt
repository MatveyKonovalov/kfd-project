package ru.exament.api

import java.time.LocalDate

 data class GoalRequest(val examType: String, val subject: String, val targetScore: Int, val examDate: LocalDate)
data class DiagnosticAnswer(val topicId: String, val correct: Int, val total: Int)
data class DiagnosticRequest(val answers: List<DiagnosticAnswer>)
data class SubmitAnswerRequest(val answer: String)
data class AssistantRequest(val taskId: String, val question: String? = null)

data class StudentDto(val id: String, val name: String, val examType: String, val subject: String, val targetScore: Int, val examDate: LocalDate)
data class TopicDto(val id: String, val title: String, val category: String, val description: String, val mastery: Double, val attempts: Int, val correctCount: Int, val theory: String)
data class TaskDto(val id: String, val topicId: String, val topicTitle: String, val title: String, val prompt: String, val difficulty: String, val estimatedMinutes: Int)
data class PlanItemDto(val id: String, val topicId: String, val topicTitle: String, val taskId: String?, val type: String, val title: String, val date: LocalDate, val status: String, val priority: Int)
data class SubmitResult(val correct: Boolean, val expectedAnswer: String, val explanation: String, val mastery: Double, val planUpdated: Boolean)
data class DashboardDto(
    val student: StudentDto,
    val completedTasks: Int,
    val totalTasks: Int,
    val averageMastery: Int,
    val daysUntilExam: Long,
    val events: List<PlanItemDto>,
    val todayTasks: List<PlanItemDto>,
    val topics: List<TopicDto>
)
data class StatsDto(
    val attempts: Int,
    val correct: Int,
    val accuracy: Int,
    val averageMastery: Int,
    val topics: List<TopicDto>,
    val scoreHistory: List<ScorePoint>,
    val recentAttempts: List<RecentAttempt>
)
data class ScorePoint(val label: String, val score: Int)
data class RecentAttempt(val title: String, val topicTitle: String, val correct: Boolean, val date: String)
data class ExplanationDto(val answer: String, val explanation: String, val followUp: String)
