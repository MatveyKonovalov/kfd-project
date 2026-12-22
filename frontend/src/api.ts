export type Student = { id: string; name: string; examType: string; subject: string; targetScore: number; examDate: string }
export type Topic = { id: string; title: string; category: string; description: string; mastery: number; attempts: number; correctCount: number; theory: string }
export type Task = { id: string; topicId: string; topicTitle: string; title: string; prompt: string; difficulty: string; estimatedMinutes: number }
export type PlanItem = { id: string; topicId: string; topicTitle: string; taskId: string | null; type: string; title: string; date: string; status: string; priority: number }
export type Dashboard = { student: Student; completedTasks: number; totalTasks: number; averageMastery: number; daysUntilExam: number; events: PlanItem[]; todayTasks: PlanItem[]; topics: Topic[] }
export type SubmitResult = { correct: boolean; expectedAnswer: string; explanation: string; mastery: number; planUpdated: boolean }
export type Stats = { attempts: number; correct: number; accuracy: number; averageMastery: number; topics: Topic[]; scoreHistory: { label: string; score: number }[]; recentAttempts: { title: string; topicTitle: string; correct: boolean; date: string }[] }

const API_BASE = import.meta.env.VITE_API_BASE ?? '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) },
  })
  if (!response.ok) {
    let message = `Ошибка запроса (${response.status})`
    try { const payload = await response.json(); message = payload.message ?? payload.error ?? message } catch { /* empty */ }
    throw new Error(message)
  }
  return response.json() as Promise<T>
}

export const api = {
  dashboard: () => request<Dashboard>('/dashboard'),
  goal: () => request<Student>('/goal'),
  updateGoal: (body: { examType: string; subject: string; targetScore: number; examDate: string }) => request<Student>('/goal', { method: 'PUT', body: JSON.stringify(body) }),
  topics: () => request<Topic[]>('/topics'),
  topic: (id: string) => request<Topic>(`/topics/${id}`),
  tasks: (topicId?: string) => request<Task[]>(`/tasks${topicId ? `?topicId=${topicId}` : ''}`),
  task: (id: string) => request<Task>(`/tasks/${id}`),
  submit: (id: string, answer: string) => request<SubmitResult>(`/tasks/${id}/submit`, { method: 'POST', body: JSON.stringify({ answer }) }),
  plan: () => request<PlanItem[]>('/plan'),
  rebuildPlan: () => request<PlanItem[]>('/plan/rebuild', { method: 'POST' }),
  diagnostic: (answers: { topicId: string; correct: number; total: number }[]) => request<Topic[]>('/diagnostic', { method: 'POST', body: JSON.stringify({ answers }) }),
  stats: () => request<Stats>('/stats'),
  explain: (taskId: string, question: string) => request<{ answer: string; explanation: string; followUp: string }>('/assistant/explain', { method: 'POST', body: JSON.stringify({ taskId, question }) }),
}

export function dateLabel(value: string, options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) {
  return new Intl.DateTimeFormat('ru-RU', options).format(new Date(`${value}T12:00:00`))
}
