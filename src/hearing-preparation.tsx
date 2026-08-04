import { useEffect, useRef, useState } from "react"
import { VerticalTimeline, VerticalTimelineElement } from "react-vertical-timeline-component"
import "react-vertical-timeline-component/style.min.css"
import {
  AlertCircle,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  Clock3,
  Eye,
  FileCheck2,
  FileQuestion,
  FileText,
  History,
  Info,
  ListTree,
  MessageSquareText,
  Mic,
  MoreHorizontal,
  PanelRightClose,
  PanelRightOpen,
  Plus,
  Quote,
  ShieldAlert,
  Sparkles,
  Search,
  Upload,
  X,
} from "lucide-react"

type Scenario = "A" | "D"
export type HearingPreparationPhase = "timeline" | "scenario" | "brief"

type Hearing = {
  date: string
  day: string
  stage: string
  purpose: string
  court: string
  order: string
  outcome: string
  next?: boolean
  hasPreviousPreparation?: boolean
}

const hearings: Hearing[] = [
  {
    date: "08 JUN",
    hasPreviousPreparation: true,
    day: "2026 · MON",
    stage: "Pre-filing conference",
    purpose: "Finalize urgent-relief strategy and filing papers",
    court: "Delhi High Court · Filing counter",
    order: "Not applicable",
    outcome: "Papers settled for filing",
  },
  {
    date: "29 MAY",
    day: "2026 · FRI",
    stage: "Client instructions",
    purpose: "Review termination notice and immediate options",
    court: "Client conference",
    order: "Not applicable",
    outcome: "Urgent relief advised",
  },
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
    hasPreviousPreparation: true,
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
    hasPreviousPreparation: true,
    day: "2026 · SAT",
    stage: "Mentioning",
    purpose: "Request for urgent listing",
    court: "Delhi High Court · Courtroom 3",
    order: "No written order",
    outcome: "Matter listed for 2 July",
  },
]

const briefContents = [
  ["hearing-header", "Basic info"],
  ["preparation-verdict", "Preparation verdict"],
  ["why-listed", "Why the matter is listed"],
  ["case-snapshot", "Case snapshot"],
  ["previous-order", "Previous order"],
  ["preparation-checklist", "Preparation checklist"],
  ["exact-request", "Today’s exact request"],
  ["main-argument", "Main argument"],
  ["weak-points", "Weak points"],
  ["likely-questions", "Likely questions"],
] as const

const hearingRanks: Record<string, number> = { "12 AUG": 0, "18 JUL": 1, "02 JUL": 2, "27 JUN": 3, "08 JUN": 4, "29 MAY": 5 }
const chronologicalHearings = [...hearings].sort((a, b) => hearingRanks[a.date] - hearingRanks[b.date])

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
    files: [["Original agreement", "Mandatory in court"]],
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

function TimelineElement({ hearing, onStart }: { hearing: Hearing; onStart: () => void }) {
  return (
    <VerticalTimelineElement className={`hearing-timeline-element ${hearing.next ? "is-next" : ""}`} contentArrowStyle={{ display: "none" }} iconStyle={{ background: hearing.next ? "var(--primary)" : "var(--card)", color: "transparent", boxShadow: "none" }} icon={<span aria-hidden="true" />}>
      <article className="hearing-card" data-chronology-key={`hearing-${hearing.date}`}>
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
          {!hearing.next && hearing.hasPreviousPreparation && (
            <div className="next-actions previous-preparation-action">
              <button className="previous-preparation-button" type="button"><History size={14} /> View previous preparation</button>
            </div>
          )}
        </div>
      </article>
    </VerticalTimelineElement>
  )
}

function HearingTimeline({
  working,
  onStart,
  caseNumber,
}: {
  working: boolean
  onStart: () => void
  caseNumber: string
}) {
  return (
    <main className={`timeline-page ${working ? "timeline-split" : "timeline-expanded"}`}>
      <div className="timeline-heading">
        <div>
          <span className="eyebrow">{caseNumber}</span>
          <h1>Hearing preparation</h1>
          <p>Prepare the next appearance with every prior direction in view.</p>
        </div>
        <div className="timeline-count"><strong>06</strong><span>hearings on record</span></div>
      </div>
      <VerticalTimeline className="hearing-timeline" layout="1-column-left" lineColor="#d5d4ce">
        {chronologicalHearings.map((hearing) => <TimelineElement key={`${hearing.date}-${hearing.stage}`} hearing={hearing} onStart={onStart} />)}
      </VerticalTimeline>
    </main>
  )
}

function ScenarioPanel({
  scenario,
  onReview,
  onChooseOrder,
}: {
  scenario: Scenario
  onReview: () => void
  onChooseOrder: () => void
}) {
  const [manualMode, setManualMode] = useState(false)
  const [manualText, setManualText] = useState("")
  const [previewOpen, setPreviewOpen] = useState(false)

  useEffect(() => {
    setManualMode(false)
    setManualText("")
    setPreviewOpen(false)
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
          <div className="found-order-document">
            <span className="found-order-file"><FileTypeIcon name="Order_18-07-2026_signed.pdf" /></span>
            <div><strong>Order_18-07-2026_signed.pdf</strong><span>PDF · Signed order · 6 pages</span></div>
            <button className="order-preview-icon" type="button" onClick={() => setPreviewOpen((value) => !value)} aria-label="Preview signed order"><Eye size={16} /></button>
          </div>
          <div className="extraction-state"><Sparkles size={15} /> Extracting directions and next-hearing details…</div>
          {previewOpen && <div className="likely-preview found-order-preview" role="region" aria-label="Order preview"><span>Page 1 of 6</span><p>Interim protection shall continue until the next date of hearing. The respondent shall file a reply within two weeks.</p></div>}
          <button className="primary-button" type="button" onClick={onReview}>Review extracted details <ArrowRight size={16} /></button>
        </div>
      </section>
    )
  }

  if (false) {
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
            <button className="secondary-button preview-order-button" type="button" onClick={() => setPreviewOpen((value) => !value)}><Info size={14} /> Preview</button>
            <button className="secondary-button" type="button" onClick={onChooseOrder}>Choose another order</button>
            <button className="text-button" type="button">Enter outcome manually</button>
          </div>
          {previewOpen && <div className="likely-preview" role="region" aria-label="Order preview"><span>Page 1 of 6</span><p>Interim protection shall continue until the next date of hearing. The respondent shall file its reply within two weeks.</p></div>}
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
            <button className="upload-option" type="button" onClick={onChooseOrder}>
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
          <div className="manual-entry hearing-prompt">
            <div className="manual-entry-head">
              <div><strong>Describe the previous hearing</strong><span>Tell us the outcome in your own words. We will structure it for review.</span></div>
              <IconButton label="Close manual entry" onClick={() => setManualMode(false)}><X size={16} /></IconButton>
            </div>
            <textarea
              autoFocus
              value={manualText}
              onChange={(event) => setManualText(event.target.value)}
              placeholder="For example: The court continued interim protection, directed the respondent to file its reply within two weeks, and listed the application for arguments…"
            />
            <div><button className="primary-button" type="button" disabled={!manualText.trim()} onClick={onReview}>Continue <ArrowRight size={15} /></button><button className="dictate-button" type="button" aria-label="Dictate previous hearing"><Mic size={16} /> <span>Dictate</span></button></div>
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
}: {
  open: boolean
  scenario: Scenario
  onScenario: (value: Scenario) => void
  onClose: () => void
}) {
  if (!open) return null
  const labels: Record<Scenario, string> = { A: "Exact", D: "None" }
  return (
    <aside className="demo-control" aria-label="Demo control panel">
      <div className="demo-control-head">
        <div><span>Demo control</span><strong>Previous order match</strong></div>
        <IconButton label="Hide demo control" onClick={onClose}><X size={15} /></IconButton>
      </div>
      <div className="scenario-switch">
        {(["A", "D"] as Scenario[]).map((item) => (
          <button className={scenario === item ? "active" : ""} type="button" onClick={() => onScenario(item)} key={item}>
            <span>{item}</span><small>{labels[item]}</small>
          </button>
        ))}
      </div>
      <div className="control-hint"><kbd>Ctrl</kbd><kbd>⇧</kbd><kbd>H</kbd><span>hide / show</span></div>
    </aside>
  )
}

function ReviewDialog({ onClose, onConfirm, onChooseOrder }: { onClose: () => void; onConfirm: () => void; onChooseOrder: () => void }) {
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="review-dialog" role="dialog" aria-modal="true" aria-labelledby="review-title">
        <header>
          <div><span className="eyebrow">One review · 12 fields</span><h1 id="review-title">Confirm the previous outcome</h1><p>This confirmation also approves the next hearing stage and exact purpose.</p></div>
          <IconButton label="Close review" onClick={onClose}><X size={18} /></IconButton>
        </header>
        <div className="review-scroll">
          <div className="review-group">
            <div className="review-group-title"><span>01</span><div><strong>Previous hearing</strong><small>18 July 2026</small></div></div>
            <div className="field-grid">
              <label><span>Hearing date</span><input defaultValue="18 July 2026" /></label>
              <label><span>Source</span><select defaultValue="order"><option value="order">Signed order</option><option>Manual source</option></select></label>
              <label className="wide"><span>Outcome</span><textarea defaultValue="Interim protection was continued until the next hearing. The respondent was directed to file a reply within two weeks." /></label>
            </div>
            {false && <details>
              <summary><ChevronRight size={14} /> Court directions and deadlines <span>5 details</span></summary>
              <div className="details-grid">
                <label><span>Our side</span><input defaultValue="Review reply and prepare arguments" /></label>
                <label><span>Opposing side</span><input defaultValue="File reply within two weeks" /></label>
                <label><span>Required filing / attendance</span><input defaultValue="Respondent’s reply" /></label>
                <label><span>Deadline</span><input defaultValue="1 August 2026" /></label>
                <label><span>Interim-relief status</span><input defaultValue="Continued until next hearing" /></label>
              </div>
            </details>}
          </div>
          <div className="review-group next-review-group">
            <div className="review-group-title"><span>02</span><div><strong>Upcoming hearing</strong><small>Prepared from the order</small></div></div>
            <div className="field-grid">
              <label><span>Next date</span><input defaultValue="12 August 2026" /></label>
              <label><span>Hearing stage</span><input defaultValue="Interim application" /></label>
              <label className="wide"><span>Purpose</span><input defaultValue="Arguments on continuation of interim protection" /></label>
            </div>
          </div>
        </div>
        <footer>
          <button className="secondary-button choose-order-button" type="button" onClick={onChooseOrder}>Choose Another Order</button>
          <button className="primary-button confirm-button" type="button" onClick={onConfirm}><Check size={16} /> Confirm and prepare hearing</button>
        </footer>
      </section>
    </div>
  )
}

function OrderPickerDialog({ onClose }: { onClose: () => void }) {
  const [search, setSearch] = useState("")
  const recentOrders = [
    "Order_18-07-2026_signed.pdf",
    "Interim_order_02-07-2026.pdf",
    "Court_directions_27-06-2026.docx",
  ].filter((name) => name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="dialog-backdrop order-picker-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="order-picker-dialog" role="dialog" aria-modal="true" aria-labelledby="order-picker-title">
        <header><div><span className="eyebrow">Previous order</span><h2 id="order-picker-title">Choose an order</h2></div><IconButton label="Close order picker" onClick={onClose}><X size={18} /></IconButton></header>
        <button className="order-dropzone" type="button"><Upload size={21} /><strong>Drop an order here</strong><span>or browse PDF, DOCX, or image files</span></button>
        <label className="order-search"><span>Search the documents</span><div><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by file name or date" /></div></label>
        <div className="recent-orders"><span>Recent documents</span>{recentOrders.map((name, index) => <button key={name} type="button" onClick={onClose}><FileText size={17} /><div><strong>{name}</strong><small>{index === 0 ? "6 pages · 18 Jul 2026" : index === 1 ? "4 pages · 02 Jul 2026" : "2 pages · 27 Jun 2026"}</small></div><ChevronRight size={16} /></button>)}</div>
      </section>
    </div>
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
  const [lawyerTasks, setLawyerTasks] = useState<string[]>([])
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
      {lawyerTasks.length > 0 && <div className="checklist-group lawyer-tasks"><strong>Lawyer tasks</strong>{lawyerTasks.map((task) => <label key={task}><input type="checkbox" checked={checked.has(task)} onChange={() => toggle(task)} /><span className="custom-check">{checked.has(task) && <Check size={12} />}</span><span contentEditable suppressContentEditableWarning>{task}</span></label>)}</div>}
      <button className="add-lawyer-task" type="button" onClick={() => setLawyerTasks((tasks) => [...tasks, `Custom task ${tasks.length + 1}`])}><Plus size={14} /> Add task from lawyer side</button>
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
      <div className="section-kicker">{eyebrow}</div>
      <Editable className="brief-section-title"><h2>{title}</h2></Editable>
      {children}
    </section>
  )
}

function BriefEditor({
  onOpenDocuments,
  onToggleReview,
  onViewPreviousBrief,
  hasPreviousBrief,
  reviewOpen,
  matterTitle,
  caseNumber,
}: {
  onOpenDocuments: () => void
  onToggleReview: () => void
  onViewPreviousBrief: () => void
  hasPreviousBrief: boolean
  reviewOpen: boolean
  matterTitle: string
  caseNumber: string
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeSection, setActiveSection] = useState("hearing-header")
  const [questions, setQuestions] = useState<[string, string][]>([
    ["Why is interim protection required today?", "Because action is threatened before the pending application can be decided."],
    ["Where is the threat shown?", "Notice dated 16 July, page 12."],
    ["What is your alternative request?", "Continue the existing protection until the respondent’s reply is fully considered."],
  ])

  useEffect(() => {
    const root = scrollRef.current
    if (!root) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target.id) setActiveSection(visible[0].target.id)
      },
      { root, rootMargin: "-12% 0px -72% 0px", threshold: 0 },
    )

    briefContents.forEach(([id]) => {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    })

    return () => observer.disconnect()
  }, [])

  const goToSection = (id: string) => {
    setActiveSection(id)
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
  }

  return (
    <div className="editor-frame">
      <nav className="contents-rail" aria-label="Brief contents">
        <div className="contents-title"><ListTree size={15} /><span>In this brief</span></div>
        <ol>
          {briefContents.map(([id, label], index) => (
            <li key={id}>
              <button
                aria-current={activeSection === id ? "location" : undefined}
                aria-label={`Go to ${label}`}
                className={activeSection === id ? "active" : ""}
                type="button"
                onClick={() => goToSection(id)}
              >
                <span className="toc-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="toc-label">{label}</span>
              </button>
            </li>
          ))}
        </ol>
        <span className="contents-progress">{String(briefContents.findIndex(([id]) => id === activeSection) + 1).padStart(2, "0")} / {briefContents.length}</span>
      </nav>
      <div className="brief-scroll" ref={scrollRef}>
        <article className="brief-paper">
          <BriefSection id="hearing-header" eyebrow="Hearing brief" title={matterTitle}>
            <div className="brief-title-row">
              <div><span className="case-number">{caseNumber}</span><p>Interim application · Petitioner’s side</p></div>
              <div className="brief-header-chips">
                <span className="header-verdict"><AlertCircle size={12} /> Partially complete</span>
                <span className="version-chip">Version 3</span>
                {hasPreviousBrief && <button className="previous-brief-button" type="button" onClick={onViewPreviousBrief}><History size={13} /> View previous brief</button>}
                <button className="documents-button" type="button" onClick={onOpenDocuments}><FileText size={13} /> View Courtroom Documents</button>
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
              <button className="fix-issues-button" type="button" onClick={onToggleReview}>{reviewOpen ? "Hide issues" : "Show issues"} {reviewOpen ? <PanelRightClose size={13} /> : <PanelRightOpen size={13} />}</button>
            </div>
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

          <BriefSection id="main-argument" eyebrow="Argument pair" title="Main argument">
            <div className="main-argument-card">
              <div className="main-argument-lead">
                <Editable><h3>Existing interim protection should continue</h3></Editable>
                <Editable><p>The notice shows a continuing threat of dispossession before the interim application is finally decided, risking irreversible prejudice to the petitioner.</p></Editable>
              </div>
              <div className="main-argument-evidence">
                <div>
                  <span>Supporting material</span>
                  <Editable><strong>Termination notice dated 16 July 2026</strong></Editable>
                  <Editable><small>Page 12 · Paragraph 4</small></Editable>
                </div>
                <div>
                  <span>Previous-order reference</span>
                  <Editable><p>Interim protection was continued on 18 July 2026.</p></Editable>
                </div>
              </div>
              <div className="main-argument-pair">
                <div><span>Expected opposition</span><Editable><p>There is no immediate urgency.</p></Editable></div>
                <div><span>Response</span><Editable><p>The written notice itself shows an active threat.</p></Editable></div>
              </div>
              <footer className="main-argument-footer">
                <span className="argument-review-status"><Clock3 size={14} /> Needs review</span>
                <div>
                  <button type="button">Edit</button><button type="button">Attach document</button><button type="button">Mark reviewed</button><button className="argument-more" type="button" aria-label="More argument actions"><MoreHorizontal size={17} /></button>
                </div>
              </footer>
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
            <div className="weak-point">
              <div><ShieldAlert size={18} /><span>Weak point</span></div>
              <h3>Original agreement is not on record</h3>
              <Editable><p>The signed agreement has not yet been uploaded with the preparation materials.</p></Editable>
              <div className="how-address"><strong>How to address it</strong><Editable><p>Obtain the executed copy from the client and attach it before the hearing.</p></Editable></div>
              <span className="review-chip">Document required</span>
            </div>
          </BriefSection>

          <BriefSection id="likely-questions" eyebrow="Courtroom rehearsal" title="Likely questions from the judge">
            <div className="question-list">
              {[
                ["Why is interim protection required today?", "Because action is threatened before the pending application can be decided."],
                ["Where is the threat shown?", "Notice dated 16 July, page 12."],
                ["What is your alternative request?", "Continue the existing protection until the respondent’s reply is fully considered."],
              ...questions.slice(3)].map(([question, answer]) => (
                <div className="question-item" key={question}><span>Q</span><div><strong>{question}</strong><Editable><p>{answer}</p></Editable></div></div>
              ))}
            </div>
            <div className="question-actions"><button type="button" onClick={() => setQuestions((items) => [...items, ["This is a question", "Here is the answer"]])}><Plus size={14} /> Add question</button></div>
          </BriefSection>

          <footer className="sources-footing">
            <strong>Sources</strong>
            <div className="source-footing-list">
              <div><span className="source-kind">Fact</span><p>Current position and today’s objective</p><button type="button">Open fact <ArrowRight size={13} /></button></div>
              <div><span className="source-kind">Document</span><p>Order dated 18 July 2026 · page 2, paragraphs 3–4</p><button type="button">View document <Eye size={13} /></button></div>
              <div><span className="source-kind">Case list</span><p>Interim-relief authorities · items 4–7</p><button type="button">Open case list <ArrowRight size={13} /></button></div>
            </div>
            <span>Order dated 18 July 2026 · Respondent reply dated 24 July 2026 · Client instructions dated 29 July 2026</span>
          </footer>
        </article>
      </div>
    </div>
  )
}

function FileTypeIcon({ name }: { name: string }) {
  const type = name.includes("List of dates") ? "xlsx" : name.includes("Client instructions") || name.includes("note") ? "docx" : "pdf"
  return <img className="file-type-icon" src={`/file-types/${type}.svg`} alt={`${type.toUpperCase()} file`} />
}

function scrollToBriefSection(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
}

function DocumentsDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return (
    <aside className="documents-drawer" aria-label="Documents">
      <header>
        <div><span className="eyebrow">Courtroom record</span><h2>Documents</h2></div>
        <button className="drawer-close" type="button" aria-label="Close documents" onPointerDown={onClose} onClick={onClose}><X size={17} /></button>
      </header>
      <div className="document-list">
        {documentGroups.map((group) => (
          <section className={`document-group ${group.tone}`} key={group.title}>
            <h3><span />{group.title}<small>{group.files.length}</small></h3>
            {group.files.map(([name, meta]) => (
              <button type="button" key={name}>
                <span className="file-icon"><FileTypeIcon name={name} /></span>
                <span><strong>{name}</strong><small>{meta}</small></span>
                <ChevronRight size={14} />
              </button>
            ))}
          </section>
        ))}
      </div>
      <button className="add-document" type="button"><Plus size={15} /> Add document</button>
    </aside>
  )
}

function PreviousBriefDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return (
    <aside className="previous-brief-drawer" aria-label="Previous hearing brief">
      <header>
        <div><span className="eyebrow">Generated brief</span><h2>Previous hearing</h2></div>
        <button className="drawer-close" type="button" aria-label="Close previous brief" onClick={onClose}><X size={17} /></button>
      </header>
      <div className="previous-brief-body">
        <time>18 July 2026</time>
        <h3>Notice &amp; reply</h3>
        <p>Reply from respondent and continuation of interim protection.</p>
        <dl>
          <div><dt>Outcome</dt><dd>Interim protection continued</dd></div>
          <div><dt>Next step</dt><dd>Prepare interim-relief arguments</dd></div>
          <div><dt>Version</dt><dd>Final · Generated 18 July</dd></div>
        </dl>
      </div>
    </aside>
  )
}

function PreparationReview({ collapsed, onToggle, onOpenDocuments }: { collapsed: boolean; onToggle: () => void; onOpenDocuments: () => void }) {
  if (collapsed) {
    return (
      <aside className="documents-rail preparation-review collapsed" aria-label="Preparation review: 1 blocker and 2 items need review">
        <button className="collapsed-review-trigger" type="button" onClick={onToggle} aria-label="Show 3 preparation issues">
          <span className="collapsed-review-icon"><ShieldAlert size={17} /></span>
          <span className="collapsed-review-total"><strong>3</strong><small>issues</small></span>
          <span className="vertical-label">Needs attention</span>
          <span className="rail-counts"><i className="missing">1</i><i className="review">2</i></span>
          <PanelRightOpen className="collapsed-review-open" size={15} />
        </button>
      </aside>
    )
  }
  return (
    <aside className="documents-rail preparation-review" aria-label="Preparation review">
      <header>
        <div><span className="eyebrow">Readiness</span><h2>Preparation Review</h2></div>
        <IconButton label="Collapse preparation review" onClick={onToggle}><PanelRightClose size={17} /></IconButton>
      </header>
      <div className="review-summary">
        <span className="missing"><strong>1</strong> blocker</span>
        <span className="review"><strong>2</strong> need review</span>
        <span className="ready"><strong>8</strong> completed</span>
      </div>
      <div className="review-list">
        <h3>Unresolved items</h3>
        <button className="review-item blocker" type="button" onClick={onOpenDocuments}>
          <span className="review-item-type">Document · Blocker</span>
          <strong>Original agreement is missing.</strong>
          <span className="review-item-action">Upload document <ArrowRight size={13} /></span>
        </button>
        <button className="review-item review" type="button" onClick={() => scrollToBriefSection("main-argument")}>
          <span className="review-item-type">Argument · Review</span>
          <strong>Balance-of-convenience argument needs review.</strong>
          <span className="review-item-action">Open argument <ArrowRight size={13} /></span>
        </button>
        <button className="review-item review" type="button" onClick={() => scrollToBriefSection("previous-order")}>
          <span className="review-item-type">Previous order · Review</span>
          <strong>Outcome was entered manually.</strong>
          <span className="review-item-action">Verify details <ArrowRight size={13} /></span>
        </button>
        <details className="completed-checks">
          <summary><span><i className="completed-check-icon"><Check size={13} /></i>8 completed checks</span><ChevronDown size={14} /></summary>
          <ul>
            <li>Hearing date confirmed</li><li>Courtroom identified</li><li>Respondent reply linked</li><li>Draft request prepared</li>
          </ul>
        </details>
      </div>
    </aside>
  )
}

function BriefWorkspace({
  docsCollapsed,
  onDocsToggle,
  matterTitle,
  caseNumber,
}: {
  docsCollapsed: boolean
  onDocsToggle: () => void
  matterTitle: string
  caseNumber: string
}) {
  const [documentsOpen, setDocumentsOpen] = useState(false)
  const [previousBriefOpen, setPreviousBriefOpen] = useState(false)
  const hasPreviousBrief = true
  return (
    <main className={`brief-workspace ${docsCollapsed ? "docs-are-collapsed" : ""}`}>
      <BriefEditor
        hasPreviousBrief={hasPreviousBrief}
        onOpenDocuments={() => setDocumentsOpen(true)}
        onToggleReview={onDocsToggle}
        onViewPreviousBrief={() => setPreviousBriefOpen(true)}
        reviewOpen={!docsCollapsed}
        matterTitle={matterTitle}
        caseNumber={caseNumber}
      />
      <PreparationReview collapsed={docsCollapsed} onToggle={onDocsToggle} onOpenDocuments={() => setDocumentsOpen(true)} />
      <DocumentsDrawer open={documentsOpen} onClose={() => setDocumentsOpen(false)} />
      <PreviousBriefDrawer open={previousBriefOpen} onClose={() => setPreviousBriefOpen(false)} />
    </main>
  )
}

export function HearingPreparationPage({
  onPhaseChange,
  resetToken = 0,
  matterTitle = "Arora v. Meridian Estates Pvt. Ltd.",
  caseNumber = "ARB.P. 428/2026",
}: {
  onPhaseChange?: (phase: HearingPreparationPhase) => void
  resetToken?: number
  matterTitle?: string
  caseNumber?: string
}) {
  const [phase, setPhase] = useState<HearingPreparationPhase>("timeline")
  const [scenario, setScenario] = useState<Scenario>("A")
  const [controlOpen, setControlOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [orderPickerOpen, setOrderPickerOpen] = useState(false)
  const [docsCollapsed, setDocsCollapsed] = useState(true)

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
    onPhaseChange?.(phase)
  }, [onPhaseChange, phase])

  useEffect(() => {
    if (resetToken === 0) return
    setReviewOpen(false)
    setDocsCollapsed(true)
    setPhase("timeline")
  }, [resetToken])

  const startPreparation = () => {
    setPhase("scenario")
  }
  const chooseScenario = (value: Scenario) => {
    setScenario(value)
    if (phase !== "timeline") setPhase("scenario")
    setReviewOpen(false)
  }
  const openOrderPicker = () => {
    setReviewOpen(false)
    setOrderPickerOpen(true)
  }

  return (
    <div className="hearing-prep-page">
      <section className="hearing-prep-main">
        <div className={`preparation-workspace phase-${phase} ${phase === "timeline" ? "chronology-expanded" : phase === "scenario" ? "chronology-working" : "brief-only"}`}>
          {phase !== "brief" && <HearingTimeline
            working={phase === "scenario"}
            onStart={startPreparation}
            caseNumber={caseNumber}
          />}
          {phase === "scenario" && (
            <div className="scenario-workspace">
              <ScenarioPanel scenario={scenario} onReview={() => setReviewOpen(true)} onChooseOrder={openOrderPicker} />
            </div>
          )}
          {phase === "brief" && (
            <BriefWorkspace
              docsCollapsed={docsCollapsed}
              onDocsToggle={() => setDocsCollapsed((value) => !value)}
              matterTitle={matterTitle}
              caseNumber={caseNumber}
            />
          )}
        </div>
      </section>
      <DemoControl
        open={controlOpen}
        scenario={scenario}
        onScenario={chooseScenario}
        onClose={() => setControlOpen(false)}
      />
      {reviewOpen && <ReviewDialog onClose={() => setReviewOpen(false)} onChooseOrder={openOrderPicker} onConfirm={() => { setReviewOpen(false); setPhase("brief") }} />}
      {orderPickerOpen && <OrderPickerDialog onClose={() => setOrderPickerOpen(false)} />}
    </div>
  )
}
