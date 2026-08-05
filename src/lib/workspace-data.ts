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
  petitioner: string
  respondent: string
  matterType: string
  createdDate: string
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
    petitioner: "R.K. Arora",
    respondent: "Meridian Estates Pvt. Ltd.",
    matterType: "Arbitration",
    createdDate: "12 Jun 2026",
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
    petitioner: "Vikram Sharma",
    respondent: "Union of India",
    matterType: "Civil",
    createdDate: "10 Jul 2026",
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
    petitioner: "Mehta Industries Pvt. Ltd.",
    respondent: "Skyline Logistics Pvt. Ltd.",
    matterType: "Commercial",
    createdDate: "20 Jun 2026",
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
    petitioner: "Simran Kaur",
    respondent: "Rohini Municipal Corporation",
    matterType: "Property",
    createdDate: "14 Nov 2025",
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
    petitioner: "Anil Bansal (Legal Heir)",
    respondent: "Deepak Bansal (Contesting Heir)",
    matterType: "Family",
    createdDate: "05 Jul 2026",
  },
]

export function getMatter(id: string | null): Matter | undefined {
  if (!id) return undefined
  return matters.find((matter) => matter.id === id)
}

export function getRecentMatters(count = 4): Matter[] {
  return [...matters].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, count)
}

export type Tone = "green" | "amber" | "red"

export type MatterOverviewBrief = {
  presidingAuthority: string
  starredDefault: boolean
  snapshot: {
    stage: string
    nextHearingDate: string
    nextHearingCourt: string
    readiness: string
    readinessNote: string
    readinessTone: Tone
    blocker: string
    blockerNote: string
    blockerTone: Tone
  }
  position: {
    paragraph: string
    side: string
    relief: string
    coreIssue: string
    latestUpdate: string
  }
  continueWork: {
    workspaceLabel: string
    title: string
    context: string
    lastActivity: string
    target: MatterPageKey
  }
  progression: { label: "Previous" | "Current" | "Next"; date: string; description: string }[]
  playbooks: { name: string; info: string; status: string }[]
}

export const matterOverviewBriefs: Record<string, MatterOverviewBrief> = {
  "arora-meridian": {
    presidingAuthority: "Justice A.K. Chawla",
    starredDefault: true,
    snapshot: {
      stage: "Interim protection application",
      nextHearingDate: "5 August 2026",
      nextHearingCourt: "Delhi High Court",
      readiness: "Partially complete",
      readinessNote: "2 pending items",
      readinessTone: "amber",
      blocker: "Client document awaited",
      blockerNote: "Certified board resolution not received",
      blockerTone: "red",
    },
    position: {
      paragraph: "We represent the petitioner in an arbitration-related interim protection matter before the Delhi High Court. The respondent has filed its reply. The matter is now listed for arguments on whether interim restraint over the disputed escrow release should continue pending arbitration.",
      side: "Petitioner",
      relief: "Interim restraint on release",
      coreIssue: "Interim protection pending arbitration",
      latestUpdate: "21 July 2026 · Court directed written submissions before the next date.",
    },
    continueWork: {
      workspaceLabel: "HEARING PREP",
      title: "Main Arguments",
      context: "You stopped while reviewing the limitation argument. 2 supporting sources are attached.",
      lastActivity: "Opened today",
      target: "hearing-prep",
    },
    progression: [
      { label: "Previous", date: "21 July 2026", description: "Court directed written submissions." },
      { label: "Current", date: "30 July 2026", description: "Reply filed by respondent; matter listed for arguments." },
      { label: "Next", date: "5 August 2026", description: "Hearing on interim protection application." },
    ],
    playbooks: [
      { name: "Interim Protection", info: "Hearing Prep · Arbitration · Delhi High Court", status: "Active" },
      { name: "Chamber Filing Standards", info: "General procedural rules", status: "Active" },
      { name: "Evidence & Annexure Review", info: "Document review workflow", status: "Active" },
    ],
  },
  "sharma-union": {
    presidingAuthority: "Justice R. Menon",
    starredDefault: false,
    snapshot: {
      stage: "Notice issued to respondents",
      nextHearingDate: "14 August 2026",
      nextHearingCourt: "Supreme Court of India",
      readiness: "Not started",
      readinessNote: "3 pending items",
      readinessTone: "red",
      blocker: "Counter affidavit awaited",
      blockerNote: "Union of India yet to file its reply",
      blockerTone: "red",
    },
    position: {
      paragraph: "We represent the petitioner in a constitutional challenge before the Supreme Court. Notice has been issued to the respondents. The matter awaits the Union's counter affidavit before the next round of arguments can be scheduled.",
      side: "Petitioner",
      relief: "Writ of mandamus",
      coreIssue: "Validity of the impugned notification",
      latestUpdate: "28 July 2026 · Notice issued; respondents granted four weeks to file counter.",
    },
    continueWork: {
      workspaceLabel: "DOCUMENTS",
      title: "OCR Review — Complaint.pdf",
      context: "You stopped while reviewing a flagged extraction on page 47.",
      lastActivity: "Opened yesterday",
      target: "documents",
    },
    progression: [
      { label: "Previous", date: "10 July 2026", description: "Writ petition filed and registered." },
      { label: "Current", date: "28 July 2026", description: "Notice issued to respondents." },
      { label: "Next", date: "14 August 2026", description: "Directions hearing before the Supreme Court." },
    ],
    playbooks: [
      { name: "Writ Petition Drafting Norms", info: "Constitutional · Supreme Court", status: "Active" },
      { name: "Chamber Filing Standards", info: "General procedural rules", status: "Active" },
      { name: "Evidence & Annexure Review", info: "Document review workflow", status: "Active" },
    ],
  },
  "mehta-industries": {
    presidingAuthority: "Internal — no tribunal assigned",
    starredDefault: false,
    snapshot: {
      stage: "Contract review — drafting stage",
      nextHearingDate: "Not applicable",
      nextHearingCourt: "No court hearing scheduled",
      readiness: "Ready for client review",
      readinessNote: "0 pending items",
      readinessTone: "green",
      blocker: "Signed NDA awaited",
      blockerNote: "Counterparty yet to countersign",
      blockerTone: "amber",
    },
    position: {
      paragraph: "We are advising Mehta Industries on a review of its commercial supply agreement. Markup has been circulated to the counterparty's legal team, and we are awaiting their comments before finalising the execution draft.",
      side: "Advisor to Mehta Industries",
      relief: "Not applicable",
      coreIssue: "Risk allocation under the indemnity clause",
      latestUpdate: "29 July 2026 · Draft markup shared with counterparty for comments.",
    },
    continueWork: {
      workspaceLabel: "DRAFTS",
      title: "Supply Agreement — Markup v3",
      context: "You stopped while revising the limitation of liability clause.",
      lastActivity: "Opened 2 days ago",
      target: "drafts",
    },
    progression: [
      { label: "Previous", date: "18 July 2026", description: "Initial draft reviewed and markup started." },
      { label: "Current", date: "29 July 2026", description: "Markup shared with counterparty." },
      { label: "Next", date: "6 August 2026", description: "Counterparty comments expected." },
    ],
    playbooks: [
      { name: "Chamber Filing Standards", info: "General procedural rules", status: "Active" },
      { name: "Evidence & Annexure Review", info: "Document review workflow", status: "Active" },
      { name: "Arbitration Reference Practices", info: "Commercial · Arbitration cell", status: "Active" },
    ],
  },
  "kaur-estate": {
    presidingAuthority: "Judge S. Verma",
    starredDefault: false,
    snapshot: {
      stage: "Evidence — witness examination",
      nextHearingDate: "19 August 2026",
      nextHearingCourt: "District Court · Rohini",
      readiness: "Partially complete",
      readinessNote: "1 pending item",
      readinessTone: "amber",
      blocker: "Client document awaited",
      blockerNote: "Certified title deed not received",
      blockerTone: "red",
    },
    position: {
      paragraph: "We represent the plaintiff in a property suit currently at the evidence stage. Examination-in-chief of the second witness is underway. The certified title deed requested from the client remains outstanding.",
      side: "Plaintiff",
      relief: "Declaration of title and possession",
      coreIssue: "Proof of title over the disputed property",
      latestUpdate: "26 July 2026 · Examination-in-chief of PW-2 recorded in part.",
    },
    continueWork: {
      workspaceLabel: "FACTS REVIEW",
      title: "Verify Title Chain",
      context: "You stopped while cross-checking the chain of title against the sale deed.",
      lastActivity: "Opened 3 days ago",
      target: "facts-review",
    },
    progression: [
      { label: "Previous", date: "12 July 2026", description: "PW-1 examination concluded." },
      { label: "Current", date: "26 July 2026", description: "PW-2 examination-in-chief underway." },
      { label: "Next", date: "19 August 2026", description: "Continuation of PW-2 examination." },
    ],
    playbooks: [
      { name: "Evidence & Annexure Review", info: "Document review workflow", status: "Active" },
      { name: "Chamber Filing Standards", info: "General procedural rules", status: "Active" },
      { name: "Writ Petition Drafting Norms", info: "Reference only", status: "Active" },
    ],
  },
  "bansal-trust": {
    presidingAuthority: "Judge N. Kapoor",
    starredDefault: false,
    snapshot: {
      stage: "Succession petition — filed",
      nextHearingDate: "21 August 2026",
      nextHearingCourt: "District Court · Saket",
      readiness: "Ready",
      readinessNote: "0 pending items",
      readinessTone: "green",
      blocker: "No active blocker",
      blockerNote: "Nothing pending from the client",
      blockerTone: "green",
    },
    position: {
      paragraph: "We represent the petitioners in a succession matter concerning the Bansal family trust. The petition has been filed and admitted. The matter is listed for the respondents' appearance.",
      side: "Petitioner",
      relief: "Grant of succession certificate",
      coreIssue: "Entitlement of legal heirs under the family settlement",
      latestUpdate: "22 July 2026 · Petition admitted; notice ordered to respondents.",
    },
    continueWork: {
      workspaceLabel: "NOTES",
      title: "Family Settlement — Strategy Note",
      context: "You stopped while outlining the heirs' entitlement under the 2014 settlement.",
      lastActivity: "Opened last week",
      target: "notes",
    },
    progression: [
      { label: "Previous", date: "8 July 2026", description: "Succession petition drafted and filed." },
      { label: "Current", date: "22 July 2026", description: "Petition admitted; notice ordered." },
      { label: "Next", date: "21 August 2026", description: "Respondents' appearance." },
    ],
    playbooks: [
      { name: "Chamber Filing Standards", info: "General procedural rules", status: "Active" },
      { name: "Evidence & Annexure Review", info: "Document review workflow", status: "Active" },
      { name: "Arbitration Reference Practices", info: "Reference only", status: "Active" },
    ],
  },
}

export function getMatterOverviewBrief(matter: Matter): MatterOverviewBrief {
  return matterOverviewBriefs[matter.id] ?? {
    presidingAuthority: "Not assigned",
    starredDefault: false,
    snapshot: {
      stage: matter.stage,
      nextHearingDate: "Not scheduled",
      nextHearingCourt: matter.court,
      readiness: "Not started",
      readinessNote: "Review pending",
      readinessTone: "amber",
      blocker: "None on record",
      blockerNote: "Nothing pending from the client",
      blockerTone: "green",
    },
    position: {
      paragraph: `We are handling this ${matter.practiceArea.toLowerCase()} matter, currently at the ${matter.stage.toLowerCase()} stage before the ${matter.court}.`,
      side: "Not specified",
      relief: "Not specified",
      coreIssue: matter.stage,
      latestUpdate: `${matter.lastActivity}.`,
    },
    continueWork: {
      workspaceLabel: "DOCUMENTS",
      title: "Resume review",
      context: "Pick up where you left off on this matter.",
      lastActivity: matter.lastActivity,
      target: "documents",
    },
    progression: [
      { label: "Previous", date: "—", description: "No prior milestone on record." },
      { label: "Current", date: "—", description: matter.stage },
      { label: "Next", date: "—", description: "No upcoming milestone on record." },
    ],
    playbooks: [
      { name: "Chamber Filing Standards", info: "General procedural rules", status: "Active" },
      { name: "Evidence & Annexure Review", info: "Document review workflow", status: "Active" },
    ],
  }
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
