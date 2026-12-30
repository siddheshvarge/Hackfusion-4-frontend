import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { UserRound, ClipboardList, ArrowRight } from 'lucide-react'
import { Brand, LanguageSelect } from './components'
import { CityIllustration } from './Illustrations'

export function PortalEntry() {
  const {t}=useTranslation()
  const choices=[
    {role:'citizen',desc:'citizenEntryDesc',to:'/citizen',Icon:UserRound},
    {role:'officer',desc:'officerEntryDesc',to:'/officer',Icon:ClipboardList},
  ]
  return <>
    <header className="citizen-header"><div className="header-inner"><Brand/><LanguageSelect/></div></header>
    <main className="entry-main">
      <div className="entry-panel">
        <div className="entry-intro">
          <div className="eyebrow"><span className="eyebrow-line"/>{t('service')}</div>
          <h1>{t('portalEntry')}</h1>
          <p>{t('entryPrompt')}</p>
          <CityIllustration/>
        </div>
        <section className="entry-choices" aria-label={t('choosePortal')}>
          <h2>{t('choosePortal')}</h2>
          {choices.map(({role,desc,to,Icon})=><Link className="entry-choice" key={role} to={to}>
            <span className="step-icon"><Icon size={23}/></span>
            <span className="entry-choice-text"><strong>{t(role)}</strong><small>{t(desc)}</small></span>
            <ArrowRight size={19}/>
          </Link>)}
          <p className="entry-note">{t('entryDemoNote')}</p>
        </section>
      </div>
    </main>
  </>
}
