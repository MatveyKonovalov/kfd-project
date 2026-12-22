import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle2, GraduationCap, Sparkles } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api'
import { PageTitle } from '../components/Ui'

type Question = { id: number; topicId: string; prompt: string; options: string[]; correct: number }
const questions: Question[] = [
  { id: 1, topicId: 'geometry', prompt: 'В равнобедренном треугольнике угол при вершине равен 40°. Чему равен каждый угол при основании?', options: ['40°', '60°', '70°', '80°'], correct: 2 },
  { id: 2, topicId: 'equations', prompt: 'Реши уравнение: 4x − 5 = 15.', options: ['4', '5', '6', '8'], correct: 1 },
  { id: 3, topicId: 'fractions', prompt: 'Чему равно 25% от 80?', options: ['10', '15', '20', '25'], correct: 2 },
  { id: 4, topicId: 'probability', prompt: 'В мешке 2 белых и 3 чёрных шара. Какова вероятность достать белый шар?', options: ['0,2', '0,4', '0,5', '0,6'], correct: 1 },
  { id: 5, topicId: 'functions', prompt: 'Для функции y = 3x − 2 найди y при x = 4.', options: ['8', '9', '10', '12'], correct: 2 },
]

export function DiagnosticPage() {
  const navigate = useNavigate()
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [complete, setComplete] = useState(false)
  const score = useMemo(() => questions.filter(q => answers[q.id] === q.correct).length, [answers])
  async function finish() {
    if (Object.keys(answers).length !== questions.length) return
    setSubmitting(true); setError('')
    const grouped = new Map<string, { topicId: string; correct: number; total: number }>()
    questions.forEach(q => {
      const current = grouped.get(q.topicId) ?? { topicId: q.topicId, correct: 0, total: 0 }
      current.total += 1
      if (answers[q.id] === q.correct) current.correct += 1
      grouped.set(q.topicId, current)
    })
    try { await api.diagnostic([...grouped.values()]); setComplete(true) }
    catch (e) { setError(e instanceof Error ? e.message : 'Не удалось сохранить результат') }
    finally { setSubmitting(false) }
  }
  if (complete) return <div className="page-content diagnostic-page"><div className="panel diagnostic-result"><div className="diagnostic-result-icon"><CheckCircle2 size={28}/></div><span className="eyebrow">ДИАГНОСТИКА ЗАВЕРШЕНА</span><h1>Результат: {score} из {questions.length}</h1><p>Результаты переданы в модель освоения тем. Учебный план обновлён с учётом ответов.</p><div className="diagnostic-score-line"><span>Правильные ответы</span><strong>{Math.round(score/questions.length*100)}%</strong></div><div className="diagnostic-result-actions"><button className="button button-secondary" onClick={() => navigate('/stats')}>Посмотреть статистику</button><Link to="/plan" className="button button-primary">Открыть новый план <ArrowRight size={15}/></Link></div></div></div>
  return <div className="page-content diagnostic-page">
    <button className="back-link" onClick={() => navigate('/')}><ArrowLeft size={16}/> На главную</button>
    <PageTitle eyebrow="ПЕРВИЧНАЯ ОЦЕНКА УРОВНЯ" title="Экспресс-диагностика" description="Пять коротких вопросов помогут оценить стартовый уровень по основным темам математики." action={<span className="soft-badge"><GraduationCap size={14}/> {Object.keys(answers).length} / {questions.length} отвечено</span>} />
    <div className="diagnostic-progress"><span style={{ width: `${Object.keys(answers).length / questions.length * 100}%` }}/></div>
    <div className="diagnostic-layout"><div className="diagnostic-questions">{questions.map((q, i) => <section className="panel diagnostic-question" key={q.id}><div className="diagnostic-q-top"><span>ВОПРОС {String(i+1).padStart(2,'0')}</span><span className="type-chip chip-lilac">{['Геометрия','Уравнения','Дроби и проценты','Вероятность','Функции'][i]}</span></div><h2>{q.prompt}</h2><div className="diagnostic-options">{q.options.map((option, optionIndex) => <button key={option} className={`diagnostic-option ${answers[q.id] === optionIndex ? 'selected' : ''}`} onClick={() => setAnswers(old => ({ ...old, [q.id]: optionIndex }))}><span className="option-letter">{String.fromCharCode(65+optionIndex)}</span>{option}</button>)}</div></section>)}</div>
      <aside className="panel diagnostic-aside"><div className="diagnostic-aside-icon"><Sparkles size={19}/></div><h3>Как это работает?</h3><p>Диагностика не ставит оценку. Она задаёт начальную точку для персонального учебного плана.</p><ul><li>Каждая тема оценивается отдельно.</li><li>Верные и неверные ответы обновляют BKT.</li><li>Слабые темы получают больший приоритет.</li></ul><div className="diagnostic-summary"><span>Текущий результат</span><strong>{score} / {questions.length}</strong></div><button className="button button-primary button-wide" onClick={finish} disabled={Object.keys(answers).length !== questions.length || submitting}>{submitting ? 'Сохраняем…' : 'Завершить диагностику'} <ArrowRight size={15}/></button>{error && <div className="inline-error">{error}</div>}</aside></div>
  </div>
}
