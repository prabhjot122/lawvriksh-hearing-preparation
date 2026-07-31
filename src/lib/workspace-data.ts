import {
  CalendarDays,
  FileText,
  GitCompare,
  LayoutGrid,
  ShieldCheck,
  StickyNote,
  SquarePen,
  type LucideIcon,
} from "lucide-react"

export type MatterPageKey =
  | "overview"
  | "documents"
  | "facts-review"
  | "drafts"
  | "notes"
  | "hearing-prep"
  | "docs-matrix"

export type MatterAttention = {
  documents: number
  factsReview: number
  hearingPrep: number
  docsMatrix: number
}

export type Matter = {
  id: string
  name: string
  caseNumber: string
  court: string
  stage: string
  practiceArea: string
  lastActivity: string
  updatedAt: number
  attention: MatterAttention
}

export const matters: Matter[] = [
  {
    id: "arora-meridian",
    name: "Arora v. Meridian Estates Pvt. Ltd.",
    caseNumber: "ARB.P. 428/2026",
    court: "Delhi High Court · Courtroom 18",
    stage: "Interim application",
    practiceArea: "Arbitration",
    lastActivity: "Updated today",
    updatedAt: 6,
    attention: { documents: 1, factsReview: 2, hearingPrep: 1, docsMatrix: 1 },
  },
  {
    id: "sharma-union",
    name: "Sharma v. Union of India",
    caseNumber: "W.P.(C) 1147/2026",
    court: "Supreme Court of India",
    stage: "Notice issued",
    practiceArea: "Civil · Writ",
    lastActivity: "Updated yesterday",
    updatedAt: 5,
    attention: { documents: 2, factsReview: 3, hearingPrep: 0, docsMatrix: 0 },
  },
  {
    id: "mehta-industries",
    name: "Mehta Industries — Contract Review",
    caseNumber: "CR/2026/0098",
    court: "Commercial · Arbitration cell",
    stage: "Drafting",
    practiceArea: "Commercial · Contract",
    lastActivity: "Updated 2 days ago",
    updatedAt: 4,
    attention: { documents: 1, factsReview: 0, hearingPrep: 0, docsMatrix: 2 },
  },
  {
    id: "kaur-estate",
    name: "Kaur Estate Matter",
    caseNumber: "O.S. 214/2025",
    court: "District Court · Rohini",
    stage: "Evidence",
    practiceArea: "Property",
    lastActivity: "Updated 5 days ago",
    updatedAt: 3,
    attention: { documents: 0, factsReview: 1, hearingPrep: 0, docsMatrix: 0 },
  },
  {
    id: "bansal-trust",
    name: "Bansal Family Trust — Succession",
    caseNumber: "T.S. 77/2026",
    court: "District Court · Saket",
    stage: "Filed",
    practiceArea: "Family · Succession",
    lastActivity: "Updated last week",
    updatedAt: 2,
    attention: { documents: 0, factsReview: 0, hearingPrep: 0, docsMatrix: 0 },
  },
]

export function getMatter(id: string | null): Matter | undefined {
  if (!id) return undefined
  return matters.find((matter) => matter.id === id)
}

export function getRecentMatters(count = 4): Matter[] {
  return [...matters].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, count)
}

export type MatterNavItem = {
  key: MatterPageKey
  label: string
  icon: LucideIcon
  counterKey?: keyof MatterAttention
}

export type MatterNavGroup = {
  id: string
  label: string
  items: MatterNavItem[]
}

export const matterNavGroups: MatterNavGroup[] = [
  {
    id: "case-record",
    label: "Case Record",
    items: [
      { key: "overview", label: "Overview", icon: LayoutGrid },
      { key: "documents", label: "Documents", icon: FileText, counterKey: "documents" },
      { key: "facts-review", label: "Facts Review", icon: ShieldCheck, counterKey: "factsReview" },
    ],
  },
  {
    id: "drafting",
    label: "Drafting",
    items: [
      { key: "drafts", label: "Drafts", icon: SquarePen },
      { key: "notes", label: "Notes", icon: StickyNote },
    ],
  },
  {
    id: "hearing",
    label: "Hearing",
    items: [
      { key: "hearing-prep", label: "Hearing Prep", icon: CalendarDays, counterKey: "hearingPrep" },
      { key: "docs-matrix", label: "Docs Matrix", icon: GitCompare, counterKey: "docsMatrix" },
    ],
  },
]

export function findMatterNavGroupId(page: MatterPageKey): string {
  return matterNavGroups.find((group) => group.items.some((item) => item.key === page))?.id ?? matterNavGroups[0].id
}

export function matterNavLabel(page: MatterPageKey): string {
  for (const group of matterNavGroups) {
    const item = group.items.find((entry) => entry.key === page)
    if (item) return item.label
  }
  return "Overview"
}

export type Playbook = {
  id: string
  title: string
  meta: string
  owner: "personal" | "chamber"
  updated: string
  updatedAt: number
  needsAttention?: string
}

export const playbooks: Playbook[] = [
  { id: "pb-bail", title: "Anticipatory bail — checklist", meta: "12 steps · Criminal", owner: "personal", updated: "Updated today", updatedAt: 6 },
  { id: "pb-injunction", title: "Interim injunction playbook", meta: "9 steps · Civil", owner: "chamber", updated: "Updated 2 days ago", updatedAt: 5, needsAttention: "New chamber precedent to review" },
  { id: "pb-arbitration", title: "Section 9 arbitration relief", meta: "7 steps · Arbitration", owner: "chamber", updated: "Updated 3 days ago", updatedAt: 4 },
  { id: "pb-contract", title: "Commercial contract review", meta: "15 steps · Commercial", owner: "personal", updated: "Updated 4 days ago", updatedAt: 3, needsAttention: "Missing indemnity clause template" },
  { id: "pb-notice", title: "Legal notice response", meta: "5 steps · General", owner: "personal", updated: "Updated last week", updatedAt: 2 },
  { id: "pb-succession", title: "Succession filing sequence", meta: "11 steps · Family", owner: "chamber", updated: "Updated last week", updatedAt: 1 },
]

export function getRecentPlaybooks(count = 4): Playbook[] {
  return [...playbooks].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, count)
}
export function getPersonalPlaybooks(): Playbook[] {
  return playbooks.filter((playbook) => playbook.owner === "personal")
}
export function getChamberPlaybooks(): Playbook[] {
  return playbooks.filter((playbook) => playbook.owner === "chamber")
}
export function getAttentionPlaybooks(): Playbook[] {
  return playbooks.filter((playbook) => playbook.needsAttention)
}

export type DocRow = { name: string; meta: string; status: "ready" | "review" | "missing" }
const docPool = [
  "Vakalatnama", "Memo of parties", "Index of documents", "Affidavit of service",
  "Written statement", "List of dates", "Power of attorney", "Court fee receipt",
]
export function matterDocuments(matter: Matter): DocRow[] {
  const readyCount = 4
  const reviewCount = matter.attention.documents
  const missingCount = matter.attention.documents > 1 ? 1 : 0
  const rows: DocRow[] = []
  docPool.slice(0, readyCount).forEach((name, index) => rows.push({ name, meta: `Filed · ${3 + index} pages`, status: "ready" }))
  for (let index = 0; index < reviewCount; index++) rows.push({ name: `Annexure ${String.fromCharCode(65 + index)} — supporting record`, meta: "Page numbers missing", status: "review" })
  for (let index = 0; index < missingCount; index++) rows.push({ name: "Original signed agreement", meta: "Mandatory in court", status: "missing" })
  return rows
}

export type FactRow = { fact: string; source: string; verified: boolean }
const factPool = [
  ["Date of execution of the agreement", "Original agreement, page 2"],
  ["Notice period agreed between parties", "Clause 14, termination notice"],
  ["Date of first breach alleged", "Client instruction note"],
  ["Amount claimed as damages", "Draft plaint, para 9"],
  ["Jurisdiction clause governing the dispute", "Agreement, clause 22"],
]
export function matterFacts(matter: Matter): FactRow[] {
  const unverified = matter.attention.factsReview
  return factPool.map(([fact, source], index) => ({ fact, source, verified: index >= unverified }))
}

export type DraftRow = { title: string; status: "Linked" | "Unlinked" | "In review"; updated: string }
export function matterDrafts(matter: Matter): DraftRow[] {
  const base: DraftRow[] = [
    { title: "Reply to legal notice", status: "Linked", updated: "2 days ago" },
    { title: "Interim application", status: "In review", updated: "4 days ago" },
    { title: "Client status update", status: "Unlinked", updated: "1 week ago" },
  ]
  return matter.attention.documents > 0 ? base : base.slice(0, 2)
}

export type NoteRow = { title: string; snippet: string; updated: string }
export function matterNotes(matter: Matter): NoteRow[] {
  return [
    { title: "Call with client", snippet: "Confirmed instructions on the termination notice and next steps for filing.", updated: "Yesterday" },
    { title: "Research — limitation period", snippet: "Limitation runs from the date of the last acknowledged communication.", updated: "3 days ago" },
    { title: `${matter.stage} — strategy note`, snippet: "Keep the interim relief argument narrow and evidence-led.", updated: "1 week ago" },
  ]
}

export type MatrixRow = { field: string; sourceA: string; sourceB: string; conflict: boolean }
export function matterMatrixRows(matter: Matter): MatrixRow[] {
  const rows: MatrixRow[] = [
    { field: "Cause title", sourceA: matter.name, sourceB: matter.name, conflict: false },
    { field: "Case number", sourceA: matter.caseNumber, sourceB: matter.caseNumber, conflict: false },
    { field: "Hearing date", sourceA: "12 August 2026", sourceB: matter.attention.docsMatrix > 0 ? "9 August 2026" : "12 August 2026", conflict: matter.attention.docsMatrix > 0 },
    { field: "Opposing counsel", sourceA: "R. Kapoor", sourceB: matter.attention.docsMatrix > 1 ? "R. Kapur" : "R. Kapoor", conflict: matter.attention.docsMatrix > 1 },
  ]
  return rows
}
