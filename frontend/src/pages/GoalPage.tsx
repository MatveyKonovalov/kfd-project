import { FormEvent, useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, CheckCircle2, Target } from 'lucide-react'
import { api, Student } from '../api'
import { ErrorState, Loading, PageTitle } from '../components/Ui'

export function GoalPage() {
  const [student, setStudent] = useState<Student | null>(null)
  const [examType, setExamType] = useState('ОГЭ')
  const [subject, setSubject] = useState('Математика')
  const [targetScore, setTargetScore] = useState(85)
  const [examDate, setExamDate] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const minExamDate = new Date()
  minExamDate.setDate(minExamDate.getDate() + 1)
  const minExamDateValue = `${minExamDate.getFullYear()}-${String(minExamDate.getMonth() + 1).padStart(2, '0')}-${String(minExamDate.getDate()).padStart(2, '0')}`
  useEffect(() => { api.goal().then(data => { setStudent(data); setExamType(data.examType); setSubject(data.subject); setTargetScore(data.targetScore); setExamDate(data.examDate) }).catch(e => setError(e.message)) }, [])
  async function submit(e: FormEvent) {
    e.preventDefault(); setLoading(true); setError(''); setSaved(false)
    try { const updated = await api.updateGoal({ examType, subject, targetScore, examDate }); setStudent(updated); setSaved(true) }
    catch (e) { setError(e instanceof Error ? e.message : 'Не удалось сохранить цель') }
    finally { setLoading(false) }
  }
  if (error && !student) return <ErrorState message={error} />
  if (!student) return <Loading />
  return <div className="page-content narrow-page">
    <PageTitle eyebrow="ПЕРСОНАЛЬНЫЙ МАРШРУТ" title="Расскажи о своей цели" description="Укажи, к какому результату стремишься. План будет учитывать срок и твой текущий уровень." />
    <div className="goal-layout">
      <form className="panel goal-form" onSubmit={submit}>
        <div className="form-step"><span className="step-number">01</span><div><h2>Какой экзамен сдаёшь?</h2><p>Выбери формат экзамена и предмет.</p></div></div>
        <div className="segmented"><button type="button" className={examType === 'ОГЭ' ? 'selected' : ''} onClick={() => setExamType('ОГЭ')}>ОГЭ</button><button type="button" className={examType === 'ЕГЭ' ? 'selected' : ''} onClick={() => setExamType('ЕГЭ')}>ЕГЭ</button></div>
        <label className="field-label" htmlFor="subject">Предмет</label><select id="subject" className="field-input" value={subject} onChange={e => setSubject(e.target.value)}><option>Математика</option><option>Русский язык</option><option>Информатика</option><option>Физика</option></select>
        <div className="form-divider" />
        <div className="form-step"><span className="step-number">02</span><div><h2>На какой балл рассчитываешь?</h2><p>Поставь цель, к которой будем двигаться.</p></div></div>
        <div className="score-input-row"><div className="score-value">{targetScore}<span>баллов</span></div><span className="score-hint">Цель может меняться по ходу подготовки</span></div>
        <input className="score-slider" type="range" min="1" max="100" value={targetScore} onChange={e => setTargetScore(Number(e.target.value))} aria-label="Желаемый балл" />
        <div className="range-labels"><span>1 балл</span><span>100 баллов</span></div>
        <div className="form-divider" />
        <div className="form-step"><span className="step-number">03</span><div><h2>Когда экзамен?</h2><p>Распределим нагрузку до выбранной даты.</p></div></div>
        <label className="field-label" htmlFor="exam-date">Дата экзамена</label><div className="date-field"><CalendarDays size={17} /><input id="exam-date" type="date" value={examDate} min={minExamDateValue} onChange={e => setExamDate(e.target.value)} required /></div>
        {error && <div className="inline-error">{error}</div>}
        {saved && <div className="success-message"><CheckCircle2 size={17} /> Цель сохранена, учебный план обновлён.</div>}
        <button className="button button-primary button-wide" type="submit" disabled={loading}>{loading ? 'Сохраняем…' : 'Сохранить цель'} <ArrowRight size={16} /></button>
      </form>
      <aside className="goal-aside">
        <div className="goal-preview-card"><div className="preview-decoration"><Target size={22} /></div><span className="eyebrow">ТВОЙ ОРИЕНТИР</span><div className="preview-score">{targetScore}<small>/100</small></div><strong>{examType} · {subject}</strong><p>От цели до результата — по шагам, с понятным планом на каждый день.</p><div className="preview-divider"/><div className="preview-date"><CalendarDays size={16}/><span>Экзамен: {examDate ? new Date(`${examDate}T12:00:00`).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }) : 'не выбрана'}</span></div></div>
        <div className="goal-aside-note"><div className="note-check"><CheckCircle2 size={17}/></div><div><strong>План не высечен в камне</strong><p>После каждого ответа система пересчитает освоение тем и при необходимости изменит приоритеты.</p></div></div>
      </aside>
    </div>
  </div>
}
