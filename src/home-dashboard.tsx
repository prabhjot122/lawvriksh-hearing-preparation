import {
  ArrowRight, Calendar, CircleAlert, FileText, FolderKanban, Phone, ScanText, Sparkles, Video,
} from "lucide-react"
import type { ComponentType } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { matters, type Matter } from "./lib/workspace-data"

type HomeProps = { onSelectMatter: (id: string) => void; onOpenHearing: (id: string) => void; onGoToAsk: () => void; onGoToMatters: () => void }

type ScheduleKind = "hearing" | "video" | "call" | "filing"

type ScheduleItem = {
  id: string
  when: string
  title: string
  subtitle: string
  kind: ScheduleKind
  matterId?: string
}

const todaySchedule: ScheduleItem[] = [
  { id: "today-arora", when: "11:30 AM", title: "Arora v. Meridian Estates Pvt. Ltd.", subtitle: "Hearing · Delhi High Court", kind: "hearing", matterId: "arora-meridian" },
  { id: "today-mehta", when: "3:00 PM", title: "Mehta Industries — Contract Review", subtitle: "Client call", kind: "video", matterId: "mehta-industries" },
  { id: "today-kaur", when: "5:00 PM", title: "Kaur Estate Matter", subtitle: "Call with client", kind: "call", matterId: "kaur-estate" },
]

const weekSchedule: ScheduleItem[] = [
  { id: "week-sharma", when: "5 Aug", title: "Sharma v. Union of India", subtitle: "Hearing · Supreme Court of India", kind: "hearing", matterId: "sharma-union" },
  { id: "week-bansal", when: "7 Aug", title: "Bansal Family Trust — Succession", subtitle: "Hearing · District Court, Saket", kind: "hearing", matterId: "bansal-trust" },
  { id: "week-arora", when: "8 Aug", title: "Arora v. Meridian Estates Pvt. Ltd.", subtitle: "Filing date · Written submissions", kind: "filing", matterId: "arora-meridian" },
  { id: "week-rathi", when: "9 Aug", title: "Rathi v. State of Punjab", subtitle: "Review hearing · High Court of P&H", kind: "hearing" },
]

const scheduleIcons: Record<ScheduleKind, typeof Calendar> = {
  hearing: Calendar,
  video: Video,
  call: Phone,
  filing: FileText,
}

function attentionCount(matter: Matter) {
  const { documents, factsReview, hearingPrep, docsMatrix } = matter.attention
  return documents + factsReview + hearingPrep + docsMatrix
}

type MatterHealth = "Healthy" | "Needs attention" | "High risk"

function matterHealth(matter: Matter): MatterHealth {
  const count = attentionCount(matter)
  if (count === 0) return "Healthy"
  if (count <= 3) return "Needs attention"
  return "High risk"
}

const healthStyles: Record<MatterHealth, string> = {
  Healthy: "border-transparent bg-[#dcfce7] text-[#166534]",
  "Needs attention": "border-transparent bg-[#fdf1d9] text-[#7a4a08]",
  "High risk": "border-transparent bg-[#fdeae7] text-[#8c1f14]",
}

function CardHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return <header className="hd-card-head"><h2>{title}</h2>{action && <button onClick={onAction}>{action}<ArrowRight size={13} /></button>}</header>
}

type IconType = ComponentType<{ size?: number; className?: string }>

function Kpi({ icon: Icon, title, value, lines, onClick }: { icon: IconType; title: string; value: string; lines: string[]; onClick: () => void }) {
  return <button className="hd-kpi" onClick={onClick}><span className="hd-kpi-head"><span className="hd-kpi-symbol"><Icon size={16} /></span><small>{title}</small><ArrowRight size={14} /></span><span className="hd-kpi-body"><strong>{value}</strong><span className="hd-kpi-lines">{lines.map((line) => <i key={line}>{line}</i>)}</span></span></button>
}

export function HomeDashboard({ onSelectMatter, onOpenHearing: _onOpenHearing, onGoToAsk, onGoToMatters }: HomeProps) {
  const open = (item: ScheduleItem) => { if (item.matterId) onSelectMatter(item.matterId) }
  return (
    <div className="home-dashboard">
      <div className="hd-page-grid">
        <div className="hd-main-col">
          <div className="hd-top-row">
            <section className="hd-greeting">
              <span>Sunday · 2 August 2026</span><h1>Good afternoon, Prabhjot</h1><p>Let's review your day and move your work forward.</p>
              <div><button className="secondary-button-lg" onClick={onGoToMatters}><FolderKanban size={16} />Browse matters</button><button className="primary-button-lg" onClick={onGoToAsk}><Sparkles size={16} />Ask LawVriksh</button></div>
            </section>

            <section className="hd-kpis" aria-label="Operational overview">
              <Kpi icon={CircleAlert} title="Matters with active blockers" value="4" lines={["2 waiting on external action", "2 require internal action"]} onClick={onGoToMatters} />
              <Kpi icon={ScanText} title="Critical review issues" value="7" lines={["2 fact contradictions", "5 critical OCR issues"]} onClick={onGoToMatters} />
            </section>
          </div>

          <section className="hd-card hd-matters-table">
            <CardHeader title="All matters" action="View all" onAction={onGoToMatters} />
            <div className="hd-matters-table-body">
              <Table containerClassName="rounded-lg border border-border bg-white">
                <TableHeader className="sticky top-0 z-10 bg-white">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="min-w-[220px] text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Matter</TableHead>
                    <TableHead className="min-w-[200px] text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Petitioner v. Respondent</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Type</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Stage</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Created</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {matters.map((matter) => (
                    <TableRow key={matter.id} className="cursor-pointer" onClick={() => onSelectMatter(matter.id)}>
                      <TableCell>
                        <div className="min-w-0">
                          <div className="truncate text-[12.5px] font-medium text-foreground">{matter.name}</div>
                          <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">{matter.caseNumber} · {matter.court}</p>
                        </div>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-[11.5px] text-foreground">{matter.petitioner} <span className="text-muted-foreground">v.</span> {matter.respondent}</TableCell>
                      <TableCell className="whitespace-nowrap text-[11.5px] text-muted-foreground">{matter.matterType}</TableCell>
                      <TableCell className="whitespace-nowrap text-[11.5px] text-muted-foreground">{matter.stage}</TableCell>
                      <TableCell className="whitespace-nowrap text-[11.5px] text-muted-foreground">{matter.createdDate}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={cn("h-[19px] gap-1 px-1.5 text-[10.5px] font-medium", healthStyles[matterHealth(matter)])}>
                          {matterHealth(matter)}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </section>
        </div>

        <aside className="hd-card hd-schedule">
          <CardHeader title="Upcoming schedule" action="Open full calendar" onAction={onGoToMatters} />
          <div className="hd-schedule-body">
            <ScheduleGroup label="Today" items={todaySchedule} onSelect={open} />
            <ScheduleGroup label="Upcoming this week" items={weekSchedule} onSelect={open} />
          </div>
          <footer className="hd-schedule-foot"><button onClick={onGoToMatters}>View full calendar<ArrowRight size={13} /></button></footer>
        </aside>
      </div>
    </div>
  )
}

function ScheduleGroup({ label, items, onSelect }: { label: string; items: ScheduleItem[]; onSelect: (item: ScheduleItem) => void }) {
  return (
    <div className="hd-schedule-group">
      <div className="hd-schedule-group-head"><h3>{label}</h3><span>{items.length}</span></div>
      {items.map((item) => {
        const Icon = scheduleIcons[item.kind]
        return (
          <button key={item.id} className="hd-schedule-item" onClick={() => onSelect(item)}>
            <span className="hd-schedule-when">{item.when}</span>
            <span className="hd-schedule-text"><strong>{item.title}</strong><small>{item.subtitle}</small></span>
            <span className="hd-schedule-icon"><Icon size={14} /></span>
          </button>
        )
      })}
    </div>
  )
}
