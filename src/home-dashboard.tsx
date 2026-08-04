import { useState, type ComponentType } from "react"
import {
  ArrowRight, CalendarDays, ChevronLeft, ChevronRight,
  CircleAlert, FolderKanban, History, Plus, ScanText, Sparkles,
} from "lucide-react"

type HomeProps = { onSelectMatter: (id: string) => void; onOpenHearing: (id: string) => void; onGoToAsk: () => void; onGoToMatters: () => void }
type IconType = ComponentType<{ size?: number; className?: string }>

const TODAY = 2

type CalendarTask = {
  id: string
  matter: string
  detail: string
  priority?: "High" | "Medium" | "Low"
  tone?: "high" | "medium" | "low"
  action?: "open-hearing"
  completed: boolean
}

const initialTasks: Record<number, CalendarTask[]> = {
  2: [
    { id: "arora-hearing", matter: "Arora v. Meridian Estates Pvt. Ltd.", detail: "Hearing · Delhi High Court", action: "open-hearing", completed: false },
    { id: "sharma-filing", matter: "Sharma v. Union of India", detail: "Filing date · Counter affidavit", priority: "High", tone: "high", completed: false },
    { id: "mehta-meeting", matter: "Mehta Industries — Contract Review", detail: "Client meeting · Contract discussion", priority: "Low", tone: "low", completed: false },
    { id: "kaur-documents", matter: "Kaur Estate Matter", detail: "To-do · Collect title deed documents", priority: "Medium", tone: "medium", completed: false },
  ],
}

const attention: { severity: "High" | "Medium"; title: string; matter: string; text: string; action: string; id: string }[] = [
  { severity: "High", title: "Hearing preparation incomplete", matter: "Arora v. Meridian Estates Pvt. Ltd.", text: "The hearing is on 5 August. The previous order is confirmed, but two mandatory preparation items remain incomplete.", action: "Continue preparation", id: "arora-meridian" },
  { severity: "High", title: "Previous order not confirmed", matter: "Rathi v. State of Punjab", text: "Multiple possible previous orders were found for the upcoming hearing.", action: "Review orders", id: "" },
  { severity: "High", title: "Critical OCR issue in key document", matter: "Sharma v. Union of India", text: "Page 47 of Complaint.pdf contains a critical extraction issue affecting an important date.", action: "Review document", id: "sharma-union" },
  { severity: "Medium", title: "Client document awaited", matter: "Kaur Estate Matter", text: "The certified title deed requested from the client has not been received.", action: "Open matter", id: "kaur-estate" },
]

const calendarDays = [
  ...[27, 28, 29, 30, 31].map((day) => ({ day, outside: true })),
  ...Array.from({ length: 30 }, (_, i) => ({ day: i + 1, outside: false })),
]
const calendarHighlights: Record<number, "high" | "medium" | "low"> = { 3: "high", 5: "high", 7: "medium", 10: "high", 12: "medium", 17: "low", 20: "medium", 25: "high" }

function CardHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return <header className="hd-card-head"><h2>{title}</h2>{action && <button onClick={onAction}>{action}<ArrowRight size={13} /></button>}</header>
}

export function HomeDashboard({ onSelectMatter, onOpenHearing, onGoToAsk, onGoToMatters }: HomeProps) {
  const [selectedDate, setSelectedDate] = useState(TODAY)
  const [tasksByDate, setTasksByDate] = useState<Record<number, CalendarTask[]>>(initialTasks)
  const [isAddingTask, setIsAddingTask] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState("")
  const open = (id: string) => id ? onSelectMatter(id) : onGoToMatters()
  const tasks = tasksByDate[selectedDate] ?? []
  const selectDate = (day: number) => { setSelectedDate(day); setIsAddingTask(false); setNewTaskTitle("") }
  const toggleTask = (taskId: string) => setTasksByDate((current) => ({
    ...current,
    [selectedDate]: (current[selectedDate] ?? []).map((task) => task.id === taskId ? { ...task, completed: !task.completed } : task),
  }))
  const addTask = () => {
    const title = newTaskTitle.trim()
    if (!title) return
    const task: CalendarTask = { id: `task-${Date.now()}`, matter: title, detail: "Scheduled task", priority: "Medium", tone: "medium", completed: false }
    setTasksByDate((current) => ({ ...current, [selectedDate]: [...(current[selectedDate] ?? []), task] }))
    setNewTaskTitle("")
    setIsAddingTask(false)
  }
  return (
    <div className="home-dashboard">
      <div className="hd-overview-row">
      <section className="hd-greeting">
        <span>Sunday · 2 August</span><h1>Good afternoon, Prabhjot</h1><p>Review what is coming up and continue your legal work.</p>
        <div><button className="secondary-button-lg" onClick={onGoToMatters}><FolderKanban size={16} />Browse matters</button><button className="primary-button-lg" onClick={onGoToAsk}><Sparkles size={16} />Ask LawVriksh</button></div>
      </section>

      <section className="hd-kpis" aria-label="Operational overview">
        <Kpi icon={CalendarDays} title="Hearings in the next 7 days" value="6" lines={["3 Ready", "2 Partially complete", "1 Incomplete"]} onClick={onGoToMatters} />
        <Kpi icon={CircleAlert} title="Matters with active blockers" value="4" lines={["2 waiting on external action", "2 require internal action"]} onClick={onGoToMatters} />
        <Kpi icon={ScanText} title="Critical review issues" value="7" lines={["2 fact contradictions", "5 critical OCR issues"]} onClick={onGoToMatters} />
      </section>

      </div>

      <div className="hd-grid">
        <section className="hd-card hd-calendar">
          <CardHeader title="Calendar" action="Open full calendar" />
          <div className="hd-calendar-body">
            <div className="hd-month">
              <div className="hd-month-head"><button aria-label="Previous month"><ChevronLeft size={15} /></button><strong>August 2026</strong><button aria-label="Next month"><ChevronRight size={15} /></button></div>
              <div className="hd-weekdays">{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}</div>
              <div className="hd-days">{calendarDays.map((date, i) => {
                const isToday = !date.outside && date.day === TODAY
                const classes = [date.outside ? "outside" : "", !date.outside && calendarHighlights[date.day] ? `highlight-${calendarHighlights[date.day]}` : "", isToday ? "today" : "", !date.outside && selectedDate === date.day ? "selected" : ""].filter(Boolean).join(" ")
                return <button key={`${date.day}-${i}`} className={classes} aria-current={isToday ? "date" : undefined} onClick={() => !date.outside && selectDate(date.day)}><span>{date.day}</span></button>
              })}</div>
            </div>
            <div className="hd-events">
              <div className="hd-events-title"><h3>{selectedDate === TODAY ? "Tasks on Sunday, 2 August" : `Tasks on ${selectedDate} August`}</h3><button className="hd-add-task" onClick={() => setIsAddingTask(true)}><Plus size={14} />Add task</button></div>
              {isAddingTask && <form className="hd-task-form" onSubmit={(event) => { event.preventDefault(); addTask() }}><input autoFocus value={newTaskTitle} onChange={(event) => setNewTaskTitle(event.target.value)} placeholder="What needs to be done?" aria-label="Task name" /><button type="submit">Add</button></form>}
              {tasks.length
                ? tasks.map((task) => <div className={`hd-task ${task.completed ? "is-complete" : ""}`} key={task.id}><input type="checkbox" aria-label={`Mark ${task.matter} complete`} checked={task.completed} onChange={() => toggleTask(task.id)} /><span><strong>{task.matter}</strong><small>{task.detail}</small></span>{task.action === "open-hearing" ? <button className="hd-task-action" type="button" onClick={() => onOpenHearing("arora-meridian")}>Open hearing<ArrowRight size={12} /></button> : <em className={task.tone}>{task.priority}</em>}</div>)
                : <p className="hd-empty-day">Nothing scheduled yet. Add a task for this date.</p>}
            </div>
          </div>
        </section>

        <div className="hd-side-stack">
          <section className="hd-card hd-resume" aria-label="Pick up where you left off">
            <Resume matter="Arora v. Meridian Estates Pvt. Ltd." workspace="Hearing Prep · Main Arguments" context="Reviewed limitation precedents and supporting documents." onClick={() => open("arora-meridian")} />
          </section>

          <section className="hd-card hd-attention">
            <CardHeader title="Needs attention now" action="View all" onAction={onGoToMatters} />
            <div>{attention.map((item) => (
              <article key={item.title}>
                <span className="hd-attn-top"><small>{item.matter}</small><b className={item.severity.toLowerCase()}><i />{item.severity}</b></span>
                <strong>{item.title}</strong>
                <p>{item.text}</p>
                <button onClick={() => open(item.id)}>{item.action}<ArrowRight size={13} /></button>
              </article>
            ))}</div>
          </section>
        </div>
      </div>
    </div>
  )
}

function Kpi({ icon: Icon, title, value, lines, onClick }: { icon: IconType; title: string; value: string; lines: string[]; onClick: () => void }) {
  return <button className="hd-kpi" onClick={onClick}><span className="hd-kpi-head"><span className="hd-kpi-symbol"><Icon size={16} /></span><small>{title}</small><ArrowRight size={14} /></span><span className="hd-kpi-body"><strong>{value}</strong><span className="hd-kpi-lines">{lines.map((line) => <i key={line}>{line}</i>)}</span></span></button>
}

function Resume({ matter, workspace, context, onClick }: { matter: string; workspace: string; context: string; onClick: () => void }) {
  return (
    <article className="hd-resume-body">
      <span className="hd-resume-lead">
        <span className="hd-resume-medallion"><History size={23} /></span>
        <span className="hd-resume-id">
          <em>Pick up where you left off</em>
          <strong>{matter}</strong>
          <small>{workspace}</small>
        </span>
        <button className="hd-resume-cta" onClick={onClick}>Resume<ArrowRight size={14} /></button>
      </span>
      <p>{context}</p>
    </article>
  )
}
