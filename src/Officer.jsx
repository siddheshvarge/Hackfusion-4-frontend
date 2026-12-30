import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LayoutDashboard, Files, Clock, Flag, Lock, Network, Image, ArrowUpRight, Map, Timer, SlidersHorizontal, ScrollText, PanelLeftClose, Menu, X, LogOut, UserRound, ChevronDown, ChevronRight, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { Brand, LanguageSelect, Connection, Button, ActionLink, Field, PageTitle, Badge, Empty, Modal, Timeline, formatDate, description, location } from './components'
import { useStore } from './store'
import { categories, departments, statuses, sampleLocations } from './services/data'
import { AreaMap, RepairIllustration } from './Illustrations'
import { readAttachment } from './services/attachments'

const groups = [
  ['overview',[['dashboard','',LayoutDashboard]]],
  ['grievances',[['allCases','all',Files],['pending','pending',Clock],['high','high',Flag],['sensitive','sensitive',Lock]]],
  ['operations',[['dependencies','dependencies',Network],['verification','evidence',Image],['escalations','escalations',ArrowUpRight]]],
  ['intelligence',[['hotspots','hotspots',Map],['predictions','predictions',Timer]]],
  ['administration',[['policy','policy',SlidersHorizontal],['audit','audit',ScrollText]]],
]
export function OfficerLayout() {
  const {t}=useTranslation()
  const {data}=useStore()
  const [collapsed,setCollapsed]=useState(false)
  const [drawer,setDrawer]=useState(false)
  const sidebarRef=useRef(null)
  const menuRef=useRef(null)
  const [expanded,setExpanded]=useState({})
  const loc=useLocation()
  const navigate=useNavigate()
  const current=groups.flatMap(g=>g[1]).find(([,path])=>loc.pathname==='/officer'+(path?'/'+path:''))
  const counts={pending:data.complaints.filter(c=>c.status==='pending').length,high:data.complaints.filter(c=>c.priority==='high'&&c.status!=='resolved').length}
  useEffect(()=>{
    if(!drawer) return
    const sidebar=sidebarRef.current
    sidebar.querySelector('.drawer-close')?.focus()
    function handleKey(e) {
      if(e.key==='Escape') {setDrawer(false);return}
      if(e.key!=='Tab') return
      const items=[...sidebar.querySelectorAll('a[href],button:not([disabled])')].filter(el=>el.getClientRects().length)
      if(e.shiftKey&&document.activeElement===items[0]) {e.preventDefault();items.at(-1)?.focus()}
      else if(!e.shiftKey&&document.activeElement===items.at(-1)) {e.preventDefault();items[0]?.focus()}
    }
    document.addEventListener('keydown',handleKey)
    return ()=>{document.removeEventListener('keydown',handleKey);menuRef.current?.focus()}
  },[drawer])
  function go(path) {setDrawer(false);navigate(path)}
  return <div className={'officer-shell '+(collapsed?'sidebar-collapsed':'')}>
    {drawer && <button className="drawer-backdrop" aria-label={t('close')} onClick={()=>setDrawer(false)}/>}
    <aside ref={sidebarRef} className={'sidebar '+(drawer?'drawer-open':'')} role={drawer?'dialog':undefined} aria-modal={drawer?true:undefined} aria-label={t('officer')}>
      <div className="sidebar-brand"><Brand to="/officer"/><button className="icon-btn desktop-collapse" aria-label={t('collapse')} onClick={()=>setCollapsed(!collapsed)}><PanelLeftClose size={19}/></button>
        <button className="icon-btn drawer-close" aria-label={t('close')} onClick={()=>setDrawer(false)}><X size={19}/></button></div>
      <div className="sidebar-scroll">{groups.map(([group,items])=><div className="nav-group" key={group}>
        <button className="group-label" aria-expanded={!expanded[group]} onClick={()=>setExpanded(v=>({...v,[group]:!v[group]}))}>{t(group)}<ChevronDown size={14} className={expanded[group]?'rotated':''}/></button>
        {!expanded[group] && items.map(([key,path,Icon])=><NavLink key={key} end={!path} title={t(key)} onClick={()=>setDrawer(false)}
          to={'/officer'+(path?'/'+path:'')} className={({isActive})=>'side-link '+(isActive?'active':'')}>
          <Icon size={19}/><span>{t(key)}</span>{counts[key]>0 && <b className="nav-count">{counts[key]}</b>}
        </NavLink>)}
      </div>)}</div>
      <div className="sidebar-profile"><span className="avatar"><UserRound size={20}/></span><div><strong>{t('demoOfficer')}</strong><small>{t('profile')}</small></div>
        <button className="icon-btn" aria-label={t('portalEntry')} onClick={()=>go('/')}><LogOut size={18}/></button></div>
    </aside>
    <div className="officer-body"><header className="officer-top">
      <button ref={menuRef} className="icon-btn mobile-menu" aria-label={t('menu')} aria-expanded={drawer} onClick={()=>setDrawer(true)}><Menu size={22}/></button>
      <div className="breadcrumb"><span>{t('officer')}</span><ChevronRight size={15}/><strong>{t(current?.[0] || 'detailsTitle')}</strong></div>
      <div className="header-actions"><Connection/><LanguageSelect/><Link className="outline-btn" to="/">{t('portalEntry')}</Link></div>
    </header>
    <main className="officer-main"><Outlet/></main></div>
  </div>
}
function CaseLink({c}) {
  const {t}=useTranslation()
  return <Link className="text-link" to={'/officer/case/'+c.id}>{c.id} <ArrowUpRight size={15}/></Link>
}
function CaseTable({records}) {
  const {t,i18n}=useTranslation()
  if(!records.length) return <Empty/>
  return <div className="table-wrap"><table><thead><tr><th>{t('reference')}</th><th>{t('description')}</th><th>{t('department')}</th><th>{t('status')}</th><th>{t('due')}</th><th>{t('priority')}</th></tr></thead>
    <tbody>{records.map(c=><tr key={c.id}><td><CaseLink c={c}/></td><td>{description(c,t)}</td><td>{t(c.department)}</td><td><Badge value={c.status}/></td><td>{formatDate(c.due,i18n.language)}</td><td><Badge value={c.priority}/></td></tr>)}</tbody></table></div>
}
export function Dashboard() {
  const {t}=useTranslation()
  const {data}=useStore()
  const open=data.complaints.filter(c=>c.status!=='resolved')
  const stats=[['openCount',open.length,Files],['pending',open.filter(c=>c.status==='pending').length,Clock],
    ['high',open.filter(c=>c.priority==='high').length,Flag],['risk',open.filter(c=>new Date(c.due)-Date.now()<3*86400000).length,AlertTriangle]]
  return <><PageTitle eyebrow={t('overview')} title={t('dashboard')}/>
    <div className="stat-grid">{stats.map(([k,v,Icon])=><div className="stat-card" key={k}><span className="step-icon"><Icon size={20}/></span><strong>{v}</strong><small>{t(k)}</small></div>)}</div>
    <div className="two-col"><section className="panel stack"><h2>{t('workload')}</h2>{categories.map(cat=>{
      const n=open.filter(c=>c.category===cat).length
      return <div className="bar-row" key={cat}><div><span>{t(departments[cat])}</span><strong>{n}</strong></div><div className="bar-track"><i style={{width:(n/Math.max(open.length,1)*100)+'%'}}/></div></div>
    })}</section><section className="panel stack"><h2>{t('activity')}</h2>
      {data.audit.length ? data.audit.slice(0,4).map((a,i)=><div className="detail-line" key={i}><span>{t(a.type)}</span><span>{a.id}</span></div>) :
        <><div className="detail-line"><span>{t('receivedEvent')}</span><CaseLink c={data.complaints[0]}/></div><div className="detail-line"><span>{t('reviewEvent')}</span><CaseLink c={data.complaints[1]}/></div></>}
      <h2>{t('recurring')}</h2><p>{t('causeWater')}</p><Link className="text-link" to="/officer/hotspots">{t('hotspots')} <ArrowUpRight size={16}/></Link>
    </section></div>
    <section className="panel stack"><div className="section-heading"><h2>{t('attention')}</h2><Link className="text-link" to="/officer/all">{t('allCases')} <ArrowUpRight size={16}/></Link></div>
      <CaseTable records={open.filter(c=>c.priority==='high'||c.status==='pending').slice(0,5)}/></section>
  </>
}
export function OfficerList({kind='all'}) {
  const {t}=useTranslation()
  const {data}=useStore()
  const [query,setQuery]=useState('')
  const [status,setStatus]=useState('all')
  const [cat,setCat]=useState('all')
  const title={all:'allCases',pending:'pending',high:'high',sensitive:'sensitive',predictions:'predictions'}[kind]
  const records=data.complaints.filter(c=>
    (kind==='all'||kind==='pending'&&c.status==='pending'||kind==='high'&&c.priority==='high'||kind==='sensitive'&&c.sensitive||kind==='predictions'&&c.status!=='resolved'&&new Date(c.due)-Date.now()<3*86400000)&&
    (status==='all'||c.status===status)&&(cat==='all'||c.category===cat)&&[c.id,description(c,t),location(c,t)].join(' ').toLowerCase().includes(query.toLowerCase()))
  return <><PageTitle eyebrow={t(kind==='predictions'?'intelligence':'grievances')} title={t(title)}/>
    <div className="panel stack"><div className="toolbar"><Field label={t('search')}><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('searchHint')}/></Field>
      <Field label={t('status')}><select value={status} onChange={e=>setStatus(e.target.value)}>{['all',...statuses].map(s=><option key={s} value={s}>{t(s)}</option>)}</select></Field>
      <Field label={t('category')}><select value={cat} onChange={e=>setCat(e.target.value)}>{['all',...categories].map(s=><option key={s} value={s}>{t(s)}</option>)}</select></Field></div>
      <CaseTable records={records}/></div></>
}
export function CaseReview() {
  const {id}=useParams()
  const {t,i18n}=useTranslation()
  const {data,recordAction}=useStore()
  const c=data.complaints.find(x=>x.id===id)
  const [dialog,setDialog]=useState(false)
  const [category,setCategory]=useState(c?.category||'other')
  const [priority,setPriority]=useState(c?.priority||'normal')
  const [note,setNote]=useState('')
  const [error,setError]=useState(false)
  if(!c) return <Empty/>
  const similar=data.complaints.filter(x=>x.id!==id&&x.category===c.category)
  function approve() {recordAction(id,'approvedEvent',{status:'progress'})}
  function override(e) {
    e.preventDefault()
    if(!note.trim()) {setError(true);return}
    recordAction(id,'overrideSaved',{category,department:departments[category],priority,reviewNote:note,status:'progress'})
    setDialog(false);setNote('');setError(false)
  }
  return <><PageTitle eyebrow={c.id} title={t('review')}><Badge value={c.status}/></PageTitle>
    <div className="two-col"><section className="panel stack"><h2>{t('original')}</h2><p className="long-text">{c.descriptionKey ? i18n.getFixedT('en')(c.descriptionKey) : description(c,t)}</p>
      {c.details && <p>{c.details}</p>}<div className="detail-line"><strong>{t('location')}</strong><span>{location(c,t)}</span></div>
      <h3>{t('translation')}</h3><p>{c.descriptionKey ? t(c.descriptionKey) : t('translationUnavailable')}</p><small>{t('simNote')}</small>
      <h3>{t('summary')}</h3><p>{c.summary || description(c,t)}</p></section>
    <section className="panel stack"><h2>{t('suggested')}</h2>
      {[['category',t(c.category)],['department',t(c.department)],['priority',t(c.priority)],['policies',t('versionTwo')],['risk',t(new Date(c.due)-Date.now()<3*86400000?'riskHigh':'riskLow')]].map(([k,v])=><div className="detail-line" key={k}><strong>{t(k)}</strong><span>{v}</span></div>)}
      <div className="button-row"><Button onClick={approve} disabled={c.status==='progress'}><CheckCircle2 size={17}/>{t('approve')}</Button>
      <Button variant="secondary" onClick={()=>{setCategory(c.category);setPriority(c.priority);setNote('');setError(false);setDialog(true)}}>{t('override')}</Button></div>
    </section></div>
    <div className="two-col"><section className="panel stack"><h2>{t('similar')}</h2>
      {similar.length?similar.map(x=><div className="detail-line" key={x.id}><CaseLink c={x}/><span>{location(x,t)}</span></div>):<Empty/>}
      <h3>{t('duplicates')}</h3>{similar.filter(x=>c.incident&&x.incident===c.incident).map(x=><CaseLink key={x.id} c={x}/>)}
      {!similar.some(x=>c.incident&&x.incident===c.incident)&&<Empty/>}</section>
    <section className="panel stack"><h2>{t('history')}</h2><Timeline record={c}/></section></div>
    {dialog && <Modal title={t('override')} onClose={()=>setDialog(false)}><form className="stack" onSubmit={override}>
      <Field label={t('category')}><select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(x=><option key={x} value={x}>{t(x)}</option>)}</select></Field>
      <Field label={t('priority')}><select value={priority} onChange={e=>setPriority(e.target.value)}>{['normal','high'].map(x=><option key={x} value={x}>{t(x)}</option>)}</select></Field>
      <Field label={t('note')}><textarea value={note} onChange={e=>setNote(e.target.value)}/></Field>
      {error&&<p className="error">{t('enterReason')}</p>}<Button type="submit">{t('save')}</Button></form></Modal>}
  </>
}
function CasePicker({value,onChange,records}) {
  const {t}=useTranslation()
  return <Field label={t('chooseCase')}><select value={value} onChange={e=>onChange(e.target.value)}>
    {records.map(c=><option key={c.id} value={c.id}>{c.id} · {t(c.category)}</option>)}
  </select></Field>
}
export function Dependencies() {
  const {t}=useTranslation()
  const {data,recordAction}=useStore()
  const [id,setId]=useState(data.complaints[0]?.id)
  const c=data.complaints.find(x=>x.id===id)
  if(!c) return <Empty/>
  const done=c.taskDone || []
  const tasks=[['taskInspect','parallel'],['taskSupply','parallel'],['taskRepair','blocked'],['taskConfirm','blocked']]
  function complete(i) {
    recordAction(id,'workEvent',{taskDone:[...done,i]})
  }
  function task(i) {
    const [name,type]=tasks[i]
    const ready=i<2 || (i===2 ? done.includes(0)&&done.includes(1) : done.includes(2))
    return <div className="task-node" key={name}><span className={'task-indicator '+(done.includes(i)?'finished':'')}>{i+1}</span>
      <div><strong>{t(name)}</strong><small>{t(i===1?c.department:'roadsDept')}</small></div>
      <Badge value={done.includes(i)?'completed':ready?'unblocked':type}/>
      <Button variant="secondary" disabled={!ready||done.includes(i)} onClick={()=>complete(i)}>{t('markComplete')}</Button>
    </div>
  }
  return <><PageTitle eyebrow={t('operations')} title={t('dependencies')}/>
    <section className="panel stack"><CasePicker value={id} onChange={setId} records={data.complaints}/>
      <div className="detail-line"><strong>{t('owner')}</strong><span>{t(c.department)}</span></div>
      <div className="detail-line"><strong>{t('deadline')}</strong><DateValue value={c.due}/></div>
      <div className="dependency-graph">
        <div className="parallel-tasks"><small>{t('parallel')}</small><div>{[0,1].map(task)}</div></div>
        <div className="graph-connector" aria-hidden="true">↓</div>
        {task(2)}<div className="graph-connector" aria-hidden="true">↓</div>{task(3)}
      </div>
      {(c.handoffs||[]).map((h,i)=><div className="detail-line" key={i}><span>{t(h.from)} → {t(h.to)}</span><DateValue value={h.at}/></div>)}
      {(c.handoffs||[]).some((h,i,a)=>i>0&&a[i-1].from===h.to) && <div className="warning"><AlertTriangle size={19}/><div><strong>{t('loop')}</strong><p>{t('handoffLoop')}</p></div></div>}
      <h2>{t('handoff')}</h2><Timeline record={c}/>
    </section></>
}
function DateValue({value}) {
  const {i18n}=useTranslation()
  return <span>{formatDate(value,i18n.language)}</span>
}
export function Evidence() {
  const {t}=useTranslation()
  const {data,recordAction}=useStore()
  const [id,setId]=useState(data.complaints.find(c=>c.category==='roads')?.id || data.complaints[0]?.id)
  const [view,setView]=useState('both')
  const [urls,setUrls]=useState({})
  const c=data.complaints.find(x=>x.id===id)
  useEffect(()=>{
    let cancelled=false
    const created=[]
    const files=(c?.files || []).filter(f=>f.type?.startsWith('image/'))
    Promise.all(files.map(async f=>{
      try {
        const blob=await readAttachment(f.id)
        if(!blob || cancelled) return null
        const url=URL.createObjectURL(blob)
        created.push(url)
        return [f.id,url]
      } catch {return null}
    })).then(entries=>{if(!cancelled) setUrls(Object.fromEntries(entries.filter(Boolean)))})
    return ()=>{cancelled=true;created.forEach(url=>URL.revokeObjectURL(url))}
  },[c])
  if(!c) return <Empty/>
  const files=(c.files||[]).filter(f=>f.type?.startsWith('image/'))
  const sample=c.descriptionKey && c.category==='roads'
  function picture(after) {
    return <div className="evidence-frame"><strong>{t(after?'after':'before')}</strong>
      {sample ? <><RepairIllustration after={after}/><small>{t('illustration')}</small></> :
        urls[files[after?1:0]?.id] ? <img src={urls[files[after?1:0].id]} alt={files[after?1:0].name}/> : <div className="empty">{t('noImage')}</div>}
    </div>
  }
  return <><PageTitle eyebrow={t('operations')} title={t('verification')}/>
    <section className="panel stack"><CasePicker value={id} onChange={setId} records={data.complaints}/>
      <div className="tabs">{['before','after','both'].map(v=><button key={v} className={view===v?'selected':''} onClick={()=>setView(v)}>{t(v)}</button>)}</div>
      <div className="evidence-grid">{view!=='after'&&picture(false)}{view!=='before'&&picture(true)}</div>
      <h2>{t('metadata')}</h2>
      <div className="detail-line"><strong>{t('filesReady')}</strong><span>{c.files?.map(f=>f.name).join(', ') || (sample?t('sampleEvidence'):t('noImage'))}</span></div>
      {(c.files||[]).map(f=><div className="detail-line" key={f.id}><strong>{f.name}</strong><span>{f.type || '—'} · {Math.ceil(f.size/1024)} KB</span></div>)}
      <div className="detail-line"><strong>{t('consistency')}</strong><span>{sample?t('locationMatch'):location(c,t)}</span></div>
      <div className="detail-line"><strong>{t('similarity')}</strong><span>{sample?t('imageWarning'):t('simNote')}</span></div>
      <div className="detail-line"><strong>{t('assessment')}</strong><span>{t('assessmentText')}</span></div>
      <div className="detail-line"><strong>{t('human')}</strong><Badge value={c.evidenceState}/></div>
      <div className="button-row">
        <Button onClick={()=>recordAction(id,'approvedEvent',{evidenceState:'approved'})}>{t('approve')}</Button>
        <Button variant="secondary" onClick={()=>recordAction(id,'rejectedEvent',{evidenceState:'rejected'})}>{t('reject')}</Button>
        <Button variant="secondary" onClick={()=>recordAction(id,'moreEvent',{evidenceState:'requested'})}>{t('moreEvidence')}</Button>
      </div>
    </section></>
}
export function Escalations() {
  const {t}=useTranslation()
  const {data,recordAction}=useStore()
  const [id,setId]=useState(data.complaints[0]?.id)
  const [level,setLevel]=useState('')
  const [note,setNote]=useState('')
  const [error,setError]=useState(false)
  const c=data.complaints.find(x=>x.id===id)
  if(!c) return <Empty/>
  function save(e) {
    e.preventDefault()
    if(!note.trim()) {setError(true);return}
    recordAction(id,level,{escalation:level,escalationNote:note,priority:'high'})
    setLevel('');setNote('');setError(false)
  }
  return <><PageTitle eyebrow={t('operations')} title={t('escalations')}/>
    <section className="panel stack"><CasePicker value={id} onChange={setId} records={data.complaints}/>
      <div className="detail-line"><strong>{t('department')}</strong><span>{t(c.department)}</span></div>
      <h2>{t('timeline')}</h2><Timeline record={c}/>
      <div className="detail-line"><strong>{t('actor')}</strong><span>{t('demoOfficer')}</span></div>
      {c.escalationNote&&<div className="detail-line"><strong>{t('explanation')}</strong><span>{c.escalationNote}</span></div>}
      <div className="button-row"><Button onClick={()=>setLevel('escalatedEvent')}>{t('escalate')}</Button>
        <Button variant="secondary" onClick={()=>setLevel('seniorEvent')}>{t('senior')}</Button></div>
    </section>
    {level && <Modal title={t(level)} onClose={()=>setLevel('')}><form className="stack" onSubmit={save}>
      <Field label={t('explanation')}><textarea value={note} onChange={e=>setNote(e.target.value)}/></Field>
      {error&&<p className="error">{t('enterReason')}</p>}<Button type="submit">{t('save')}</Button></form></Modal>}
  </>
}
export function Hotspots() {
  const {t,i18n}=useTranslation()
  const {data}=useStore()
  const [cat,setCat]=useState('all')
  const [period,setPeriod]=useState('week')
  const [area,setArea]=useState(0)
  const labels=['areaNorth','areaEast','areaSouth','areaWest']
  const filtered=data.complaints.filter(c=>(cat==='all'||c.category===cat)&&Date.now()-new Date(c.created)<(period==='week'?7:30)*86400000)
  function ward(c) {
    if(c.locationKey===sampleLocations[0]) return 0
    if(c.locationKey===sampleLocations[1]) return 1
    if(c.locationKey===sampleLocations[2]) return 2
    return -1
  }
  const counts=labels.map((_,i)=>filtered.filter(c=>ward(c)===i).length)
  const selected=filtered.filter(c=>ward(c)===area)
  const incidents=new Set(selected.map(c=>c.incident || c.id)).size
  const days=period==='week'?7:30
  const buckets=period==='week'?7:5
  const trend=Array.from({length:buckets},(_,i)=>{
    const end=Date.now()-(buckets-1-i)*days/buckets*86400000
    const start=end-days/buckets*86400000
    return {date:new Intl.DateTimeFormat({en:'en-IN',mr:'mr-IN',hi:'hi-IN'}[i18n.language],{day:'numeric',month:'short'}).format(new Date(start)),
      count:filtered.filter(c=>new Date(c.created)>start&&new Date(c.created)<=end).length}
  })
  return <><PageTitle eyebrow={t('intelligence')} title={t('hotspots')}/>
    <div className="two-col"><section className="panel stack"><div className="toolbar">
      <Field label={t('category')}><select value={cat} onChange={e=>setCat(e.target.value)}>{['all',...categories].map(c=><option key={c} value={c}>{t(c)}</option>)}</select></Field>
      <Field label={t('period')}><select value={period} onChange={e=>setPeriod(e.target.value)}>{['week','month'].map(p=><option key={p} value={p}>{t(p)}</option>)}</select></Field>
    </div><h2>{t('map')}</h2><AreaMap selected={area} onSelect={setArea} counts={counts} labels={labels.map(x=>t(x))}/>
      <small>{t('mapNote')}</small>
      {labels.map((l,i)=><button key={l} className={'area-choice '+(area===i?'chosen':'')} onClick={()=>setArea(i)}><span>{t(l)}</span><strong>{counts[i]}</strong></button>)}
      {filtered.some(c=>ward(c)===-1)&&<div className="incident-group"><strong>{t('unmapped')}</strong>
        {filtered.filter(c=>ward(c)===-1).map(c=><CaseLink key={c.id} c={c}/>)}</div>}
    </section><section className="panel stack"><h2>{t(labels[area])}</h2>
      <div className="detail-line"><strong>{t('reports')}</strong><span>{selected.length}</span></div>
      <div className="detail-line"><strong>{t('separateIncidents')}</strong><span>{incidents}</span></div>
      <h3>{t('root')}</h3>{selected.length ? [...new Set(selected.map(c=>c.category))].map(cat=><p key={cat}>{t({water:'causeWater',roads:'causeRoad',waste:'causeWaste',other:'simNote'}[cat])}</p>) : <Empty/>}
      <h3>{t('reference')}</h3>
      {[...new Set(selected.map(c=>c.incident || c.id))].map(incident=><div className="incident-group" key={incident}>
        <strong>{t('incident')} · {incident}</strong>{selected.filter(c=>(c.incident||c.id)===incident).map(c=><CaseLink key={c.id} c={c}/>)}
      </div>)}
      <h3>{t('trends')}</h3>{trend.map((b,i)=><div className="bar-row" key={i}>
        <div><span>{b.date}</span><strong>{b.count}</strong></div><div className="bar-track"><i style={{width:(b.count/Math.max(1,...trend.map(x=>x.count))*100)+'%'}}/></div></div>)}
    </section></div></>
}
const versions={1:'versionOne',2:'versionTwo',3:'versionThree'}
const versionDescriptions={1:'policyOne',2:'policyText',3:'policyThree'}
const policyDetails={
  1:{mapping:'policyMappingOne',sla:'daysSeven',fields:'policyFieldsOne'},
  2:{mapping:'policyMappingTwo',sla:'daysFive',fields:'policyFieldsTwo'},
  3:{mapping:'policyMappingThree',sla:'daysFive',fields:'policyFieldsThree'},
}
export function Policy() {
  const {t}=useTranslation()
  const {data,setData,setNotice}=useStore()
  const [version,setVersion]=useState(2)
  const [confirm,setConfirm]=useState(false)
  const active=data.activePolicy
  const previouslyActive=v=>data.policyHistory.some(h=>h.version===v)
  function apply() {
    setData(d=>({...d,activePolicy:version,policyHistory:[{version,at:new Date().toISOString()},...d.policyHistory],
      audit:[{type:'localPolicy',id:t(versions[version]),at:new Date().toISOString()},...d.audit]}))
    setConfirm(false);setNotice('localPolicy')
  }
  return <><PageTitle eyebrow={t('administration')} title={t('policy')}/>
    <section className="panel stack"><div className="detail-line"><strong>{t('active')}</strong><Badge value="active"/> <span>{t(versions[active])}</span></div>
      <Field label={t('selectVersion')}><select value={version} onChange={e=>setVersion(Number(e.target.value))}>{[1,2,3].map(v=><option key={v} value={v}>{t(versions[v])}</option>)}</select></Field>
      <div className="version-list">{[1,2,3].map(v=><button key={v} className={version===v?'chosen':''} onClick={()=>setVersion(v)}>
        <strong>{t(versions[v])}</strong><Badge value={v===active?'active':previouslyActive(v)?'previous':'proposed'}/></button>)}</div>
      <h2>{t('compare')}</h2>
      <div className="detail-line"><strong>{t('active')}</strong><span>{t(versions[active])}</span></div>
      <div className="detail-line"><strong>{t('selectVersion')}</strong><span>{t(versions[version])}</span></div>
      <h3>{t('changes')}</h3><p>{t(versionDescriptions[version])}</p>
      {[['categoryChange','mapping'],['slaChange','sla'],['fields','fields']].map(([k,field])=><div className="policy-comparison" key={k}><strong>{t(k)}</strong>
        <div><small>{t('active')}</small><span>{t(policyDetails[active][field])}</span></div>
        <div><small>{t('selectVersion')}</small><span>{t(policyDetails[version][field])}</span></div></div>)}
      <div className="detail-line"><strong>{t('validation')}</strong><span>{t('valid')}</span></div>
      <div className="button-row"><Button disabled={version===active} onClick={()=>setConfirm(true)}>{t(previouslyActive(version)?'rollback':'activate')}</Button></div>
    </section>
    <section className="panel stack"><h2>{t('policyHistory')}</h2>{data.policyHistory.map((h,i)=><div className="detail-line" key={i}><strong>{t(versions[h.version])}</strong><DateValue value={h.at}/></div>)}</section>
    {confirm&&<Modal title={t(previouslyActive(version)?'rollback':'activate')} onClose={()=>setConfirm(false)}><div className="stack">
      <p>{t('policyReady')}</p><p>{t('localOnly')}</p><div className="button-row"><Button onClick={apply}>{t('save')}</Button><Button variant="secondary" onClick={()=>setConfirm(false)}>{t('cancel')}</Button></div></div></Modal>}
  </>
}
export function Audit() {
  const {t}=useTranslation()
  const {data}=useStore()
  return <><PageTitle eyebrow={t('administration')} title={t('audit')}/>
    <section className="panel stack">{data.audit.length?data.audit.map((a,i)=><div className="detail-line" key={i}>
      <strong>{t(a.type)}</strong><span>{a.id}</span><DateValue value={a.at}/></div>):<p>{t('noAudit')}</p>}</section></>
}
