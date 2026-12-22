import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, BookOpen, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock3, Flame, GraduationCap, Sparkles, Target, Zap } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, Dashboard, dateLabel, PlanItem } from '../api'
import { ErrorState, Loading, MasteryBar, PageTitle } from '../components/Ui'

const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь']
const weekdays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']
const typeLabel: Record<string, string> = { THEORY: 'Теория', PRACTICE: 'Задание', MOCK: 'Пробник' }

function eventTone(item: PlanItem) { return item.type === 'THEORY' ? 'event-lilac' : item.type === 'MOCK' ? 'event-peach' : 'event-blue' }

export function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null)
  const [error, setError] = useState('')
  const [month, setMonth] = useState(() => new Date())
  useEffect(() => { api.dashboard().then(setData).catch(e => setError(e.message)) }, [])
  const cells = useMemo(() => {
    const first = new Date(month.getFullYear(), month.getMonth(), 1)
    const offset = (first.getDay() + 6) % 7
    const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    return [...Array(offset).fill(null), ...Array.from({ length }, (_, i) => i + 1)]
  }, [month])
  if (error) return <ErrorState message={error} />
  if (!data) return <Loading />
  const today = new Date().toISOString().slice(0, 10)
  const eventsByDate = data.events.reduce<Record<string, PlanItem[]>>((acc, item) => { (acc[item.date] ??= []).push(item); return acc }, {})
  const weakest = [...data.topics].sort((a, b) => a.mastery - b.mastery).slice(0, 3)
  const firstPractice = data.events.find(item => item.taskId && item.status !== 'DONE')
  return <div className="page-content">
    <PageTitle eyebrow="ВАШ УЧЕБНЫЙ ПРОГРЕСС" title={`Привет, ${data.student.name}!`} description="Продолжаем двигаться к цели. Вот что запланировано на ближайшее время." action={<div className="header-actions"><Link className="button button-secondary" to="/diagnostic"><GraduationCap size={15}/> Диагностика</Link><Link className="button button-primary" to="/goal"><Target size={16} /> Моя цель</Link></div>} />
    <div className="metric-grid">
      <div className="metric-card"><div className="metric-top"><span>Освоение тем</span><div className="metric-icon purple"><GraduationCap size={17} /></div></div><div className="metric-value">{data.averageMastery}<small>%</small></div><MasteryBar value={data.averageMastery / 100} /><div className="metric-foot">Средний уровень по математике</div></div>
      <div className="metric-card"><div className="metric-top"><span>До экзамена</span><div className="metric-icon blue"><CalendarDays size={17} /></div></div><div className="metric-value">{data.daysUntilExam}<small>дней</small></div><div className="metric-foot">{dateLabel(data.student.examDate, { day: 'numeric', month: 'long', year: 'numeric' })}</div></div>
      <div className="metric-card"><div className="metric-top"><span>Задач в плане</span><div className="metric-icon green"><CheckCircle2 size={17} /></div></div><div className="metric-value">{data.completedTasks}<small>/{data.totalTasks}</small></div><div className="metric-foot">Выполнено по текущему маршруту</div></div>
      <div className="metric-card"><div className="metric-top"><span>Целевой результат</span><div className="metric-icon orange"><Flame size={17} /></div></div><div className="metric-value">{data.student.targetScore}<small>баллов</small></div><div className="metric-foot">{data.student.examType} · {data.student.subject}</div></div>
    </div>

    <div className="dashboard-grid">
      <section className="panel calendar-panel">
        <div className="panel-heading"><div><h2>Календарь подготовки</h2><p>Ваши занятия и контрольные точки</p></div><div className="calendar-nav"><button className="icon-button subtle" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={17} /></button><strong>{monthNames[month.getMonth()]} {month.getFullYear()}</strong><button className="icon-button subtle" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={17} /></button></div></div>
        <div className="calendar-grid">{weekdays.map(d => <div className="calendar-weekday" key={d}>{d}</div>)}{cells.map((day, i) => {
          if (!day) return <div className="calendar-cell empty" key={`blank-${i}`} />
          const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
          const entries = eventsByDate[key] ?? []
          const isToday = key === today
          return <div className={`calendar-cell ${isToday ? 'today' : ''}`} key={key}><span className="calendar-day">{day}</span>{entries.slice(0, 2).map(e => <div key={e.id} className={`calendar-event ${eventTone(e)}`} title={e.title}>{typeLabel[e.type] ?? e.type}</div>)}{entries.length > 2 && <small>+{entries.length - 2}</small>}</div>
        })}</div>
        <div className="calendar-legend"><span><i className="legend-dot lilac" /> Теория</span><span><i className="legend-dot blue-dot" /> Практика</span><span><i className="legend-dot peach" /> Пробник</span></div>
      </section>
      <section className="panel today-panel">
        <div className="panel-heading"><div><h2>На сегодня</h2><p>{dateLabel(today, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div><span className="soft-badge">{data.todayTasks.length} дела</span></div>
        {data.todayTasks.length ? <div className="today-list">{data.todayTasks.map(item => <div className="today-item" key={item.id}><div className={`today-symbol ${item.type === 'THEORY' ? 'symbol-purple' : 'symbol-blue'}`}>{item.type === 'THEORY' ? <BookOpen size={17} /> : <Zap size={17} />}</div><div className="today-item-copy"><strong>{item.title}</strong><span>{item.topicTitle} · {typeLabel[item.type]}</span></div><span className="time-label"><Clock3 size={13} /> 20 мин</span>{item.status === 'DONE' && <CheckCircle2 className="done-mark" size={17} />}</div>)}</div> : <div className="no-today">На сегодня занятий нет. Можно выбрать задание из плана.</div>}
        <Link to="/plan" className="text-link">Открыть план <ArrowRight size={15} /></Link>
      </section>
    </div>

    <div className="lower-grid">
      <section className="panel focus-panel"><div className="panel-heading"><div><h2>Зоны роста</h2><p>Темы, которым стоит уделить внимание</p></div><span className="soft-badge purple-badge">Адаптивный план</span></div>
        <div className="focus-list">{weakest.map((topic, index) => <div className="focus-row" key={topic.id}><div className="topic-rank">0{index + 1}</div><div className="focus-copy"><strong>{topic.title}</strong><span>{topic.category}</span></div><div className="focus-progress"><div className="progress-caption"><span>Освоение</span><b>{Math.round(topic.mastery * 100)}%</b></div><MasteryBar value={topic.mastery} compact /></div></div>)}</div>
      </section>
      <section className="panel next-panel"><div className="next-illustration"><div className="next-orbit orbit-one"/><div className="next-orbit orbit-two"/><div className="next-icon"><Sparkles size={25} /></div></div><div className="next-content"><span className="eyebrow">СЛЕДУЮЩИЙ ШАГ</span><h2>{firstPractice ? firstPractice.title : 'Выберите тему для практики'}</h2><p>{firstPractice ? `Укрепим знания по теме «${firstPractice.topicTitle}» и проверим результат.` : 'Выполните несколько заданий, чтобы обновить план.'}</p><Link className="button button-primary" to={firstPractice?.taskId ? `/tasks/${firstPractice.taskId}` : '/tasks'}>Начать занятие <ArrowRight size={15} /></Link></div></section>
    </div>
  </div>
}
