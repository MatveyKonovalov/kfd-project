import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen, CheckCircle2, Clock3, Search, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, Topic } from '../api'
import { AIHint, ErrorState, Loading, MasteryBar, PageTitle } from '../components/Ui'

export function TheoryPage() {
  const [topics, setTopics] = useState<Topic[] | null>(null)
  const [selected, setSelected] = useState<string>('')
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { api.topics().then(data => { setTopics(data); setSelected(data[0]?.id ?? '') }).catch(e => setError(e.message)) }, [])
  if (error) return <ErrorState message={error}/>
  if (!topics) return <Loading/>
  const active = topics.find(topic => topic.id === selected) ?? topics[0]
  const filtered = topics.filter(topic => `${topic.title} ${topic.category}`.toLowerCase().includes(search.toLowerCase()))
  return <div className="page-content">
    <PageTitle eyebrow="БАЗА ЗНАНИЙ" title="Теория" description="Короткие материалы по темам экзамена. Отмечаем, что уже получается, и возвращаемся к сложному." />
    <div className="theory-layout">
      <section className="panel theory-catalog"><div className="catalog-search"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Найти тему…" /></div><div className="catalog-heading">МАТЕМАТИКА</div>{filtered.map(topic => <button className={`catalog-topic ${topic.id === active?.id ? 'selected' : ''}`} key={topic.id} onClick={() => setSelected(topic.id)}><div className="catalog-topic-icon"><BookOpen size={16}/></div><div className="catalog-topic-copy"><strong>{topic.title}</strong><span>{topic.category}</span><MasteryBar value={topic.mastery} compact/></div><div className="catalog-topic-score">{Math.round(topic.mastery*100)}%</div></button>)}
        <div className="catalog-note"><Sparkles size={15}/><span>Сначала показываем темы, которые сейчас требуют больше внимания.</span></div></section>
      {active && <section className="panel theory-article"><div className="article-topline"><span className="type-chip chip-lilac">{active.category}</span><span className="reading-time"><Clock3 size={14}/> 5 минут чтения</span></div><h2>{active.title}</h2><p className="article-lead">{active.description}</p><div className="article-progress"><div><span>Текущий уровень</span><b>{Math.round(active.mastery*100)}%</b></div><MasteryBar value={active.mastery}/></div><div className="article-body" dangerouslySetInnerHTML={{ __html: active.theory }}/><AIHint><strong>На что обратить внимание</strong><p>{active.mastery < 0.5 ? 'Эта тема пока даётся непросто. После чтения закрепи материал короткой практикой.' : 'Хороший прогресс. Повтори ключевые свойства и проверь себя на заданиях.'}</p></AIHint><div className="article-footer"><div className="article-done"><CheckCircle2 size={17}/><span>Материал доступен для повторения в любой момент</span></div><Link to="/tasks" className="button button-primary">К заданиям <ArrowRight size={15}/></Link></div></section>}
    </div>
  </div>
}
