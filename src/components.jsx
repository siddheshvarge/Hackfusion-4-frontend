import { useEffect, useRef } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Check, ChevronDown, X, ArrowLeft } from 'lucide-react'
import { useStore } from './store'

export function Brand({ to = '/' }) {
  const {t} = useTranslation()
  return <Link to={to} className="brand" aria-label={t('brand')}>
    <span className="brand-mark"><Check size={23} strokeWidth={2.6}/></span>
    <span><strong>{t('brand')}</strong><small>{t('service')}</small></span>
  </Link>
}
export function LanguageSelect() {
  const {t,i18n} = useTranslation()
  return <label className="language-select"><span className="sr-only">{t('language')}</span>
    <select value={i18n.language} onChange={e => i18n.changeLanguage(e.target.value)}>
      <option value="en">English</option><option value="mr">मराठी</option><option value="hi">हिन्दी</option>
    </select><ChevronDown size={15} aria-hidden="true"/>
  </label>
}
export function Connection() {
  const {t} = useTranslation()
  const {online} = useStore()
  return <span className={'connection '+(online?'':'is-offline')}><i/>{t(online?'online':'offline')}</span>
}
export function CitizenHeader() {
  const {t} = useTranslation()
  return <header className="citizen-header"><div className="header-inner">
    <Brand to="/citizen"/>
    <nav className="citizen-nav" aria-label={t('citizen')}>
      <NavLink to="/citizen" end>{t('home')}</NavLink><NavLink to="/complaints">{t('my')}</NavLink>
      <NavLink to="/track">{t('track')}</NavLink>
    </nav>
    <div className="header-actions"><LanguageSelect/><Link className="outline-btn" to="/"><ArrowLeft size={17}/>{t('portalEntry')}</Link></div>
  </div></header>
}
export function Badge({ value }) {
  const {t} = useTranslation()
  return <span className={'badge badge-'+value}><i/>{t(value)}</span>
}
export function Button({ children, variant='primary', className='', ...props }) {
  return <button className={'btn btn-'+variant+' '+className} {...props}>{children}</button>
}
export function ActionLink({ to, children, variant='primary', className='' }) {
  return <Link className={'btn btn-'+variant+' '+className} to={to}>{children}</Link>
}
export function Field({ label, children, hint }) {
  return <label className="field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
}
export function Modal({ title, onClose, children }) {
  const {t} = useTranslation()
  const ref = useRef(null)
  useEffect(() => {
    const previous = document.activeElement
    ref.current?.showModal()
    return () => previous?.focus?.()
  }, [])
  return <dialog ref={ref} className="modal" onCancel={onClose} onClick={e => {if(e.target === ref.current) onClose()}}>
    <div className="modal-head"><h2>{title}</h2><button className="icon-btn" aria-label={t('close')} onClick={onClose}><X size={20}/></button></div>
    {children}
  </dialog>
}
export function Toast() {
  const {t} = useTranslation()
  const {notice,setNotice} = useStore()
  return notice ? <div className="toast" role="status"><Check size={18}/><span>{t(notice)}</span><button aria-label={t('close')} onClick={()=>setNotice('')}><X size={16}/></button></div> : null
}
export function PageTitle({ eyebrow, title, children }) {
  return <div className="page-title">{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{children}</div>
}
export function Empty() {
  const {t} = useTranslation()
  return <div className="empty">{t('empty')}</div>
}
export function formatDate(value, lang) {
  return new Intl.DateTimeFormat({en:'en-IN',mr:'mr-IN',hi:'hi-IN'}[lang] || 'en-IN', {day:'numeric',month:'short',year:'numeric'}).format(new Date(value))
}
export function description(c,t) { return c.descriptionKey ? t(c.descriptionKey) : c.description || '' }
export function location(c,t) { return c.locationKey ? t(c.locationKey) : c.location || '' }
export function Timeline({ record }) {
  const {t,i18n} = useTranslation()
  return <ol className="timeline">{record.events.map((event,i)=><li key={i}>
    <span className="timeline-dot"/><div><strong>{t(event.type)}</strong><small>{t(event.actor)} · {formatDate(event.at,i18n.language)}</small>
      {event.from&&<p>{t(event.from)} → {t(event.to)}</p>}{event.note&&<p>{event.note}</p>}</div>
  </li>)}</ol>
}
