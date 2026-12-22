import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, Circle, Clock3, RefreshCw, Sparkles, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, PlanItem, Topic, dateLabel } from '../api'
import { ErrorState, Loading, MasteryBar, PageTitle } from '../components/Ui'

const typeTitle: Record<string, string> = { THEORY: 'Теория', PRACTICE: 'Практика', MOCK: 'Пробный экзамен' }
export function PlanPage() {
  const [items, setItems] = useState<PlanItem[] | null>(null)
  const [topics, setTopics] = useState<Topic[]>([])
  const [error, setError] = useState('')
  const [refreshing, setRefreshing] = useState(false)
  useEffect(() => { Promise.all([api.plan(), api.topics()]).then(([p, t]) => { setItems(p); setTopics(t) }).catch(e => setError(e.message)) }, [])
  async function rebuild() { setRefreshing(true); try { const p = await api.rebuildPlan(); setItems(p); setTopics(await api.topics()) } catch (e) { setError(e instanceof Error ? e.message : 'Ошибка обновления') } finally { setRefreshing(false) } }
  const grouped = useMemo(() => (items ?? []).reduce<Record<string, PlanItem[]>>((acc, item) => { (acc[item.date] ??= []).push(item); return acc }, {}), [items])
  if (error && !items) return <ErrorState message={error} />
  if (!items) return <Loading />
  const sortedDays = Object.keys(grouped).sort()
  const done = items.filter(item => item.status === 'DONE').length
  return <div className="page-content">
    <PageTitle eyebrow="ВАШ МАРШРУТ" title="План обучения" description="Персональная последовательность занятий. Приоритеты меняются после каждого ответа." action={<button className="button button-secondary" onClick={rebuild} disabled={refreshing}><RefreshCw size={15} className={refreshing ? 'spin' : ''}/> Пересобрать план</button>} />
    <div className="plan-overview-grid"><div className="panel plan-progress-card"><div className="progress-card-head"><div><span className="eyebrow">ТЕКУЩИЙ МАРШРУТ</span><h2>Подготовка к экзамену</h2></div><div className="progress-ring" style={{ background: `conic-gradient(#6c5ce7 ${items.length ? (done / items.length) * 360 : 0}deg, #eceafd 0deg)` }}><div><b>{items.length ? Math.round(done / items.length * 100) : 0}%</b><span>готово</span></div></div></div><div className="plan-progress-bottom"><span>{done} из {items.length} задач завершено</span><span>{sortedDays.length} дней в расписании</span></div></div>
      <div className="panel plan-ai-card"><div className="ai-spark"><Sparkles size={18}/></div><div><strong>План адаптируется к тебе</strong><p>Сейчас больше внимания уделяем темам с меньшей вероятностью освоения.</p><button className="text-link inline-link" onClick={rebuild}>Обновить приоритеты <ArrowRight size={14}/></button></div></div></div>
    <div className="plan-columns"><div className="plan-timeline">{sortedDays.map((date, index) => <section className="plan-day" key={date}><div className="plan-day-date"><span className="day-index">{String(index + 1).padStart(2, '0')}</span><div><strong>{dateLabel(date, { weekday: 'long', day: 'numeric', month: 'long' })}</strong><span>{grouped[date].length} занятия</span></div></div><div className="day-items">{grouped[date].map(item => <div className={`plan-item ${item.status === 'DONE' ? 'completed' : ''}`} key={item.id}><div className={`plan-item-icon ${item.type === 'THEORY' ? 'is-theory' : 'is-practice'}`}>{item.type === 'THEORY' ? <BookOpen size={17}/> : <Zap size={17}/>}</div><div className="plan-item-main"><div className="plan-item-meta"><span className={`type-chip ${item.type === 'THEORY' ? 'chip-lilac' : 'chip-blue'}`}>{typeTitle[item.type] ?? item.type}</span><span>{item.topicTitle}</span></div><strong>{item.title}</strong><div className="plan-item-foot"><Clock3 size={13}/> {item.type === 'THEORY' ? '15 минут' : '10 минут'} <span>·</span> {item.status === 'DONE' ? 'Выполнено' : `Приоритет ${item.priority > 70 ? 'высокий' : 'обычный'}`}</div></div>{item.status === 'DONE' ? <CheckCircle2 size={19} className="completed-check"/> : item.taskId ? <Link className="icon-button subtle" to={`/tasks/${item.taskId}`} aria-label="Перейти к заданию"><ArrowRight size={17}/></Link> : <span className="pending-dot"><Circle size={16}/></span>}</div>)}</div></section>)}</div>
      <aside className="plan-sidebar"><div className="panel weak-topics"><div className="panel-heading"><div><h2>Приоритетные темы</h2><p>По текущей оценке BKT</p></div></div>{[...topics].sort((a,b) => a.mastery-b.mastery).slice(0,4).map(topic => <div className="weak-topic-row" key={topic.id}><div className="weak-topic-info"><strong>{topic.title}</strong><b>{Math.round(topic.mastery*100)}%</b></div><MasteryBar value={topic.mastery} compact/></div>)}<Link to="/theory" className="text-link">Перейти к теории <ArrowRight size={14}/></Link></div><div className="plan-tip"><div className="tip-icon"><Sparkles size={16}/></div><strong>Небольшой совет</strong><p>Лучше заниматься регулярно небольшими блоками. После каждого задания план учитывает новый результат.</p></div></aside>
    </div>
    {error && <div className="inline-error">{error}</div>}
  </div>
}
