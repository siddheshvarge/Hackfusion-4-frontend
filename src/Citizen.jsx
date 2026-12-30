import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ArrowLeft, FileText, Mic, MapPin, ClipboardCheck, Route, ShieldCheck, Upload, Search, Clock, WifiOff, CheckCircle2 } from 'lucide-react'
import { CitizenHeader, Connection, ActionLink, Button, Field, PageTitle, Badge, Empty, Modal, Timeline, formatDate, description, location } from './components'
import { CityIllustration } from './Illustrations'
import { useStore } from './store'
import { categories, departments, statuses, suggestCategory, newComplaint, summarize } from './services/data'
import { saveAttachment } from './services/attachments'

export function CitizenLayout({children}) {
  const {t}=useTranslation()
  const {online}=useStore()
  return <><CitizenHeader/>{!online && <div className="offline-banner"><WifiOff size={18}/>{t('offlineNote')}</div>}
    <main className="citizen-main">{children}</main>
    <footer className="footer"><div><strong>{t('brand')}</strong> · {t('service')}</div><div><Connection/> · {t('demo')}</div></footer></>
}
export function Landing() {
  const {t}=useTranslation()
  const {data}=useStore()
  const steps=[['step1','step1d',FileText],['step2','step2d',ClipboardCheck],['step3','step3d',Route]]
  return <div className="content-wrap">
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/>{t('citizenService')}</div>
        <h1>{t('welcome')}</h1><p>{t('intro')}</p>
        <div className="hero-actions"><ActionLink to="/complaints/new"><FileText size={18}/>{t('start')}<ArrowRight size={18}/></ActionLink>
          <ActionLink to="/complaints/new?voice=1" variant="secondary"><Mic size={18}/>{t('voiceOption')}</ActionLink></div>
      </div><div className="hero-art"><CityIllustration/></div>
    </section>
    <section className="section-block"><div className="section-heading"><div><div className="eyebrow">{t('service')}</div><h2>{t('how')}</h2></div></div>
      <div className="steps-grid">{steps.map(([title,desc,Icon],i)=><article className="step-card" key={title}>
        <div className="step-top"><span className="step-icon"><Icon size={23}/></span><span className="step-num">0{i+1}</span></div>
        <h3>{t(title)}</h3><p>{t(desc)}</p>
      </article>)}</div>
    </section>
    <section className="section-block"><div className="section-heading"><h2>{t('my')}</h2><Link className="text-link" to="/complaints">{t('allCases')} <ArrowRight size={16}/></Link></div>
      <div className="record-list">{data.complaints.slice(0,2).map(c=><RecordRow key={c.id} record={c}/>)}</div>
    </section>
    <div className="demo-note"><ShieldCheck size={18}/>{t('demoNote')}</div>
  </div>
}
function RecordRow({record:c}) {
  const {t,i18n}=useTranslation()
  return <Link to={'/complaints/'+c.id} className="record-row">
    <span className="record-icon"><FileText size={20}/></span>
    <span className="record-body"><small>{c.id} · {formatDate(c.created,i18n.language)}</small><strong>{description(c,t)}</strong></span>
    <Badge value={c.status}/><ArrowRight size={18} className="muted"/>
  </Link>
}
export function ComplaintList() {
  const {t}=useTranslation()
  const {data}=useStore()
  const [query,setQuery]=useState('')
  const [status,setStatus]=useState('all')
  const list=data.complaints.filter(c=>(status==='all'||c.status===status)&&
    [c.id,description(c,t),location(c,t)].join(' ').toLowerCase().includes(query.toLowerCase()))
  return <div className="content-wrap narrow"><PageTitle eyebrow={t('citizen')} title={t('my')}/>
    <div className="toolbar"><Field label={t('search')}><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('searchHint')}/></Field>
      <Field label={t('status')}><select value={status} onChange={e=>setStatus(e.target.value)}>{['all',...statuses].map(s=><option key={s} value={s}>{t(s)}</option>)}</select></Field>
      <ActionLink to="/complaints/new"><FileText size={17}/>{t('file')}</ActionLink></div>
    <div className="record-list">{list.length ? list.map(c=><RecordRow key={c.id} record={c}/>) : <Empty/>}</div>
    <div className="section-block"><ActionLink to="/drafts" variant="secondary"><Clock size={17}/>{t('drafts')}</ActionLink></div>
  </div>
}
export function Track() {
  const {t}=useTranslation()
  const {data}=useStore()
  const navigate=useNavigate()
  const [id,setId]=useState('')
  const [error,setError]=useState(false)
  function find(e) {
    e.preventDefault()
    const match=data.complaints.find(c=>c.id.toLowerCase()===id.trim().toLowerCase())
    if(match) navigate('/complaints/'+match.id)
    else setError(true)
  }
  return <div className="content-wrap narrow"><PageTitle eyebrow={t('citizen')} title={t('track')}/>
    <form className="panel stack" onSubmit={find}><Field label={t('reference')}><input required value={id} onChange={e=>{setId(e.target.value);setError(false)}} placeholder="RSL-26-1041"/></Field>
      {error && <p className="error" role="alert">{t('noMatch')}</p>}
      <Button type="submit"><Search size={17}/>{t('track')}</Button></form>
  </div>
}
const blank=()=>({description:'',location:'',landmark:'',contactPreference:'',details:'',files:[],category:'other',summary:''})
export function ComplaintForm() {
  const {t,i18n}=useTranslation()
  const {data,setData,setNotice}=useStore()
  const navigate=useNavigate()
  const [params]=useSearchParams()
  const draftId=params.get('draft')
  const [form,setForm]=useState(()=>data.drafts.find(d=>d.id===draftId)?.form || blank())
  const [stage,setStage]=useState('edit')
  const [error,setError]=useState('')
  const [voice,setVoice]=useState(params.get('voice')==='1')
  const update=(key,value)=>setForm(f=>({...f,[key]:value}))
  function review(e) {
    e.preventDefault()
    if(!form.description.trim() || !form.location.trim()) {setError('required');return}
    setForm(f=>{
      const category=suggestCategory(f.description)
      return {...f,summary:f.summarySource===f.description ? f.summary : summarize(f.description),
        summarySource:f.description,category,department:departments[category]}
    })
    setError('');setStage('review');window.scrollTo(0,0)
  }
  function saveDraft() {
    const id=draftId || crypto.randomUUID()
    setData(d=>({...d,drafts:[{id,form,at:new Date().toISOString()},...d.drafts.filter(x=>x.id!==id)]}))
    setNotice('saved');navigate('/drafts')
  }
  function confirm(e) {
    e.preventDefault()
    if(!form.summary.trim()) {setError('required');return}
    const c=newComplaint({...form,description:form.description.trim(),location:form.location.trim()},data.activePolicy)
    setData(d=>({...d,queue:[...d.queue,c],drafts:d.drafts.filter(x=>x.id!==draftId)}))
    setNotice('queued');navigate('/drafts')
  }
  function dictate() {
    const Recognition=window.SpeechRecognition || window.webkitSpeechRecognition
    if(!Recognition) {setError('voiceUnavailable');return}
    const recognition=new Recognition()
    recognition.lang={en:'en-IN',mr:'mr-IN',hi:'hi-IN'}[i18n.language]
    recognition.onstart=()=>setError('voiceListening')
    recognition.onresult=e=>{const words=e.results[0][0].transcript;setForm(f=>({...f,description:(f.description+' '+words).trim()}));setError('')}
    recognition.onerror=()=>setError('voiceFailed')
    recognition.onend=()=>setError(x=>x==='voiceListening'?'':x)
    try {recognition.start()} catch {setError('voiceFailed')}
  }
  async function filesChanged(e) {
    const files=Array.from(e.target.files || [])
    if(files.length>2 || files.some(f=>f.size>=1048576)) {setError('fileLimit');e.target.value='';return}
    try {
      const items=await Promise.all(files.map(saveAttachment))
      update('files',items);setError('')
    } catch {setError('storageError')}
  }
  return <div className="content-wrap narrow"><PageTitle eyebrow={t('citizen')} title={t(stage==='edit'?'file':'review')}/>
    <div className="progress-steps"><span className={stage==='edit'?'current':'done'}>01 · {t('step1')}</span><span className={stage==='review'?'current':''}>02 · {t('step2')}</span></div>
    {error && <div className="form-message" role="status">{t(error)}</div>}
    {stage==='edit' ? <form className="panel stack" onSubmit={review}>
      <div className="tabs"><button type="button" className={!voice?'selected':''} onClick={()=>setVoice(false)}><FileText size={16}/>{t('textOption')}</button>
        <button type="button" className={voice?'selected':''} onClick={()=>setVoice(true)}><Mic size={16}/>{t('voiceOption')}</button></div>
      {voice && <div className="voice-panel"><p>{t('voiceHelp')}</p><Button type="button" variant="secondary" onClick={dictate}><Mic size={17}/>{t('voiceOption')}</Button></div>}
      <Field label={t('description')}><textarea required rows="5" value={form.description} onChange={e=>update('description',e.target.value)} placeholder={t('descHint')}/></Field>
      <Field label={t('location')}><input required value={form.location} onChange={e=>update('location',e.target.value)} placeholder={t('locHint')}/></Field>
      {data.activePolicy>=2 && <Field label={t('landmarkField')}><input required value={form.landmark || ''} onChange={e=>update('landmark',e.target.value)}/></Field>}
      {data.activePolicy>=3 && <Field label={t('contactPreference')}><select required value={form.contactPreference || ''} onChange={e=>update('contactPreference',e.target.value)}>
        <option value="">{t('select')}</option>{['inApp','phoneContact','emailContact'].map(v=><option key={v} value={v}>{t(v)}</option>)}</select></Field>}
      <Field label={t('details')}><textarea rows="3" value={form.details} onChange={e=>update('details',e.target.value)} placeholder={t('detailsHint')}/></Field>
      <Field label={t('upload')} hint={t('fileLimit')}><input type="file" accept="image/*,.pdf" multiple onChange={filesChanged}/></Field>
      {form.files.map(f=><small key={f.name}><Upload size={14}/> {f.name}</small>)}
      <div className="button-row"><Button type="submit">{t('review')}<ArrowRight size={17}/></Button><Button type="button" variant="secondary" onClick={saveDraft}>{t('saveDraft')}</Button></div>
    </form> : <form className="panel stack" onSubmit={confirm}>
      <div className="demo-note">{t('simNote')}</div>
      <Field label={t('summary')}><textarea rows="5" value={form.summary} onChange={e=>update('summary',e.target.value)}/></Field>
      <Field label={t('category')}><select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value,department:departments[e.target.value]}))}>{categories.map(c=><option key={c} value={c}>{t(c)}</option>)}</select></Field>
      <Field label={t('department')}><select value={form.department || departments[form.category]} onChange={e=>update('department',e.target.value)}>{Object.values(departments).map(d=><option key={d} value={d}>{t(d)}</option>)}</select></Field>
      <div className="detail-line"><strong>{t('location')}</strong><span>{form.location}</span></div>
      {form.landmark && <div className="detail-line"><strong>{t('landmarkField')}</strong><span>{form.landmark}</span></div>}
      <div className="detail-line"><strong>{t('missing')}</strong><span>{t('checkLoc')}</span></div>
      <div className="button-row"><Button type="submit">{t('confirm')}<ArrowRight size={17}/></Button><Button type="button" variant="secondary" onClick={()=>setStage('edit')}><ArrowLeft size={17}/>{t('back')}</Button></div>
    </form>}
    <div className="demo-note"><ShieldCheck size={18}/>{t('demoNote')}</div>
  </div>
}
export function Drafts() {
  const {t,i18n}=useTranslation()
  const {data,setData,online,setNotice}=useStore()
  function sync() {
    if(!online) return
    setData(d=>({...d,complaints:[...d.queue,...d.complaints],queue:[]}))
    setNotice('synced')
  }
  return <div className="content-wrap narrow"><PageTitle eyebrow={t('citizen')} title={t('drafts')}/>
    <section className="panel stack"><h2>{t('draft')}</h2>
      {data.drafts.length ? data.drafts.map(d=><div className="detail-line" key={d.id}><span>{d.form.description || t('draft')}<small>{formatDate(d.at,i18n.language)}</small></span>
        <div className="button-row"><ActionLink to={'/complaints/new?draft='+d.id} variant="secondary">{t('resume')}</ActionLink>
          <Button variant="ghost" onClick={()=>setData(s=>({...s,drafts:s.drafts.filter(x=>x.id!==d.id)}))}>{t('remove')}</Button></div></div>) : <Empty/>}
    </section>
    <section className="panel stack"><h2>{t('queue')}</h2>
      {data.queue.length ? data.queue.map(c=><div className="detail-line" key={c.id}><span>{c.id}<small>{c.summary || c.description}</small></span><Badge value="pending"/></div>) : <p>{t('queueEmpty')}</p>}
      {!online && <p>{t('retryPending')}</p>}
      <Button disabled={!online || !data.queue.length} onClick={sync}><CheckCircle2 size={17}/>{t('sync')}</Button>
    </section>
  </div>
}
export function ComplaintDetail() {
  const {id}=useParams()
  const {t,i18n}=useTranslation()
  const {data,recordAction}=useStore()
  const c=data.complaints.find(x=>x.id===id)
  const [dialog,setDialog]=useState(false)
  const [reason,setReason]=useState('')
  const [error,setError]=useState(false)
  if(!c) return <div className="content-wrap narrow"><Empty/><ActionLink to="/complaints">{t('my')}</ActionLink></div>
  const pendingAction=c.status==='resolved'?'completeAction':c.status==='progress'?'fieldAction':'pendingAction'
  function dispute(e) {
    e.preventDefault()
    if(!reason.trim()) {setError(true);return}
    recordAction(c.id,'reopenEvent',{status:'disputed',disputeReason:reason},'citizen')
    setDialog(false);setReason('');setError(false)
  }
  return <div className="content-wrap narrow"><PageTitle eyebrow={c.id} title={t('detailsTitle')}><Badge value={c.status}/></PageTitle>
    <div className="panel stack"><h2>{description(c,t)}</h2><div className="detail-grid">
      {[[MapPin,'location',location(c,t)],[FileText,'department',t(c.department)],[Clock,'due',formatDate(c.due,i18n.language)],[ClipboardCheck,'action',t(pendingAction)]].map(([Icon,k,v])=><div className="detail-item" key={k}><Icon size={18}/><div><small>{t(k)}</small><strong>{v}</strong></div></div>)}
    </div><div className="detail-line"><strong>{t('sla')}</strong><span>{formatDate(c.due,i18n.language)}</span></div>
      <div className="detail-line"><strong>{t('delay')}</strong><span>{t(new Date(c.due)<new Date()&&c.status!=='resolved'?'delayPending':'noDelay')}</span></div>
      <div className="detail-line"><strong>{t('handoff')}</strong><span>{t(c.department)}</span></div>
      {c.landmark && <div className="detail-line"><strong>{t('landmarkField')}</strong><span>{c.landmark}</span></div>}
      {(c.handoffs||[]).map((h,i)=><div className="detail-line" key={i}><span>{t(h.from)} → {t(h.to)}</span><span>{formatDate(h.at,i18n.language)}</span></div>)}
      {c.disputeReason && <div className="detail-line"><strong>{t('reason')}</strong><span>{c.disputeReason}</span></div>}
    </div>
    <div className="panel stack"><h2>{t('timeline')}</h2><Timeline record={c}/></div>
    {(c.status==='resolved'||c.status==='disputed') && <div className="panel stack"><h2>{t('resolution')}</h2><p>{t('resolutionText')}</p>
      <div className="button-row">{c.status==='resolved' && <Button onClick={()=>recordAction(c.id,'confirmEvent',{citizenConfirmed:true},'citizen')} disabled={c.citizenConfirmed}><CheckCircle2 size={17}/>{t('satisfied')}</Button>}
        <Button variant="secondary" onClick={()=>setDialog(true)}>{t(c.status==='disputed'?'reopen':'dispute')}</Button></div></div>}
    {dialog && <Modal title={t('dispute')} onClose={()=>setDialog(false)}><form className="stack" onSubmit={dispute}>
      <Field label={t('reason')}><textarea rows="4" value={reason} onChange={e=>setReason(e.target.value)}/></Field>
      {error && <p className="error">{t('enterReason')}</p>}<Button type="submit">{t('reopen')}</Button></form></Modal>}
    <Link className="text-link" to="/complaints"><ArrowLeft size={16}/>{t('my')}</Link>
  </div>
}
