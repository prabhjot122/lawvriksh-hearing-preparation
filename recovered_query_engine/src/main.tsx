import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Archive, Bell, BookOpen, ChevronDown, ChevronRight, FolderKanban,
  Home, MessageCircleMore, MoreHorizontal, PanelLeftClose, Plus,
  SendHorizontal, SquarePen, UserRound, Mic, Paperclip, FolderOpen, BriefcaseBusiness, LoaderCircle,
  Check, Copy, RotateCcw,
} from 'lucide-react'
import './style.css'

const navItems = [
  { label: 'Homepage', icon: Home },
  { label: 'Matter Management', icon: FolderKanban },
  { label: 'Personal Database', icon: Archive },
  { label: 'Note Taker', icon: SquarePen },
  { label: 'Review Queue', icon: BookOpen },
]

function App() {
  const [active, setActive] = useState('Homepage')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [input, setInput] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [matterOpen, setMatterOpen] = useState(false)
  const [selectedMatter, setSelectedMatter] = useState('')
  const [submittedMessage, setSubmittedMessage] = useState('')
  const [thinkingStep, setThinkingStep] = useState(0)
  const [hasResponse, setHasResponse] = useState(false)
  const attachmentMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const closeMenu = (event: MouseEvent) => {
      if (attachmentMenuRef.current && !attachmentMenuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
        setMatterOpen(false)
      }
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { setMenuOpen(false); setMatterOpen(false) }
    }
    document.addEventListener('mousedown', closeMenu)
    document.addEventListener('keydown', closeOnEscape)
    return () => { document.removeEventListener('mousedown', closeMenu); document.removeEventListener('keydown', closeOnEscape) }
  }, [])

  const submit = () => {
    const message = input.trim()
    if (!message) return
    setSubmittedMessage(message)
    setInput('')
    setMenuOpen(false)
    setHasResponse(false)
    setThinkingStep(1)
    window.setTimeout(() => setThinkingStep(2), 550)
    window.setTimeout(() => setThinkingStep(3), 1300)
    window.setTimeout(() => { setThinkingStep(0); setHasResponse(true) }, 2250)
  }

  return (
    <div className={sidebarOpen ? 'app-shell' : 'app-shell collapsed'}>
      <aside className="sidebar">
        <div className="brand-row">
          <div className="brand-mark"><span>LV</span></div>
          <span className="brand-name">LawVriksh</span>
          <button className="icon-button collapse" onClick={() => setSidebarOpen(false)} aria-label="Collapse sidebar"><PanelLeftClose size={18} /></button>
        </div>

        <button className="new-chat"><Plus size={18} /> <span>New chat</span><kbd>âŒ˜ K</kbd></button>

        <nav aria-label="Main navigation">
          <p className="nav-label">WORKSPACE</p>
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-item ${active === label ? 'active' : ''}`} onClick={() => setActive(label)}>
              <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="recent-title"><span>RECENT</span><MoreHorizontal size={16} /></div>
          <button className="recent-item"><MessageCircleMore size={16} /><span>New chat</span></button>
          <div className="profile"><div className="avatar">PJ</div><div><strong>Prabhjot Jaswal</strong><span>LawVriksh</span></div><ChevronDown size={16} /></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          {!sidebarOpen && <button className="icon-button" onClick={() => setSidebarOpen(true)} aria-label="Open sidebar"><PanelLeftClose className="flip" size={19} /></button>}
          <div className="crumb"><PanelLeftClose className="thread-icon" size={18} /><strong>{submittedMessage ? `User inquiry about '${submittedMessage}'` : active === 'Homepage' ? 'New Chat' : active}</strong></div>
          <div className="top-actions"><button className="help">Help</button><button className="icon-button notification" aria-label="Notifications"><Bell size={19} /></button><div className="avatar small">PJ</div></div>
        </header>

        <section className={`chat-page ${submittedMessage ? 'has-messages' : 'is-empty'}`}>
          {!submittedMessage && <div className="starter">
            <h1>How can I help you today?</h1>
          </div>}
          {submittedMessage && <div className="conversation">
            <div className="user-message">{submittedMessage}</div>
            {!hasResponse && <div className="thinking"><LoaderCircle size={17} className="spinner" /><div><strong>{thinkingStep === 1 ? 'Understanding your request' : thinkingStep === 2 ? 'Reviewing relevant details' : 'Preparing a response'}</strong><span>{thinkingStep === 1 ? 'Connecting your query to the workspace' : thinkingStep === 2 ? 'Looking for key legal considerations' : 'Organizing a clear next step'}</span></div></div>}
            {hasResponse && <div className="assistant-message"><p>Here is a preliminary view based on your request.</p><p>I would start by reviewing the facts, relevant documents, and the applicable timeline before drawing a conclusion.</p><h3>Key points to consider</h3><ul><li>Confirm the parties, obligations, and any critical dates.</li><li>Identify inconsistencies or missing supporting documents.</li><li>Record the next action and assign an owner for follow-up.</li></ul><div className="message-actions"><button><Copy size={16} /></button><button><RotateCcw size={16} /></button><span>Just now</span></div></div>}
          </div>}
          <div className="prompt-area">
            <div className="composer-wrap" ref={attachmentMenuRef}>
              {menuOpen && <div className="attachment-menu" role="menu">
                <button onClick={() => { setSelectedMatter('Files ready to attach'); setMenuOpen(false) }}><Paperclip size={16} /><span>Add files</span></button>
                <button onClick={() => setMatterOpen(!matterOpen)}><FolderOpen size={16} /><span>Select a matter</span><ChevronRight size={15} /></button>
                {matterOpen && <div className="matter-list">{['Sharma v. Union of India', 'Mehta Industries â€” Contract Review', 'Kaur Estate Matter'].map(matter => <button key={matter} onClick={() => { setSelectedMatter(matter); setMenuOpen(false); setMatterOpen(false) }}><Check size={15} className={selectedMatter === matter ? '' : 'hidden-check'} />{matter}</button>)}</div>}
              </div>}
              <div className="composer"><textarea value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submit() } }} aria-label="Message LawVriksh" placeholder="Send a message... (@ to mention, / for commands)" rows={2} /><div className="composer-footer"><div className="composer-left"><button className="attach" onClick={() => setMenuOpen(!menuOpen)} aria-label="Add files or select a matter"><Plus size={19} /></button>{selectedMatter && <span className="matter-chip"><BriefcaseBusiness size={13} />{selectedMatter}</span>}</div><div className="composer-right"><button className="attach" aria-label="Voice input"><Mic size={18} /></button><button className="send" onClick={submit} aria-label="Send message"><SendHorizontal size={18} /></button></div></div></div>
            </div>
            {!submittedMessage && <div className="quick-actions">
              <button onClick={() => setInput('Summarize all my matters')}>Summarize all my matters</button><button onClick={() => setInput('What are the red flags in my cases?')}>What are the red flags in my cases?</button><button onClick={() => setInput('Prepare a case status update')}>Prepare a case status update</button><button onClick={() => setInput('What should I prioritize today?')}>What should I prioritize today?</button>
            </div>}
          </div>
          <div className="privacy-note"><UserRound size={14} /> LawVriksh can make mistakes. Check important info.</div>
        </section>
      </main>
    </div>
  )
}

createRoot(document.getElementById('app')!).render(<StrictMode><App /></StrictMode>)
