import { createContext, useContext, useEffect, useState } from 'react'
import { loadData, saveData, addEvent } from './services/data'

const Context = createContext(null)
export function Store({ children }) {
  const [data, setData] = useState(loadData)
  const [notice, setNotice] = useState('')
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => { saveData(data) }, [data])
  useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => { window.removeEventListener('online', update); window.removeEventListener('offline', update) }
  }, [])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 5000)
    return () => clearTimeout(timer)
  }, [notice])
  function changeCase(id, transform, event = '') {
    setData(d => ({
      ...d, complaints:d.complaints.map(c => c.id === id ? transform(c) : c),
      audit:event ? [{type:event, id, at:new Date().toISOString()}, ...d.audit] : d.audit,
    }))
  }
  function recordAction(id, type, changes = {}, actor = 'demoOfficer') {
    changeCase(id, c => ({...addEvent(c, type, actor, changes.reviewNote || changes.escalationNote || changes.disputeReason || ''), ...changes}), type)
    setNotice('updated')
  }
  return <Context.Provider value={{data,setData,notice,setNotice,online,changeCase,recordAction}}>{children}</Context.Provider>
}
export const useStore = () => useContext(Context)
