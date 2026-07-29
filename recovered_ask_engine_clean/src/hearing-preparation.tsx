import { useEffect, useMemo, useRef, useState } from "react"
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bold,
  Check,
  ChevronDown,
  ChevronRight,
  Circle,
  FileCheck2,
  FileQuestion,
  FileText,
  GripVertical,
  Heading2,
  Highlighter,
  Italic,
  List,
  MessageSquareText,
  Mic,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Quote,
  Settings2,
  ShieldAlert,
  Sparkles,
  Upload,
  X,
} from "lucide-react"

type Scenario = "A" | "B" | "C" | "D"
type Phase = "timeline" | "scenario" | "brief"

type Hearing = {
  date: string
  day: string
  stage: string
  purpose: string
  court: string
  order: string
  outcome: string
  next?: boolean
}

const hearings: Hearing[] = [
  {
    date: "12 AUG",
    day: "2026 · WED",
    stage: "Interim application",
    purpose: "Arguments on interim protection",
    court: "Delhi High Court · Courtroom 18",
    order: "Previous order not verified",
    outcome: "Preparation not started",
    next: true,
  },
  {
    date: "18 JUL",
    day: "2026 · SAT",
    stage: "Notice & reply",
    purpose: "Reply from respondent and continuation of protection",
    court: "Delhi High Court · Courtroom 18",
    order: "Order available",
    outcome: "Reply directed · Protection continued",
  },
  {
    date: "02 JUL",
    day: "2026 · THU",
    stage: "First listing",
    purpose: "Urgent interim protection",
    court: "Delhi High Court · Courtroom 18",
    order: "Order verified",
    outcome: "Notice issued · Ad-interim protection granted",
  },
  {
    date: "27 JUN",
    day: "2026 · SAT",
    stage: "Mentioning",
    purpose: "Request for urgent listing",
    court: "Delhi High Court · Courtroom 3",
    order: "No written order",
    outcome: "Matter listed for 2 July",
  },
]

const tocItems = [
  ["hearing-header", "Hearing header"],
  ["preparation-verdict", "Preparation verdict"],
  ["why-listed", "Why the matter is listed"],
  ["case-snapshot", "Case snapshot"],
  ["previous-order", "Previous order"],
  ["preparation-checklist", "Preparation checklist"],
  ["exact-request", "Today’s exact request"],
  ["expected-opposition", "Expected opposition"],
  ["weak-points", "Weak points"],
  ["likely-questions", "Likely questions"],
] as const

const checklistGroups = [
  {
    title: "Court-directed",
    items: [
      "Review respondent’s reply",
      "Keep the termination notice ready",
      "Confirm interim protection is still active",
    ],
  },
  {
    title: "Hearing preparation",
    items: [
      "Finalise the interim-relief arguments",
      "Prepare a response to the delay objection",
      "Link supporting documents and page numbers",
    ],
  },
  {
    title: "Before court",
    items: ["Confirm instructions with the client", "Keep the original notice available"],
  },
]

const documentGroups = [
  {
    title: "Ready",
    tone: "ready",
    files: [
      ["Order · 18 Jul 2026", "Verified · 6 pages"],
      ["Respondent reply", "Filed 24 Jul · 42 pages"],
      ["Termination notice", "16 Jul · Page 12 pinned"],
      ["Interim application", "IA 1842/2026 · Indexed"],
      ["Petition", "Filed · 68 pages"],
      ["Client instructions", "Confirmed 29 Jul"],
      ["List of dates", "Updated today"],
      ["Case law bundle", "7 authorities"],
    ],
  },
  {
    title: "Needs review",
    tone: "review",
    files: [
      ["Settlement emails", "Page numbers missing"],
      ["Delay response note", "Supporting record unlinked"],
    ],
  },
  {
    title: "Missing",
    tone: "missing",
    files: [["Original termination notice", "Mandatory in court"]],
  },
]

function IconButton({
  label,
  children,
  onClick,
  className = "",
}: {
  label: string
  children: React.ReactNode
  onClick?: () => void
  className?: string
}) {
  return (
    <button className={`icon-button ${className}`} type="button" aria-label={label} title={label} onClick={onClick}>
      {children}
    </button>
  )
}

function TimelineCard({ hearing, index, onStart }: { hearing: Hearing; index: number; onStart: () => void }) {
  return (
    <article className={`hearing-card ${hearing.next ? "is-next" : ""}`} style={{ "--card-index": index } as React.CSSProperties}>
      <div className="timeline-node" aria-hidden="true"><span /></div>
      <div className="hearing-date">
        <strong>{hearing.date}</strong>
        <span>{hearing.day}</span>
      </div>
      <div className="hearing-body">
        <div className="hearing-card-topline">
          <span className={`hearing-kind ${hearing.next ? "next" : ""}`}>{hearing.next ? "Next hearing" : "Previous hearing"}</span>
          <span className="court-label">{hearing.court}</span>
        </div>
        <h2>{hearing.stage}</h2>
        <p>{hearing.purpose}</p>
        <div className="hearing-facts">
          <div><span>{hearing.next ? "Prep status" : "Outcome"}</span><strong>{hearing.outcome}</strong></div>
          <div><span>Order status</span><strong>{hearing.order}</strong></div>
        </div>
        {hearing.next && (
          <div className="next-actions">
            <button className="primary-button" type="button" onClick={onStart}>
              Start preparation <ArrowRight size={16} />
            </button>
            <span><AlertCircle size={14} /> Previous order needs attention</span>
          </div>
        )}
      </div>
    </article>
  )
}

function HearingTimeline({ onStart }: { onStart: () => void }) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const node = scrollRef.current
    if (!node) return
    const handleScroll = () => {
      const max = node.scrollHeight - node.clientHeight
      setScrollProgress(max > 0 ? node.scrollTop / max : 0)
    }
    node.addEventListener("scroll", handleScroll, { passive: true })
    return () => node.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <main className="timeline-page">
      <div className="timeline-heading">
        <div>
          <span className="eyebrow">ARB.P. 428/2026</span>
          <h1>Hearing chronology</h1>
          <p>Prepare the next appearance with every prior direction in view.</p>
        </div>
        <div className="timeline-count"><strong>04</strong><span>hearings on record</span></div>
      </div>
      <div className="timeline-scroll" ref={scrollRef}>
        <div className="timeline-progress" aria-hidden="true">
          <span style={{ height: `${Math.max(12, scrollProgress * 100)}%` }} />
        </div>
        <div className="timeline-cards">
          {hearings.map((hearing, index) => (
            <TimelineCard key={`${hearing.date}-${index}`} hearing={hearing} index={index} onStart={onStart} />
          ))}
          <div className="timeline-end"><Circle size={8} fill="currentColor" /> Matter filed · 25 June 2026</div>
        </div>
      </div>
    </main>
  )
}

function CompactTimeline({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <aside className={`compact-timeline ${collapsed ? "collapsed" : ""}`} aria-label="Hearing chronology">
      <div className="compact-head">
        {!collapsed && <div><span>Chronology</span><strong>4 hearings</strong></div>}
        <IconButton label={collapsed ? "Expand timeline" : "Collapse timeline"} onClick={onToggle}>
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
        </IconButton>
      </div>
      <div className="compact-list">
        {hearings.map((hearing, index) => (
          <button className={`compact-hearing ${index === 0 ? "active" : ""}`} type="button" key={hearing.date}>
            <span className="compact-dot" />
            {!collapsed && <><time>{hearing.date.replace(" ", " · ")}</time><strong>{hearing.stage}</strong><small>{hearing.purpose}</small></>}
          </button>
        ))}
      </div>
      {!collapsed && <button className="view-full-timeline" type="button">View full chronology <ArrowRight size={13} /></button>}
    </aside>
  )
}

function ScenarioPanel({
  scenario,
  onReview,
}: {
  scenario: Scenario
  onReview: () => void
}) {
  const [manualMode, setManualMode] = useState(false)
  const [manualText, setManualText] = useState("")
  const [selectedCandidate, setSelectedCandidate] = useState<number | null>(null)

  useEffect(() => {
    setManualMode(false)
    setManualText("")
    setSelectedCandidate(null)
  }, [scenario])

  if (scenario === "A") {
    return (
      <section className="scenario-stage">
        <div className="scenario-card exact-found">
          <span className="scenario-icon success"><FileCheck2 size={20} /></span>
          <div>
            <span className="eyebrow">Verified automatically</span>
            <h1>Previous order found</h1>
            <p>Signed order dated <strong>18 July 2026</strong> matches the previous hearing.</p>
          </div>
          <div className="extraction-state"><Sparkles size={15} /> Extracting directions and next-hearing details…</div>
          <button className="primary-button" type="button" onClick={onReview}>Review extracted details <ArrowRight size={16} /></button>
        </div>
      </section>
    )
  }

  if (scenario === "B") {
    return (
      <section className="scenario-stage">
        <div className="scenario-card likely-found">
          <span className="scenario-icon warning"><FileQuestion size={20} /></span>
          <div>
            <span className="eyebrow">Match needs confirmation</span>
            <h1>We found a likely previous order</h1>
            <p>It appears to match the 18 July hearing, but the case number is partly obscured.</p>
          </div>
          <div className="document-preview-card">
            <div className="pdf-mini"><span>ORDER</span><strong>18</strong><small>JUL 2026</small></div>
            <div>
              <strong>Order_18-07-2026_signed.pdf</strong>
              <span>Order · 6 pages · Code: DHC/ARB/0718</span>
              <blockquote>“Interim protection shall continue until the next date of hearing…”</blockquote>
              <p><Sparkles size={13} /> Same parties, court, hearing date, and interim application.</p>
            </div>
          </div>
          <div className="scenario-actions">
            <button className="primary-button" type="button" onClick={onReview}>Use this order</button>
            <button className="secondary-button" type="button">Choose another uploaded order</button>
            <button className="text-button" type="button">Enter outcome manually</button>
          </div>
        </div>
      </section>
    )
  }

  if (scenario === "C") {
    const candidates = [
      {
        date: "18 Jul 2026",
        quote: "Interim protection shall continue until the next date…",
        judge: "Hon’ble Ms Justice R. Malhotra",
        line: "ARB.P. 428/2026 — Arora v. Meridian Estates",
        reason: "Exact party names, court, and previous hearing date",
      },
      {
        date: "17 Jul 2026",
        quote: "Reply be filed within a period of two weeks…",
        judge: "Judge not available",
        line: "I.A. 1842/2026 in ARB.P. 428/2026",
        reason: "Same application number and matching direction",
      },
      {
        date: "18 Jul 2026",
        quote: "List for arguments on the interim application…",
        judge: "Hon’ble Mr Justice A. Sethi",
        line: "Arora Trading Co. v. Meridian Developers",
        reason: "Similar parties and same listing purpose",
      },
    ]
    return (
      <section className="scenario-stage candidates-stage">
        <div className="scenario-copy">
          <span className="scenario-icon neutral"><FileQuestion size={20} /></span>
          <div><span className="eyebrow">Selection required</span><h1>Which is the previous order?</h1><p>Three documents could match. Compare only the identifying details before opening one.</p></div>
        </div>
        <div className="candidate-grid">
          {candidates.map((candidate, index) => (
            <button
              className={`candidate-card ${selectedCandidate === index ? "selected" : ""}`}
              type="button"
              key={`${candidate.date}-${index}`}
              onClick={() => setSelectedCandidate(index)}
              onDoubleClick={onReview}
            >
              <span className="candidate-select">{selectedCandidate === index ? <Check size={13} /> : index + 1}</span>
              <time>{candidate.date}</time>
              <blockquote>{candidate.quote}</blockquote>
              <dl>
                <div><dt>Judge</dt><dd>{candidate.judge}</dd></div>
                <div><dt>First relevant line</dt><dd>{candidate.line}</dd></div>
                <div><dt>Why it matches</dt><dd>{candidate.reason}</dd></div>
              </dl>
            </button>
          ))}
        </div>
        <div className="candidate-footer">
          <span>{selectedCandidate === null ? "Select one order to continue" : `Order ${selectedCandidate + 1} selected`}</span>
          <button className="primary-button" type="button" disabled={selectedCandidate === null} onClick={onReview}>
            Use selected order <ArrowRight size={15} />
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="scenario-stage">
      <div className="scenario-card no-order">
        <span className="scenario-icon neutral"><FileQuestion size={20} /></span>
        <div>
          <span className="eyebrow">Previous outcome required</span>
          <h1>No previous order was found</h1>
          <p>Add the order if you have it. Otherwise, describe what happened at the hearing.</p>
        </div>
        {!manualMode ? (
          <div className="empty-options">
            <button className="upload-option" type="button">
              <span><Upload size={19} /></span>
              <div><strong>Upload previous order</strong><small>Recommended · PDF or DOCX</small></div>
              <ArrowRight size={16} />
            </button>
            <button className="manual-option" type="button" onClick={() => setManualMode(true)}>
              <span><MessageSquareText size={19} /></span>
              <div><strong>Describe what happened</strong><small>Type or dictate the outcome</small></div>
              <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <div className="manual-entry">
            <div className="manual-entry-head">
              <div><strong>Describe the previous hearing</strong><span>Include what the court decided and any deadlines.</span></div>
              <IconButton label="Close manual entry" onClick={() => setManualMode(false)}><X size={16} /></IconButton>
            </div>
            <textarea
              autoFocus
              value={manualText}
              onChange={(event) => setManualText(event.target.value)}
              placeholder="For example: The court continued interim protection, directed the respondent to file its reply within two weeks, and listed the application for arguments…"
            />
            <div><button className="dictate-button" type="button"><Mic size={15} /> Dictate</button><button className="primary-button" type="button" disabled={!manualText.trim()} onClick={onReview}>Review details <ArrowRight size={15} /></button></div>
          </div>
        )}
      </div>
    </section>
  )
}

function DemoControl({
  open,
  scenario,
  onScenario,
  onClose,
  onOpen,
}: {
  open: boolean
  scenario: Scenario
  onScenario: (value: Scenario) => void
  onClose: () => void
  onOpen: () => void
}) {
  if (!open) {
    return (
      <button className="demo-control-reopen" type="button" onClick={onOpen}>
        <Settings2 size={16} /><span>Demo modes</span><kbd>Ctrl ⇧ H</kbd>
      </button>
    )
  }
  const labels: Record<Scenario, string> = { A: "Exact", B: "Likely", C: "Multiple", D: "None" }
  return (
    <aside className="demo-control" aria-label="Demo control panel">
      <div className="demo-control-head">
        <div><span>Demo control</span><strong>Previous order match</strong></div>
        <IconButton label="Hide demo control" onClick={onClose}><X size={15} /></IconButton>
      </div>
      <div className="scenario-switch">
        {(["A", "B", "C", "D"] as Scenario[]).map((item) => (
          <button className={scenario === item ? "active" : ""} type="button" onClick={() => onScenario(item)} key={item}>
            <span>{item}</span><small>{labels[item]}</small>
          </button>
        ))}
      </div>
      <div className="control-hint"><kbd>Ctrl</kbd><kbd>⇧</kbd><kbd>H</kbd><span>hide / show</span></div>
    </aside>
  )
}

function ReviewDialog({ onClose, onConfirm }: { onClose: () => void; onConfirm: () => void }) {
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="review-dialog" role="dialog" aria-modal="true" aria-labelledby="review-title">
        <header>
          <div><span className="eyebrow">One review · 12 fields</span><h1 id="review-title">Confirm the previous outcome</h1><p>This confirmation also approves the next hearing stage and exact purpose.</p></div>
          <IconButton label="Close review" onClick={onClose}><X size={18} /></IconButton>
        </header>
        <div className="review-scroll">
          <div className="review-group">
            <div className="review-group-title"><span>01</span><div><strong>Previous hearing</strong><small>What happened on 18 July</small></div></div>
            <div className="field-grid">
              <label><span>Hearing date</span><input defaultValue="18 July 2026" /></label>
              <label><span>Source</span><select defaultValue="order"><option value="order">Signed order</option><option>Manual source</option></select></label>
              <label className="wide"><span>What happened</span><textarea defaultValue="The respondent filed an appearance. The court considered continuation of interim protection and time for the reply." /></label>
              <label className="wide"><span>What the court decided</span><textarea defaultValue="The respondent was directed to file a reply within two weeks. Interim protection was continued until the next hearing." /></label>
            </div>
            <details>
              <summary><ChevronRight size={14} /> Court directions and deadlines <span>5 details</span></summary>
              <div className="details-grid">
                <label><span>Our side</span><input defaultValue="Review reply and prepare arguments" /></label>
                <label><span>Opposing side</span><input defaultValue="File reply within two weeks" /></label>
                <label><span>Required filing / attendance</span><input defaultValue="Respondent’s reply" /></label>
                <label><span>Deadline</span><input defaultValue="1 August 2026" /></label>
                <label><span>Interim-relief status</span><input defaultValue="Continued until next hearing" /></label>
              </div>
            </details>
          </div>
          <div className="review-group next-review-group">
            <div className="review-group-title"><span>02</span><div><strong>Upcoming hearing</strong><small>Inferred from the verified outcome</small></div></div>
            <div className="field-grid">
              <label><span>Next date</span><input defaultValue="12 August 2026" /></label>
              <label><span>Inferred hearing stage</span><input defaultValue="Interim application" /></label>
              <label className="wide"><span>Inferred exact purpose</span><input defaultValue="Arguments on continuation of interim protection" /></label>
              <div className="inference-note wide"><Sparkles size={15} /><div><strong>Why this was inferred</strong><p>The order continues protection and expressly lists the pending interim application for arguments.</p></div></div>
            </div>
          </div>
        </div>
        <footer>
          <div className="secondary-actions"><button type="button">Edit details</button><button type="button">Replace order</button><button type="button">Choose another document</button></div>
          <button className="primary-button confirm-button" type="button" onClick={onConfirm}><Check size={16} /> Confirm and prepare hearing</button>
        </footer>
      </section>
    </div>
  )
}

function EditorToolbar() {
  const format = (command: string, value?: string) => {
    document.execCommand(command, false, value)
  }
  return (
    <div className="editor-toolbar" aria-label="Formatting toolbar">
      <div>
        <button type="button" onMouseDown={(event) => { event.preventDefault(); format("formatBlock", "h2") }} title="Heading"><Heading2 size={16} /><span>Heading 2</span><ChevronDown size={12} /></button>
        <span className="toolbar-separator" />
        <IconButton label="Bold" onClick={() => format("bold")}><Bold size={15} /></IconButton>
        <IconButton label="Italic" onClick={() => format("italic")}><Italic size={15} /></IconButton>
        <IconButton label="Highlight" onClick={() => format("hiliteColor", "#f5e5a8")}><Highlighter size={15} /></IconButton>
        <span className="toolbar-separator" />
        <IconButton label="Bulleted list" onClick={() => format("insertUnorderedList")}><List size={16} /></IconButton>
        <IconButton label="Quote" onClick={() => format("formatBlock", "blockquote")}><Quote size={15} /></IconButton>
      </div>
      <div><span className="editor-save"><Check size={13} /> All changes saved</span><IconButton label="Editor options"><MoreHorizontal size={17} /></IconButton></div>
    </div>
  )
}

function TableOfContents({ active }: { active: string }) {
  return (
    <nav className="contents-rail" aria-label="Hearing brief contents">
      <div className="contents-title"><span>Brief contents</span><small>Jump to section</small></div>
      {tocItems.map(([id, label], index) => (
        <a className={active === id ? "active" : ""} href={`#${id}`} key={id}>
          <span className="toc-mark" style={{ width: `${12 + ((index * 7) % 16)}px` }} />
          <span className="toc-label">{label}</span>
        </a>
      ))}
    </nav>
  )
}

function Editable({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`editable ${className}`} contentEditable suppressContentEditableWarning>{children}</div>
}

function PreparationChecklist() {
  const [checked, setChecked] = useState<Set<string>>(() => new Set([
    "Review respondent’s reply",
    "Keep the termination notice ready",
    "Confirm interim protection is still active",
    "Confirm instructions with the client",
  ]))
  const toggle = (item: string) => {
    setChecked((current) => {
      const next = new Set(current)
      if (next.has(item)) next.delete(item)
      else next.add(item)
      return next
    })
  }
  return (
    <div className="checklist">
      {checklistGroups.map((group) => (
        <div className="checklist-group" key={group.title}>
          <strong>{group.title}</strong>
          {group.items.map((item) => (
            <label key={item}>
              <input type="checkbox" checked={checked.has(item)} onChange={() => toggle(item)} />
              <span className="custom-check">{checked.has(item) && <Check size={12} />}</span>
              <span>{item}</span>
              {item === "Link supporting documents and page numbers" && <small>Needs review</small>}
            </label>
          ))}
        </div>
      ))}
      <div className="checklist-progress">
        <div><span style={{ width: `${(checked.size / 8) * 100}%` }} /></div>
        <strong>{checked.size} of 8 completed</strong><span>· 1 item needs review</span>
      </div>
    </div>
  )
}

function BriefSection({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string
  eyebrow: string
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="brief-section" id={id}>
      <button className="block-grip" type="button" aria-label={`Move ${title} section`}><GripVertical size={15} /></button>
      <div className="section-kicker">{eyebrow}</div>
      <h2>{title}</h2>
      {children}
    </section>
  )
}

function BriefEditor({ activeSection, onActiveSection }: { activeSection: string; onActiveSection: (id: string) => void }) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    const sections = Array.from(root.querySelectorAll<HTMLElement>(".brief-section"))
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target.id) onActiveSection(visible[0].target.id)
      },
      { root, rootMargin: "-5% 0px -72% 0px", threshold: [0, 0.2] },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [onActiveSection])

  return (
    <div className="editor-frame">
      <EditorToolbar />
      <TableOfContents active={activeSection} />
      <div className="brief-scroll" ref={scrollRef}>
        <article className="brief-paper">
          <BriefSection id="hearing-header" eyebrow="Hearing brief" title="Arora v. Meridian Estates Pvt. Ltd.">
            <div className="brief-title-row">
              <div><span className="case-number">ARB.P. 428/2026</span><p>Interim application · Petitioner’s side</p></div>
              <div className="brief-header-chips">
                <span className="header-verdict"><AlertCircle size={12} /> Partially complete</span>
                <span className="version-chip">Version 3</span>
              </div>
            </div>
            <div className="hearing-meta-grid">
              <div><span>Hearing date</span><strong>12 August 2026</strong></div>
              <div><span>Court & courtroom</span><strong>Delhi High Court · 18</strong></div>
              <div><span>Judge</span><strong>Hon’ble Ms Justice R. Malhotra</strong></div>
              <div><span>Current stage</span><strong>Interim application</strong></div>
              <div><span>Exact purpose</span><strong>Arguments on interim protection</strong></div>
              <div><span>Last hearing</span><strong>18 July 2026</strong></div>
              <div><span>Source</span><strong>Uploaded signed order</strong></div>
              <div><span>Lawyer review</span><strong className="review-state">In review</strong></div>
            </div>
            <div className="header-readiness-line">
              <ShieldAlert size={14} />
              <strong>1 blocker · 2 review items</strong>
              <span>Mandatory original document is missing. Two arguments need review.</span>
            </div>
            <button className="edit-hearing-link" type="button">Edit stage or purpose</button>
          </BriefSection>

          <BriefSection id="preparation-verdict" eyebrow="Readiness" title="Preparation verdict">
            <div className="verdict-box">
              <div className="verdict-main"><span className="partial-chip"><AlertCircle size={14} /> Partially complete</span><p>Previous hearing outcome was entered manually. Two arguments do not yet have supporting documents.</p></div>
              <div className="verdict-next"><strong>Next</strong><span>Review arguments and attach supporting records.</span></div>
            </div>
          </BriefSection>

          <BriefSection id="why-listed" eyebrow="Hearing snapshot" title="Why the matter is listed today">
            <Editable className="lead-copy">
              <p>The respondent was directed to file its reply, and <mark>interim protection was continued</mark>. The matter is now listed for arguments on the interim application.</p>
            </Editable>
          </BriefSection>

          <BriefSection id="case-snapshot" eyebrow="Current position" title="Case snapshot">
            <div className="snapshot-grid">
              <div><span>Current position</span><Editable><p>Interim application pending. Interim protection continues until the next hearing.</p></Editable></div>
              <div><span>Case in brief</span><Editable><p>The petitioner challenges termination of the agreement and seeks protection against dispossession.</p></Editable></div>
              <div><span>Today’s objective</span><Editable><p>Continue interim protection and hear the pending application.</p></Editable></div>
              <div><span>Recent update</span><Editable><p>Respondent filed a reply on 24 July.</p></Editable></div>
            </div>
          </BriefSection>

          <BriefSection id="previous-order" eyebrow="Verified source" title="Previous order">
            <div className="order-callout">
              <div className="order-date"><strong>18</strong><span>JUL<br />2026</span></div>
              <div>
                <h3>Order dated 18 July 2026</h3>
                <Editable><p>The respondent was directed to file a reply within two weeks. Interim protection was continued. The matter was listed for arguments.</p></Editable>
                <div className="pending-row"><strong>Pending</strong><span>Review respondent’s reply</span><span>Prepare interim-relief arguments</span></div>
                <div className="order-actions"><button type="button"><FileText size={14} /> Open order</button><details><summary>View details <ChevronDown size={13} /></summary><p>Directions, deadlines, court details, and full chronology are available in the source record.</p></details></div>
              </div>
            </div>
          </BriefSection>

          <BriefSection id="preparation-checklist" eyebrow="8 tasks" title="Preparation checklist">
            <PreparationChecklist />
          </BriefSection>

          <BriefSection id="exact-request" eyebrow="Proposed request" title="Today’s exact request">
            <blockquote className="request-quote">
              <Quote size={18} />
              <Editable><p>Continue interim protection until final disposal of the application.</p></Editable>
            </blockquote>
          </BriefSection>

          <BriefSection id="expected-opposition" eyebrow="Argument pair" title="Expected opposition">
            <div className="argument-card">
              <div><span className="argument-label">Expected opposition</span><h3>No immediate urgency</h3><Editable><p>The respondent may argue that no immediate harm will occur before the application is finally decided.</p></Editable></div>
              <div className="response-block"><span className="argument-label">Prepared response</span><Editable><p>The threatened action may change the existing position and make the pending application ineffective.</p></Editable><button type="button"><FileCheck2 size={14} /> Notice dated 16 July · Page 12</button></div>
            </div>
          </BriefSection>

          <BriefSection id="weak-points" eyebrow="Requires review" title="Weak points">
            <div className="weak-point">
              <div><ShieldAlert size={18} /><span>Weak point</span></div>
              <h3>Delay in approaching the court</h3>
              <Editable><p>The petition was filed three weeks after the termination notice.</p></Editable>
              <div className="how-address"><strong>How to address it</strong><Editable><p>Explain that settlement discussions were ongoing during this period and attach the supporting communication.</p></Editable></div>
              <span className="review-chip">Response needs review</span>
            </div>
          </BriefSection>

          <BriefSection id="likely-questions" eyebrow="Courtroom rehearsal" title="Likely questions from the judge">
            <div className="question-list">
              {[
                ["Why is interim protection required today?", "Because action is threatened before the pending application can be decided."],
                ["Where is the threat shown?", "Notice dated 16 July, page 12."],
                ["What is your alternative request?", "Continue the existing protection until the respondent’s reply is fully considered."],
              ].map(([question, answer]) => (
                <div className="question-item" key={question}><span>Q</span><div><strong>{question}</strong><Editable><p>{answer}</p></Editable></div></div>
              ))}
            </div>
            <div className="question-actions"><button type="button">Edit answers</button><button type="button"><Plus size={14} /> Add question</button></div>
          </BriefSection>

          <footer className="sources-footing">
            <strong>Sources</strong>
            <span>Order dated 18 July 2026 · Respondent reply dated 24 July 2026 · Client instructions dated 29 July 2026</span>
          </footer>
        </article>
      </div>
    </div>
  )
}

function CourtroomDocuments({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  if (collapsed) {
    return (
      <aside className="documents-rail collapsed">
        <IconButton label="Expand courtroom documents" onClick={onToggle}><PanelRightOpen size={17} /></IconButton>
        <div className="vertical-label">Courtroom documents</div>
        <div className="rail-counts"><span className="ready">8</span><span className="review">2</span><span className="missing">1</span></div>
      </aside>
    )
  }
  return (
    <aside className="documents-rail" aria-label="Courtroom documents">
      <header>
        <div><span className="eyebrow">Fast retrieval</span><h2>Courtroom documents</h2></div>
        <IconButton label="Collapse courtroom documents" onClick={onToggle}><PanelRightClose size={17} /></IconButton>
      </header>
      <div className="document-summary">
        <span className="ready"><strong>8</strong> ready</span>
        <span className="review"><strong>2</strong> need review</span>
        <span className="missing"><strong>1</strong> missing</span>
      </div>
      <div className="document-list">
        {documentGroups.map((group) => (
          <section className={`document-group ${group.tone}`} key={group.title}>
            <h3><span />{group.title}<small>{group.files.length}</small></h3>
            {group.files.map(([name, meta]) => (
              <button type="button" key={name}>
                <span className="file-icon"><FileText size={15} /></span>
                <span><strong>{name}</strong><small>{meta}</small></span>
                <ChevronRight size={14} />
              </button>
            ))}
          </section>
        ))}
      </div>
      <button className="add-document" type="button"><Plus size={15} /> Add courtroom document</button>
    </aside>
  )
}

function BriefWorkspace({
  timelineCollapsed,
  docsCollapsed,
  onTimelineToggle,
  onDocsToggle,
}: {
  timelineCollapsed: boolean
  docsCollapsed: boolean
  onTimelineToggle: () => void
  onDocsToggle: () => void
}) {
  const [activeSection, setActiveSection] = useState("hearing-header")
  const activeHandler = useMemo(() => (id: string) => setActiveSection(id), [])
  return (
    <main className={`brief-workspace ${timelineCollapsed ? "timeline-is-collapsed" : ""} ${docsCollapsed ? "docs-are-collapsed" : ""}`}>
      <CompactTimeline collapsed={timelineCollapsed} onToggle={onTimelineToggle} />
      <BriefEditor activeSection={activeSection} onActiveSection={activeHandler} />
      <CourtroomDocuments collapsed={docsCollapsed} onToggle={onDocsToggle} />
    </main>
  )
}

export function HearingPreparationPage() {
  const [phase, setPhase] = useState<Phase>("timeline")
  const [scenario, setScenario] = useState<Scenario>("A")
  const [controlOpen, setControlOpen] = useState(true)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [timelineCollapsed, setTimelineCollapsed] = useState(false)
  const [docsCollapsed, setDocsCollapsed] = useState(false)

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === "h") {
        event.preventDefault()
        setControlOpen((value) => !value)
      }
      if (event.key === "Escape") setReviewOpen(false)
    }
    window.addEventListener("keydown", handleShortcut)
    return () => window.removeEventListener("keydown", handleShortcut)
  }, [])

  useEffect(() => {
    if (phase !== "scenario" || scenario !== "A") return
    const timer = window.setTimeout(() => setReviewOpen(true), 1050)
    return () => window.clearTimeout(timer)
  }, [phase, scenario])

  const startPreparation = () => setPhase("scenario")
  const chooseScenario = (value: Scenario) => {
    setScenario(value)
    if (phase !== "timeline") setPhase("scenario")
    setReviewOpen(false)
  }

  return (
    <div className="hearing-prep-page">
      <section className="hearing-prep-main">
        {phase !== "timeline" && <button className="hearing-back" onClick={() => setPhase((current) => current === "brief" ? "scenario" : "timeline")}><ArrowLeft size={15} /> Back to chronology</button>}
        {phase === "timeline" && <HearingTimeline onStart={startPreparation} />}
        {phase === "scenario" && (
          <div className="scenario-workspace">
            <CompactTimeline collapsed={timelineCollapsed} onToggle={() => setTimelineCollapsed((value) => !value)} />
            <ScenarioPanel scenario={scenario} onReview={() => setReviewOpen(true)} />
          </div>
        )}
        {phase === "brief" && (
          <BriefWorkspace
            timelineCollapsed={timelineCollapsed}
            docsCollapsed={docsCollapsed}
            onTimelineToggle={() => setTimelineCollapsed((value) => !value)}
            onDocsToggle={() => setDocsCollapsed((value) => !value)}
          />
        )}
      </section>
      <DemoControl
        open={controlOpen}
        scenario={scenario}
        onScenario={chooseScenario}
        onClose={() => setControlOpen(false)}
        onOpen={() => setControlOpen(true)}
      />
      {reviewOpen && <ReviewDialog onClose={() => setReviewOpen(false)} onConfirm={() => { setReviewOpen(false); setPhase("brief") }} />}
    </div>
  )
}

