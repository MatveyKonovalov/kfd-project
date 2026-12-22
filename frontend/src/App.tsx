import { useEffect, useState } from 'react'
import { NavLink, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { BookOpen, CalendarDays, TrendingUp, CheckSquare, ChevronDown, CircleHelp, GraduationCap, LayoutDashboard, ListChecks, Settings2, Sparkles, Target, Bell, Search } from 'lucide-react'
import { DashboardPage } from './pages/DashboardPage'
import { GoalPage } from './pages/GoalPage'
import { PlanPage } from './pages/PlanPage'
import { TheoryPage } from './pages/TheoryPage'
import { TasksPage, TaskWorkspace } from './pages/TasksPage'
import { StatsPage } from './pages/StatsPage'
import { DiagnosticPage } from './pages/DiagnosticPage'
import { api, Student } from './api'

const nav = [
  { to: '/', label: 'Главная', icon: LayoutDashboard, end: true },
  { to: '/plan', label: 'План обучения', icon: CalendarDays },
  { to: '/tasks', label: 'Задания', icon: CheckSquare },
  { to: '/theory', label: 'Теория', icon: BookOpen },
  { to: '/stats', label: 'Статистика', icon: TrendingUp },
]

function Shell() {
  const location = useLocation()
  const [student, setStudent] = useState<Student | null>(null)
  useEffect(() => { api.goal().then(setStudent).catch(() => undefined) }, [])
  const current = nav.find(item => item.to === location.pathname || (item.to !== '/' && location.pathname.startsWith(item.to)))
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">Э</div><span>Экзамент<span className="brand-plus">+</span></span></div>
      <div className="sidebar-label">МЕНЮ</div>
      <nav className="side-nav">
        {nav.map(item => {
          const Icon = item.icon
          return <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={18} strokeWidth={1.9} /><span>{item.label}</span>
          </NavLink>
        })}
      </nav>
      <div className="sidebar-spacer" />
      <div className="goal-mini">
        <div className="goal-mini-icon"><Target size={17} /></div>
        <div><strong>Цель: {student?.targetScore ?? '—'} баллов</strong><span>{student ? `${student.subject} · ${student.examType}` : 'Загрузка цели…'}</span></div>
        <div className="goal-mini-progress"><span /></div>
      </div>
      <NavLink to="/goal" className={({ isActive }) => `nav-link settings-link ${isActive ? 'active' : ''}`}><Settings2 size={18} /><span>Моя цель</span></NavLink>
      <div className="sidebar-user"><div className="avatar">МК</div><div className="user-label"><strong>{student?.name ?? 'Ученик'}</strong><span>Ученик</span></div><ChevronDown size={15} /></div>
    </aside>
    <main className="main-area">
      <header className="topbar">
        <div className="breadcrumb">Экзамент+ <span>/</span> {location.pathname === '/diagnostic' ? 'Диагностика' : current?.label ?? 'Задание'}</div>
        <div className="topbar-actions"><div className="search-box"><Search size={15} /><span>Поиск по платформе</span><kbd>⌘ K</kbd></div><div className="icon-button" aria-hidden="true"><Bell size={18} /><i /></div><div className="topbar-profile"><div className="avatar small">МК</div><ChevronDown size={14} /></div></div>
      </header>
      <div className="page-wrap"><Outlet /></div>
      <footer className="footer"><span>© 2026 Экзамент+</span><span><CircleHelp size={13} /> Тестовый режим</span></footer>
    </main>
  </div>
}

export default function App() {
  return <Routes><Route element={<Shell />}>
    <Route path="/" element={<DashboardPage />} />
    <Route path="/goal" element={<GoalPage />} />
    <Route path="/diagnostic" element={<DiagnosticPage />} />
    <Route path="/plan" element={<PlanPage />} />
    <Route path="/theory" element={<TheoryPage />} />
    <Route path="/tasks" element={<TasksPage />} />
    <Route path="/tasks/:id" element={<TaskWorkspace />} />
    <Route path="/stats" element={<StatsPage />} />
  </Route><Route path="*" element={<DashboardPage />} /></Routes>
}
