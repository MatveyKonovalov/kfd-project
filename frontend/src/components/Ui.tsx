import { ReactNode } from 'react'
import { LoaderCircle, Sparkles } from 'lucide-react'

export function Loading() { return <div className="loading"><LoaderCircle className="spin" size={22} /> Загружаем данные…</div> }
export function ErrorState({ message }: { message: string }) { return <div className="error-state">{message}</div> }
export function PageTitle({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="page-title-row"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <div className="page-title-action">{action}</div>}</div>
}
export function MasteryBar({ value, compact = false }: { value: number; compact?: boolean }) {
  return <div className={`mastery-track ${compact ? 'compact' : ''}`}><span style={{ width: `${Math.round(value * 100)}%` }} /></div>
}
export function AIHint({ children }: { children: ReactNode }) {
  return <div className="ai-hint"><div className="ai-hint-icon"><Sparkles size={16} /></div><div>{children}</div></div>
}
export function EmptyState({ title, text }: { title: string; text: string }) {
  return <div className="empty-state"><div className="empty-art">✦</div><strong>{title}</strong><span>{text}</span></div>
}
