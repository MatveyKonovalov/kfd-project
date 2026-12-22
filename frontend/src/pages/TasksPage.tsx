import { FormEvent, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, CheckCircle2, CircleHelp, Clock3, Lightbulb, MessageCircle, Send, Sparkles, Target, XCircle } from 'lucide-react'
import { api, SubmitResult, Task } from '../api'
import { AIHint, EmptyState, ErrorState, Loading, PageTitle } from '../components/Ui'

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[] | null>(null)
  const [filter, setFilter] = useState('Все темы')
  const [error, setError] = useState('')
  useEffect(() => { api.tasks().then(setTasks).catch(e => setError(e.message)) }, [])
  if (error) return <ErrorState message={error}/>
  if (!tasks) return <Loading/>
  const categories = ['Все темы', ...Array.from(new Set(tasks.map(t => t.topicTitle)))]
  const visible = filter === 'Все темы' ? tasks : tasks.filter(t => t.topicTitle === filter)
  return <div className="page-content">
    <PageTitle eyebrow="ТРЕНАЖЁР" title="Задания" description="Практикуйся на заданиях из базы и сразу проверяй, что получилось." action={<span className="soft-badge"><Target size={14}/> {tasks.length} заданий в демо-базе</span>} />
    <div className="filter-row">{categories.map(category => <button key={category} className={`filter-chip ${filter === category ? 'active' : ''}`} onClick={() => setFilter(category)}>{category}</button>)}</div>
    <div className="task-card-grid">{visible.map((task, index) => <article className="task-list-card" key={task.id}><div className="task-card-head"><span className="task-number">ЗАДАНИЕ {String(index+1).padStart(2,'0')}</span><span className="type-chip chip-lilac">{task.difficulty}</span></div><div className="task-card-topic">{task.topicTitle}</div><h3>{task.title}</h3><p>{task.prompt}</p><div className="task-card-foot"><span><Clock3 size={14}/> {task.estimatedMinutes} мин</span><span>Математика · ОГЭ</span></div><a href={`/tasks/${task.id}`} className="button button-secondary button-wide">Открыть задание <ArrowRight size={15}/></a></article>)}</div>
  </div>
}

export function TaskWorkspace() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [task, setTask] = useState<Task | null>(null)
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<SubmitResult | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [question, setQuestion] = useState('')
  const [assistant, setAssistant] = useState<{ answer: string; explanation: string; followUp: string } | null>(null)
  const [asking, setAsking] = useState(false)
  useEffect(() => { api.task(id).then(setTask).catch(e => setError(e.message)) }, [id])
  async function submit(e: FormEvent) { e.preventDefault(); if (!answer.trim()) return; setSubmitting(true); setError(''); try { setResult(await api.submit(id, answer)); setAssistant(null) } catch (e) { setError(e instanceof Error ? e.message : 'Не удалось отправить ответ') } finally { setSubmitting(false) } }
  async function askAssistant(e: FormEvent) { e.preventDefault(); setAsking(true); try { setAssistant(await api.explain(id, question || 'Объясни решение этого задания.')) } catch (e) { setError(e instanceof Error ? e.message : 'Не удалось получить объяснение') } finally { setAsking(false) } }
  if (error && !task) return <ErrorState message={error}/>
  if (!task) return <Loading/>
  return <div className="page-content task-workspace-page">
    <button className="back-link" onClick={() => navigate('/tasks')}><ArrowLeft size={16}/> Ко всем заданиям</button>
    <div className="workspace-heading"><div><div className="eyebrow">{task.topicTitle.toUpperCase()} · {task.difficulty.toUpperCase()}</div><h1>{task.title}</h1><p>Реши задание самостоятельно, затем отправь ответ на проверку.</p></div><div className="workspace-time"><Clock3 size={15}/> {task.estimatedMinutes} минут</div></div>
    <div className="workspace-grid"><section className="panel exercise-panel"><div className="exercise-meta"><span className="exercise-label"><Target size={15}/> Практика</span><span>Математика · ОГЭ</span></div><h2>Условие задания</h2><p className="exercise-prompt">{task.prompt}</p>{task.id === 'geo-angle' && <div className="geometry-visual"><svg viewBox="0 0 480 230" role="img" aria-label="Схема треугольника"><path d="M240 25 L95 195 L385 195 Z" fill="#f0edff" stroke="#7061dc" strokeWidth="3"/><path d="M240 25 L240 195" stroke="#c1b9f6" strokeDasharray="5 5" strokeWidth="2"/><path d="M230 181 L240 181 L240 191" stroke="#7061dc" strokeWidth="2" fill="none"/><text x="240" y="15" fill="#6b5bd5" fontSize="14" textAnchor="middle">A</text><text x="82" y="211" fill="#6b5bd5" fontSize="14">B</text><text x="393" y="211" fill="#6b5bd5" fontSize="14">C</text><text x="155" y="177" fill="#6b5bd5" fontSize="13">40°</text></svg><span>Схематичный рисунок, не в масштабе</span></div>}
      <form className="answer-form" onSubmit={submit}><label htmlFor="answer">Твой ответ</label><div className="answer-row"><input id="answer" value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Введи ответ…" autoComplete="off"/><button className="button button-primary" type="submit" disabled={submitting || !answer.trim()}>{submitting ? 'Проверяем…' : 'Ответить'} <Send size={15}/></button></div><span className="answer-note">Можно использовать запятую или точку в десятичной дроби.</span></form>
      {result && <div className={`answer-result ${result.correct ? 'result-correct' : 'result-wrong'}`}>{result.correct ? <CheckCircle2 size={21}/> : <XCircle size={21}/>}<div><strong>{result.correct ? 'Верно! Отличная работа.' : `Пока неверно. Правильный ответ: ${result.expectedAnswer}`}</strong><p>{result.explanation}</p><span>Освоение темы после ответа: {Math.round(result.mastery*100)}% · Учебный план обновлён</span></div></div>}
      {error && <div className="inline-error">{error}</div>}
      <div className="exercise-help"><div className="help-heading"><div className="help-icon"><Lightbulb size={17}/></div><div><strong>Нужна подсказка?</strong><span>Можно попросить объяснить тему после попытки.</span></div></div><form className="assistant-form" onSubmit={askAssistant}><input value={question} onChange={e => setQuestion(e.target.value)} placeholder="Например: почему делим на два?"/><button className="button button-secondary" type="submit" disabled={asking}>{asking ? 'Готовим…' : 'Объяснить'} <Sparkles size={15}/></button></form>{assistant && <div className="assistant-answer"><strong>{assistant.answer}</strong><p>{assistant.explanation}</p><span>{assistant.followUp}</span></div>}</div>
    </section><aside className="workspace-aside"><div className="panel task-side-card"><div className="side-card-icon"><CircleHelp size={19}/></div><h3>Как выполнять задание</h3><ol><li>Внимательно прочитай условие.</li><li>Запиши решение на черновике.</li><li>Введи числовой ответ и отправь его.</li></ol></div><div className="panel adaptive-card"><div className="adaptive-icon"><MessageCircle size={18}/></div><strong>План учится вместе с тобой</strong><p>Ответ повлияет на оценку освоения темы. Приоритет этой темы в плане может измениться.</p></div></aside></div>
  </div>
}
