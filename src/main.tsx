import { StrictMode, useCallback, useMemo, useRef, useState } from "react"
import type { RefObject } from "react"
import { createRoot } from "react-dom/client"
import { useChat } from "@ai-sdk/react"
import { createChat } from "@shadcn/helpers/ai-sdk"
import type { UIMessage } from "ai"
import ReactMarkdown from "react-markdown"
import { Background, ReactFlow, useReactFlow } from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  FileSpreadsheet,
  FolderKanban,
  FolderOpen,
  Languages,
  Link2,
  Mic,
  Network,
  Plus,
  RotateCcw,
  Search,
  SendHorizontal,
  SquarePen,
  StickyNote,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
  Maximize2,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { HearingPreparationPage, type HearingPreparationPhase } from "./hearing-preparation"
import { AppSidebar, type AskHistoryItem, type AskMode, type GlobalPage } from "./sidebar"
import {
  MattersListPage,
  MatterDocsMatrixPage,
  MatterDocumentsPage,
  MatterDraftsPage,
  MatterFactsReviewPage,
  MatterNotesPage,
  MatterOverviewPage,
  MatterPageHeader,
  matterPageTitle,
} from "./matter-pages"
import { HomeDashboard } from "./home-dashboard"
import { PlaybooksPage } from "./playbooks"
import { getMatter, getMatterOverviewBrief, matters as workspaceMatters, type MatterPageKey } from "@/lib/workspace-data"
import "./style.css"
import "./sidebar.css"
import "./playbooks.css"
import "./matter-pages.css"
import "./home-dashboard.css"
import "./hearing-preparation.css"

type Mode = "chat" | "draft"
type LinkStatus = "Linked" | "Unlinked"

type HistoryItem = {
  id: string
  title: string
  mode: Mode
  status?: LinkStatus
  prompt: string
  response: string
  document?: boolean
}

function DisputeTag({ label, values }: { label: string; values: string }) {
  return (
    <div className="dispute-tag not-typeset" data-not-typeset>
      <span className="dispute-icon">!</span>
      <div><strong>Disputed â€” {label}</strong><span>{values}</span></div>
    </div>
  )
}

function LegalBrief() {
  return (
    <div className="legal-brief">
      <div className="typeset typeset-chat assistant-copy max-w-[37em]">
        <ReactMarkdown>{`## From your documents

This matter involves proceedings with **materially inconsistent information** across the documents provided. The records should be reconciled before any case summary or filing is treated as final.

### Case identification

**Case titles.** The record uses several variants, including *Petitioner(s) v. Indian Young Lawyers Association*, *Tushar Mehta v. Supreme Court of India*, *Sabarimala Temple Board v. Rajeev Ranjan Thukral*, and *Kantar Rajevaru v. Indian Young Lawyers Association*.

**Parties.** Rajeev Ranjan Thukral, Tushar Mehta, Kantar Rajevaru, and Kantaraju Rajeevaru appear as petitioners in different documents. The Indian Young Lawyers Association, Supreme Court of India, and Sabarimala Temple Board are each identified as respondents in parts of the record.`}</ReactMarkdown>
      </div>
      <section className="inline-disputes not-typeset" data-not-typeset aria-label="Disputed parties">
        <DisputeTag label="Plaintiff name" values={'Rajeev Ranjan Thukral Â· Tushar Mehta Â· Kantar Rajevaru'} />
        <DisputeTag label="Defendant name" values={'Indian Young Lawyers Association Â· Supreme Court of India'} />
      </section>
      <div className="typeset typeset-chat assistant-copy max-w-[37em]">
        <ReactMarkdown>{`### Legal framework and dates

**Authorities referenced.** The papers refer to the Fourteenth Amendment, Articles 15, 25(2), 29 and 51A(h), as well as the *Inamdar* case.

**Dates.** Hearing references include *2023* and *End of day's proceedings*. Judgment dates appear as **14 November 2019**, **8 April 2026**, and **9 April 2026**. The decision date cannot yet be treated as settled.`}</ReactMarkdown>
      </div>
      <section className="inline-disputes not-typeset" data-not-typeset aria-label="Disputed dates">
        <DisputeTag label="Hearing date" values={'2023 Â· End of dayâ€™s proceedings'} />
        <DisputeTag label="Judgment date" values={'14 Nov 2019 Â· 8 Apr 2026 Â· 9 Apr 2026'} />
      </section>
      <div className="typeset typeset-chat assistant-copy max-w-[37em]">
        <ReactMarkdown>{`### Community and expert input

The documents refer to concerns of *all segments of the community* and a *religious denomination*. The cited expert work is *An Introduction to the Study of the Law of the Constitution* by A.V. Dicey.

### What to resolve next

1. Confirm the authoritative cause title and party array from the court record.
2. Verify the hearing and judgment dates against the signed order or certified copy.
3. Link each proposition to its source document before relying on it.`}</ReactMarkdown>
      </div>
    </div>
  )
}

function CitationControls({ graphRef }: { graphRef: RefObject<HTMLDivElement | null> }) {
  const { zoomIn, zoomOut } = useReactFlow()
  return (
    <div className="citation-controls not-typeset" data-not-typeset>
      <button onClick={() => void zoomIn()} aria-label="Zoom in"><ZoomIn size={15} /></button>
      <button onClick={() => void zoomOut()} aria-label="Zoom out"><ZoomOut size={15} /></button>
      <button onClick={() => void graphRef.current?.requestFullscreen()} aria-label="Open citation map full screen"><Maximize2 size={15} /></button>
    </div>
  )
}

function SourcesPanel({
  sources,
  onDetailChange,
}: {
  sources: typeof documentSources
  onDetailChange: (open: boolean) => void
}) {
  const [view, setView] = useState<"sources" | "map">("sources")
  const [selectedSource, setSelectedSource] = useState<(typeof documentSources)[number] | null>(null)
  const graphRef = useRef<HTMLDivElement>(null)

  return (
    <aside className={`sources-panel ${view === "map" ? "show-map" : ""}`} aria-label="Sources and citation map">
      <div className="sources-header">
        <div><span className="sources-eyebrow">Evidence for this response</span><strong>{selectedSource ? selectedSource.title : view === "map" ? "Citation map" : "Sources"}</strong></div>
      </div>
          {selectedSource ? (
            <div className="evidence-viewer pdf-viewer">
              <div className="viewer-toolbar"><button className="source-back" onClick={() => { setSelectedSource(null); setView("sources"); onDetailChange(false) }}><ChevronLeft size={15} /> All sources</button><span>Document preview</span></div>
              <article className="pdf-page">
                <p className="pdf-kicker">LawVriksh source document</p>
                <h2>{selectedSource.title}</h2>
                <p><strong>Document extract</strong></p>
                <p>This is a dummy PDF preview. It shows the material cited for this response, including the relevant case reference, date, and legal proposition.</p>
                <h3>Relevant passage</h3>
                <p>The record identifies the case parties and refers to the constitutional provisions considered by the court. The source should be checked against the certified record before use.</p>
                <h3>Linked to this response</h3>
                <ul><li>Case identification</li><li>Disputed dates</li><li>Authorities referenced</li></ul>
              </article>
            </div>
          ) : (
            <Tabs value={view} onValueChange={(value) => { const nextView = value as "sources" | "map"; setView(nextView); onDetailChange(nextView === "map") }} className="sources-tabs flex-col">
              <TabsList className="w-full shrink-0">
                <TabsTrigger value="sources"><FileText /> Sources</TabsTrigger>
                <TabsTrigger value="map"><Network /> Citation map</TabsTrigger>
              </TabsList>
              <TabsContent value="sources" className="source-list flex-none">
              <p className="source-intro">Documents cited in this response</p>
              {sources.map((source) => (
                <button className="source-item" key={source.id} onClick={() => { setSelectedSource(source); onDetailChange(true) }}>
                  <FileText size={16} />
                  <span><strong>{source.title}</strong><small>{source.meta}</small></span>
                </button>
              ))}
              <button className="view-citation-map" onClick={() => { setView("map"); onDetailChange(true) }}>View citation map <Network size={15} /></button>
              </TabsContent>
              <TabsContent value="map" className="evidence-viewer citation-map-shell h-[360px] flex-none" ref={graphRef}>
                  <ReactFlow className="citation-flow" nodes={citationNodes} edges={citationEdges} fitView fitViewOptions={{ padding: 0.22 }} onInit={(instance) => requestAnimationFrame(() => instance.fitView({ padding: 0.22 }))} nodesDraggable={false} nodesConnectable={false} elementsSelectable={false} proOptions={{ hideAttribution: true }}>
                    <Background color="#e4e4e7" gap={18} size={1} />
                    <CitationControls graphRef={graphRef} />
                  </ReactFlow>
                  <div className="citation-legend"><span><i className="legend-answer" /> Answer</span><span><i className="legend-statute" /> Statutory source</span><span><i className="legend-case" /> Case law</span><span><i className="legend-document" /> Document</span></div>
              </TabsContent>
            </Tabs>
          )}
    </aside>
  )
}

const documentSources = [
  { id: "s1", title: "Sabarimala briefing note", meta: "Document excerpt Â· 4 references" },
  { id: "s2", title: "Article 25(2) research note", meta: "Statutory source Â· 3 references" },
  { id: "s3", title: "Indian Young Lawyers Association record", meta: "Case law source Â· 2 references" },
  { id: "s4", title: "A.V. Dicey â€” constitutional law", meta: "Expert material Â· 1 reference" },
]

const alternateDocumentSources = [
  { id: "s1", title: "Hearing transcript â€” 9 April 2026", meta: "Document excerpt Â· 6 references" },
  { id: "s2", title: "Party-name comparison sheet", meta: "Case record Â· 4 references" },
  { id: "s3", title: "Sabarimala decision bundle", meta: "Case law source Â· 3 references" },
  { id: "s4", title: "Constitutional provisions digest", meta: "Statutory source Â· 2 references" },
]

const sourceSets = [documentSources, alternateDocumentSources]


const citationNodes = [
  { id: "question", position: { x: 292, y: 14 }, data: { label: <div><b>Your question</b><span>Summarize this matter</span></div> }, className: "citation-node question-node" },
  { id: "answer", position: { x: 260, y: 126 }, data: { label: <div><b>From your documents</b><span>Legal brief with conflicts</span></div> }, className: "citation-node answer-node" },
  { id: "statute-1", position: { x: 16, y: 225 }, data: { label: <div><b>Article 15</b><span>Equality and non-discrimination</span></div> }, className: "citation-node statute-node" },
  { id: "statute-2", position: { x: 16, y: 314 }, data: { label: <div><b>Article 25(2)</b><span>Religious practice context</span></div> }, className: "citation-node statute-node" },
  { id: "case-1", position: { x: 562, y: 225 }, data: { label: <div><b>Tushar Mehta v. SCI</b><span>Case law reference</span></div> }, className: "citation-node case-node" },
  { id: "case-2", position: { x: 562, y: 314 }, data: { label: <div><b>Sabarimala Temple Board</b><span>Case law reference</span></div> }, className: "citation-node case-node" },
  { id: "doc-1", position: { x: 222, y: 423 }, data: { label: <div><b>Judgment briefing</b><span>Document excerpt</span></div> }, className: "citation-node document-node" },
  { id: "doc-2", position: { x: 407, y: 423 }, data: { label: <div><b>Hearing transcript</b><span>Document excerpt</span></div> }, className: "citation-node document-node" },
]

const citationEdges = [
  { id: "q-a", source: "question", target: "answer", animated: true },
  { id: "a-s1", source: "answer", target: "statute-1", label: "cites" },
  { id: "a-s2", source: "answer", target: "statute-2", label: "cites" },
  { id: "a-c1", source: "answer", target: "case-1", label: "cites" },
  { id: "a-c2", source: "answer", target: "case-2", label: "cites" },
  { id: "a-d1", source: "answer", target: "doc-1", label: "supports" },
  { id: "a-d2", source: "answer", target: "doc-2", label: "supports" },
]

const legalBrief = `## From your documents

This matter involves proceedings with **materially inconsistent information** across the documents provided. The records should be reconciled before any case summary or filing is treated as final.

### Case identification

**Case titles.** The record uses several variants, including *Petitioner(s) v. Indian Young Lawyers Association*, *Tushar Mehta v. Supreme Court of India*, *Sabarimala Temple Board v. Rajeev Ranjan Thukral*, and *Kantar Rajevaru v. Indian Young Lawyers Association*.

**Parties.** Rajeev Ranjan Thukral, Tushar Mehta, Kantar Rajevaru, and Kantaraju Rajeevaru appear as petitioners in different documents. The Indian Young Lawyers Association, Supreme Court of India, and Sabarimala Temple Board are each identified as respondents in parts of the record.

### Legal framework and dates

**Authorities referenced.** The papers refer to the Fourteenth Amendment, Articles 15, 25(2), 29 and 51A(h), as well as the *Inamdar* case.

**Dates.** Hearing references include *2023* and *End of day's proceedings*. Judgment dates appear as **14 November 2019**, **8 April 2026**, and **9 April 2026**. The decision date cannot yet be treated as settled.

### Community and expert input

The documents refer to concerns of *all segments of the community* and a *religious denomination*. The cited expert work is *An Introduction to the Study of the Law of the Constitution* by A.V. Dicey.

### What to resolve next

1. Confirm the authoritative cause title and party array from the court record.
2. Verify the hearing and judgment dates against the signed order or certified copy.
3. Link each proposition below to the source document before relying on it.`

const history: HistoryItem[] = [
  {
    id: "matter-summary",
    title: "Summarize Sharma matter",
    mode: "chat",
    prompt: "Summarize the Sharma v. Union of India matter.",
    response:
      "## Matter summary\n\nThe matter concerns an administrative challenge involving **Sharma v. Union of India**. The immediate priorities are:\n\n- confirm the chronology of notices;\n- verify whether all supporting annexures are on file; and\n- prepare the next hearing brief.\n\nThe record is generally complete, but the latest client instruction should be confirmed.",
  },
  {
    id: "red-flags",
    title: "Review indemnity clause",
    mode: "chat",
    prompt: "What are the red flags in this indemnity clause?",
    response:
      "## Key red flags\n\n1. The indemnity is **uncapped**.\n2. It covers indirect losses without a clear exclusion.\n3. The notice and defence-control provisions are incomplete.\n\nA balanced revision should add a liability cap, exclude consequential loss, and define control of third-party claims.",
  },
  {
    id: "notice-draft",
    title: "Reply to legal notice",
    mode: "draft",
    status: "Linked",
    prompt: "Draft a reply to the legal notice in the Sharma matter.",
    response:
      "## Draft prepared\n\nI prepared a measured response that preserves all rights, disputes the unsupported allegations, and requests the documents relied upon by the sender.\n\n### Included in the draft\n\n- preliminary objections;\n- paragraph-wise response;\n- reservation of rights; and\n- request for supporting records.",
    document: true,
  },
  {
    id: "client-update",
    title: "Client status update",
    mode: "draft",
    status: "Unlinked",
    prompt: "Prepare a client update for Mehta Industries.",
    response:
      "## Client update prepared\n\nThe update explains the current position, the documents still required, and the next decision date in plain language.\n\nIt is ready for review before being linked to a matter.",
    document: true,
  },
  {
    id: "hearing-note",
    title: "Hearing preparation note",
    mode: "draft",
    status: "Linked",
    prompt: "Create a preparation note for the next hearing.",
    response:
      "## Hearing note prepared\n\nThe note contains the factual chronology, issues for determination, authorities to carry, and a concise oral-submission structure.",
    document: true,
  },
]

function fixtureMessages(item?: HistoryItem): UIMessage[] {
  if (!item) return []
  const fixture = createChat().user(item.prompt).assistant(({ writer }) => {
    writer.reasoning("Reviewed the saved matter context.", { mode: "instant" })
    writer.text(item.response, { mode: "instant" })
    if (item.document) {
      writer.file({
        filename: `${item.title.replaceAll(" ", "-").toLowerCase()}.docx`,
        mediaType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        url: "data:text/plain;charset=utf-8,LawVriksh%20draft%20document",
      })
    }
  })
  return fixture.get()
}

function buildTransport(mode: Mode, messages: UIMessage[]) {
  const fixture = createChat({ messages })
  return {
    initialMessages: fixture.get(),
    transport: fixture.transport({
      delayMs: 24,
      fallback: ({ writer }) => {
        if (mode === "draft") {
          writer.stepStart()
          writer.reasoning("Reading your drafting instructions and selected context.")
          writer.sleep(450)
          writer.stepStart()
          writer.reasoning("Structuring the clauses and checking tone.")
          writer.sleep(550)
          writer.stepStart()
          writer.reasoning("Preparing the document and final review.")
          writer.sleep(400)
          writer.sleep(250)
          writer.text(
            "## Draft ready\n\nI prepared a structured first draft based on your instructions.\n\n### What I included\n\n- a clear opening and statement of purpose;\n- the relevant factual and legal position;\n- appropriately reserved rights; and\n- a practical closing with the next required action.\n\nReview the names, dates, and matter-specific facts before using the document.",
            { delayMs: 32 },
          )
          writer.file({
            filename: "LawVriksh-draft.docx",
            mediaType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            url: "data:text/plain;charset=utf-8,LawVriksh%20draft%20document",
          })
          return
        }

        writer.stepStart()
        writer.reasoning("Understanding the question and checking the matter context.")
        writer.sleep(450)
        writer.stepStart()
        writer.reasoning("Identifying the key legal and practical issues.")
        writer.sleep(450)
        writer.sleep(250)
        writer.text(legalBrief, { delayMs: 32 })
      },
    }),
  }
}

function DocumentCard({ onOpen }: { onOpen: () => void }) {
  const download = () => {
    const blob = new Blob(
      ["LawVriksh draft\n\nThis is a dummy downloadable document generated for the prototype."],
      { type: "text/plain" },
    )
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "LawVriksh-draft.docx"
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="document-card not-typeset" data-not-typeset>
      <div className="document-icon"><FileText size={19} /></div>
      <div className="document-meta">
        <strong>LawVriksh draft</strong>
        <span>Document Â· DOCX</span>
      </div>
      <Button variant="outline" size="sm" onClick={onOpen}>Open</Button>
      <Button variant="ghost" size="icon-sm" aria-label="Download document" onClick={download}>
        <Download size={16} />
      </Button>
    </div>
  )
}

function ReasoningPart({ text, active }: { text: string; active: boolean }) {
  return (
    <Marker role={active ? "status" : undefined} variant={active ? "border" : "default"} className="reasoning-marker">
      <MarkerIcon>{active ? <Spinner /> : <Check />}</MarkerIcon>
      <MarkerContent className={active ? "shimmer" : ""}>{text}</MarkerContent>
    </Marker>
  )
}

function MessageThread({
  messages,
  status,
  onOpenDocument,
  mode,
  activeSourceMessageId,
  onSelectSources,
}: {
  messages: UIMessage[]
  status: string
  onOpenDocument: () => void
  mode: Mode
  activeSourceMessageId: string
  onSelectSources: (messageId: string) => void
}) {
  const busy = status === "submitted" || status === "streaming"
  return (
    <div className="conversation">
      {messages.map((message, messageIndex) => (
        <div className={`message-row ${message.role}`} key={message.id}>
          {message.role === "user" ? (
            <div className="user-message">
              {message.parts.map((part, index) => part.type === "text" ? <span key={index}>{part.text}</span> : null)}
            </div>
          ) : (
            <div className="assistant-message">
              {message.parts.map((part, index) => {
                if (part.type === "reasoning") {
                  const isLast = messageIndex === messages.length - 1 && index === message.parts.length - 1 && busy
                  return <ReasoningPart key={index} text={part.text} active={isLast} />
                }
                if (part.type === "step-start") {
                  return <Marker key={index} variant="separator" className="step-marker"><MarkerContent>Next step</MarkerContent></Marker>
                }
                if (part.type === "text") {
                  const isDocumentBrief = mode === "chat" && part.text.includes("## From your documents")
                  return isDocumentBrief
                    ? <LegalBrief key={index} />
                    : <div className="typeset typeset-chat assistant-copy max-w-[37em]" key={index}><ReactMarkdown>{part.text}</ReactMarkdown></div>
                }
                if (part.type === "file") {
                  return <DocumentCard key={index} onOpen={onOpenDocument} />
                }
                return null
              })}
              {!busy && <div className="message-actions">
                <button aria-label="Copy response"><Copy size={15} /></button>
                <button aria-label="Regenerate response"><RotateCcw size={15} /></button>
                {mode === "chat" && <>
                  <button className="message-text-action" aria-label="Save response to note"><BookOpen size={14} />Save to Note</button>
                  <button className={`message-text-action source-action ${activeSourceMessageId === message.id ? "active" : ""}`} onClick={() => onSelectSources(message.id)} aria-label={`Show ${documentSources.length} sources for this response`}><Network size={14} />{documentSources.length} sources</button>
                </>}
                <span>Just now</span>
              </div>}
            </div>
          )}
        </div>
      ))}
      {status === "submitted" && (
        <Marker role="status" className="reasoning-marker">
          <MarkerIcon><Spinner /></MarkerIcon>
          <MarkerContent className="shimmer">Connecting to workspace context</MarkerContent>
        </Marker>
      )}
    </div>
  )
}

function Composer({
  mode,
  input,
  setInput,
  submit,
  busy,
  defaultMatter,
}: {
  mode: Mode
  input: string
  setInput: (value: string) => void
  submit: () => void
  busy: boolean
  defaultMatter?: string
}) {
  const [template, setTemplate] = useState("Choose template")
  const [language, setLanguage] = useState("English")
  const [matter, setMatter] = useState(defaultMatter ?? (mode === "draft" ? "" : "All Matters"))
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false)
  const [contextDialogOpen, setContextDialogOpen] = useState(false)
  const [matterSearch, setMatterSearch] = useState("")
  const [fileSearch, setFileSearch] = useState("")
  const matters = [
    { name: "All Matters", meta: "Every matter in your workspace", icon: FolderKanban },
    ...workspaceMatters.map((item) => ({ name: item.name, meta: `${item.court} · ${item.practiceArea}`, icon: FolderKanban })),
  ]
  const templates = ["Legal notice reply", "Client update", "Contract addendum", "Hearing note", "Anticipatory bail application"]
  const workspaceFiles = [
    { name: "FIR copy - Sharma matter.pdf", meta: "Linked to Sharma v. Union of India", type: "PDF", status: "Ready", icon: FileText },
    { name: "Client instruction note.docx", meta: "Uploaded to Mehta Industries", type: "DOCX", status: "Processing", icon: FileText },
    { name: "Evidence chronology.xlsx", meta: "Linked to Kaur Estate Matter", type: "XLSX", status: "Needs attention", icon: FileSpreadsheet },
    { name: "Hearing order - 9 April.pdf", meta: "Uploaded to Sharma v. Union of India", type: "PDF", status: "Ready", icon: FileText },
  ]
  const visibleMatters = matters.filter((item) => item.name.toLowerCase().includes(matterSearch.toLowerCase()))
  const selectedMatter = matters.find((item) => item.name === matter)
  const draftNeedsMatter = mode === "draft" && !matter
  const MatterIcon = selectedMatter?.icon ?? FolderOpen
  const visibleFiles = workspaceFiles.filter((file) => `${file.name} ${file.meta}`.toLowerCase().includes(fileSearch.toLowerCase()))

  return (
    <div className="composer">
      <textarea
        aria-label={mode === "draft" ? "Describe a document to draft" : "Message LawVriksh"}
        onChange={(event) => setInput(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault()
            submit()
          }
        }}
        placeholder={mode === "draft" ? "e.g. Draft a bail application" : "Ask a legal query"}
        rows={2}
        value={input}
      />
      <div className="composer-footer">
        <div className="composer-left">
          {mode === "draft" ? (
            <Button variant="ghost" size="icon-sm" onClick={() => setContextDialogOpen(true)} aria-label="Attach context"><Plus size={19} /></Button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Add context" />}>
                <Plus size={19} />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="bottom" align="start" sideOffset={8} className="w-56">
                <DropdownMenuItem onClick={() => setMatter("All Matters")}><FileText /> Upload file</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setMatter("All Matters")}><Link2 /> Link file</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <div className="matter-selector-wrap">
            <DropdownMenu>
              <DropdownMenuTrigger render={<button className={`matter-selector ${draftNeedsMatter ? "needs-matter" : ""}`} aria-label="Select matter" />}>
                {draftNeedsMatter ? <AlertTriangle size={14} /> : <MatterIcon size={14} />} {draftNeedsMatter ? "Select matter" : matter} <ChevronDown size={14} />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="bottom" align="start" sideOffset={8} className="matter-menu">
                {draftNeedsMatter && <div className="matter-menu-warning"><AlertTriangle size={15} /><span>Select a matter to add the right case context to this draft.</span></div>}
                <label className="matter-search"><Search size={15} /><input value={matterSearch} onChange={(event) => setMatterSearch(event.target.value)} placeholder="Search matters" /></label>
                <div className="matter-options">
                  {visibleMatters.filter((item) => mode === "chat" || item.name !== "All Matters").map((item) => {
                    const Icon = item.icon
                    return <button className="matter-option" key={item.name} onClick={() => setMatter(item.name)}><Icon size={16} /><span><strong>{item.name}</strong><small>{item.meta}</small></span>{matter === item.name && <Check size={15} />}</button>
                  })}
                  {!visibleMatters.length && <p className="matter-empty">No matters match that search.</p>}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            {draftNeedsMatter && <span className="matter-tooltip" role="tooltip">Choose a matter to keep this draft with the right case and give it the details it needs. Without one, the draft will only use what you type and will not be saved in a matter.</span>}
          </div>

          {mode === "draft" && (
            <>
              <button className="template-button" onClick={() => setTemplateDialogOpen(true)}>{template}</button>
              <DropdownMenu>
                <DropdownMenuTrigger render={<button className="mode-control" />}>
                  <Languages size={15} /> {language} <ChevronDown size={14} />
                </DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="start">
                  {["English", "Hindi", "Punjabi"].map((name) => (
                    <DropdownMenuItem key={name} onClick={() => setLanguage(name)}>{name}</DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          )}
        </div>
        <div className="composer-right">
          <button className="composer-icon" aria-label="Voice input"><Mic size={18} /></button>
          <button className="send" disabled={!input.trim() || busy} onClick={submit} aria-label="Send message">
            {busy ? <Spinner /> : <SendHorizontal size={18} />}
          </button>
        </div>
      </div>
      {templateDialogOpen && (
        <div className="template-dialog-backdrop" role="dialog" aria-modal="true" aria-label="Choose a template">
          <div className="template-dialog">
            <div className="template-dialog-header">
              <div><span>Draft template</span><strong>Choose a template</strong></div>
              <button onClick={() => setTemplateDialogOpen(false)} aria-label="Close template dialog"><X size={17} /></button>
            </div>
            <div className="template-options">
              {templates.map((name) => <button key={name} onClick={() => { setTemplate(name); setTemplateDialogOpen(false) }}>{name}</button>)}
            </div>
          </div>
        </div>
      )}
      {contextDialogOpen && (
        <div className="context-dialog-backdrop" role="dialog" aria-modal="true" aria-label="Attach context">
          <div className="context-dialog">
            <div className="context-dialog-header"><div><span>Draft context</span><strong>Add documents to this draft</strong><p>Choose existing files or add a new one to give this draft more detail.</p></div><button onClick={() => setContextDialogOpen(false)} aria-label="Close context dialog"><X size={17} /></button></div>
            <div className="drop-zone"><Upload size={21} /><strong>Drop files here</strong><span>or choose a file from your computer</span><button>Browse files</button></div>
            <label className="file-search"><Search size={16} /><input value={fileSearch} onChange={(event) => setFileSearch(event.target.value)} placeholder="Search your files" /></label>
            <div className="context-file-section all-files"><span className="context-section-label">Files in your workspace</span><div className="context-file-list">{visibleFiles.map((file) => { const Icon = file.icon; return <button className="context-file" key={file.name}><Icon className={`file-icon ${file.type.toLowerCase()}`} size={18} /><span><strong>{file.name}</strong><small>{file.meta}</small></span><i className={`file-status ${file.status.toLowerCase().replaceAll(" ", "-")}`}>{file.status}</i></button> })}{!visibleFiles.length && <p className="file-empty">No files match that search.</p>}</div></div>
          </div>
        </div>
      )}
    </div>
  )
}

function DraftViewer({ onOpen }: { onOpen: () => void }) {
  const [editing, setEditing] = useState(false)

  const download = () => {
    const blob = new Blob(["Anticipatory Bail Application\n\nDraft prepared in LawVriksh."], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = "anticipatory-bail-application.docx"
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <aside className="draft-viewer" aria-label="Generated draft preview">
      <header className="draft-viewer-header">
        <div><span>Generated draft</span><strong>Anticipatory bail application</strong></div>
        <div className="draft-viewer-actions">
          <Button variant="outline" size="sm" onClick={onOpen}>Open</Button>
          <Button variant="outline" size="sm" onClick={() => setEditing((value) => !value)}>{editing ? "Done" : "Edit"}</Button>
          <Button variant="ghost" size="icon-sm" onClick={download} aria-label="Download draft"><Download size={16} /></Button>
        </div>
      </header>
      <div className="draft-preview-scroll">
        <article className={`generated-draft ${editing ? "is-editing" : ""}`} contentEditable={editing} suppressContentEditableWarning>
          <h1>IN THE HON'BLE COURT OF SESSIONS AT {'{court_location}'}</h1>
          <h2>ANTICIPATORY BAIL APPLICATION NO. {'{application_number}'} OF {'{year}'}</h2>
          <p className="draft-centred">UNDER SECTION 482 OF THE BHARATIYA NAGARIK SURAKSHA SANHITA, 2023<br />[FORMERLY SECTION 438 OF THE CODE OF CRIMINAL PROCEDURE, 1973]</p>
          <h2>IN THE MATTER OF:</h2>
          <p>SAHIL SAURAV, S/O <strong>{'{father_name}'}</strong>, AGED <strong>{'{age}'}</strong> YEARS, RESIDING AT <strong>{'{applicant_address}'}</strong> â€” APPLICANT</p>
          <h2>VERSUS</h2>
          <p>STATE OF <strong>{'{state_name}'}</strong> â€” RESPONDENT</p>
          <h2>APPLICATION FOR ANTICIPATORY BAIL</h2>
          <h2>1. SYNOPSIS</h2>
          <p>The present application is preferred by the Applicant seeking grant of anticipatory bail in connection with <strong>{'{fir_reference}'}</strong> registered under <strong>{'{statute_section}'}</strong> at Police Station <strong>{'{police_station_name}'}</strong>. The Applicant apprehends imminent arrest based on malicious and unsubstantiated allegations, requiring the intervention of this Hon'ble Court to protect liberty under Article 21 of the Constitution of India.</p>
          <h2>2. FACTS OF THE CASE</h2>
          <p>2.1. The Applicant is a permanent resident of <strong>{'{applicant_address}'}</strong>, is engaged in <strong>{'{occupation_details}'}</strong>, and has deep-rooted social and familial ties.</p>
          <p>2.2. The Applicant has been made aware of <strong>{'{fir_reference}'}</strong> dated <strong>{'{date_of_fir}'}</strong> at Police Station <strong>{'{police_station_name}'}</strong>. The allegations are ex-facie fabricated and represent an abuse of process.</p>
          <h2>3. GROUNDS FOR BAIL</h2>
          <ul><li>The FIR is a malicious prosecution intended to harass the Applicant.</li><li>The allegations are vague and lack the ingredients of the alleged offences.</li><li>There is no requirement for custodial interrogation.</li><li>The Applicant is not a flight risk and has no criminal antecedents.</li></ul>
          <h2>4. LEGAL SUBMISSIONS</h2>
          <p>It is submitted that the Hon'ble Apex Court in <em>Gurbaksh Singh Sibbia v. State of Punjab</em> and <em>Sushila Aggarwal v. State of NCT of Delhi</em> affirmed anticipatory bail as a safeguard against arbitrary deprivation of liberty.</p>
          <h2>5. PRAYER</h2>
          <p>It is most respectfully prayed that this Hon'ble Court may be pleased to grant anticipatory bail to the Applicant and pass such further orders as deemed fit in the interest of justice.</p>
        </article>
      </div>
    </aside>
  )
}

function ChatSurface({
  mode,
  initialMessages,
  defaultMatter,
}: {
  mode: Mode
  initialMessages: UIMessage[]
  defaultMatter?: string
}) {
  const chatFixture = useMemo(() => buildTransport(mode, initialMessages), [mode, initialMessages])
  const { messages, sendMessage, status } = useChat({
    id: `${mode}-${initialMessages[0]?.id ?? "new"}`,
    messages: chatFixture.initialMessages,
    transport: chatFixture.transport,
  })
  const [input, setInput] = useState("")
  const [documentOpen, setDocumentOpen] = useState(false)
  const [selectedSourceMessageId, setSelectedSourceMessageId] = useState("")
  const [sourceDetailOpen, setSourceDetailOpen] = useState(false)
  const busy = status === "submitted" || status === "streaming"
  const draftReady = mode === "draft" && !busy && messages.some((message) => message.role === "assistant")
  const latestAssistantMessageId = [...messages].reverse().find((message) => message.role === "assistant")?.id ?? ""
  const activeSourceMessageId = selectedSourceMessageId || latestAssistantMessageId
  const assistantResponses = messages.filter((message) => message.role === "assistant")
  const activeResponseIndex = assistantResponses.findIndex((message) => message.id === activeSourceMessageId)
  const sourceTemplate = sourceSets[Math.max(activeResponseIndex, 0) % sourceSets.length]
  const activeSources = useMemo(() => sourceTemplate.map((source, index) => ({
    ...source,
    id: `${activeSourceMessageId}-${source.id}`,
    title: activeSourceMessageId === latestAssistantMessageId ? source.title : `${source.title} Â· earlier response`,
    meta: `${source.meta} Â· response ${index + 1}`,
  })), [activeSourceMessageId, latestAssistantMessageId, sourceTemplate])

  const submit = () => {
    const text = input.trim()
    if (!text || busy) return
    setInput("")
    void sendMessage({ text })
  }

  const suggestions = mode === "draft"
    ? ["Draft a reply to a legal notice", "Prepare a client status update", "Create a hearing preparation note"]
    : ["Summarize all my matters", "What are the red flags in my cases?", "Prepare a case status update", "What should I prioritize today?"]

  return (
    <>
      <div className={`chat-workspace ${mode === "chat" && messages.some((message) => message.role === "assistant") ? "has-sources" : ""} ${draftReady ? "draft-ready" : ""} ${sourceDetailOpen ? "source-detail-open" : ""}`}>
      <section className={`chat-page ${messages.length ? "has-messages" : "is-empty"}`}>
        {!messages.length && (
          <div className="starter">
            <h1>{mode === "draft" ? <>What do you want to <em>draft</em> today?</> : <>Ask a <em>question</em></>}</h1>
          </div>
        )}
        {!!messages.length && <MessageThread mode={mode} messages={messages} status={status} onOpenDocument={() => setDocumentOpen(true)} activeSourceMessageId={activeSourceMessageId} onSelectSources={(messageId) => { setSelectedSourceMessageId(messageId); setSourceDetailOpen(false) }} />}
        <div className="prompt-area">
          <Composer mode={mode} input={input} setInput={setInput} submit={submit} busy={busy} defaultMatter={defaultMatter} />
          {!messages.length && <div className="quick-actions">
            {suggestions.map((suggestion) => <button key={suggestion} onClick={() => setInput(suggestion)}>{suggestion}</button>)}
          </div>}
        </div>
        <div className="privacy-note">LawVriksh can make mistakes. Check important information.</div>
      </section>

      {mode === "chat" && messages.some((message) => message.role === "assistant") && <SourcesPanel key={activeSourceMessageId} sources={activeSources} onDetailChange={setSourceDetailOpen} />}
      {draftReady && <DraftViewer onOpen={() => setDocumentOpen(true)} />}
      </div>

      {documentOpen && (
        <div className="document-overlay" role="dialog" aria-modal="true" aria-label="Document preview">
          <div className="document-preview">
            <div className="preview-header">
              <div><strong>LawVriksh draft</strong><span>Document preview</span></div>
              <button className="icon-button" onClick={() => setDocumentOpen(false)} aria-label="Close preview"><X size={18} /></button>
            </div>
            <div className="preview-page typeset typeset-chat max-w-[37em]">
              <h1>Draft legal communication</h1>
              <p><strong>Private and confidential</strong></p>
              <p>This document is a dummy preview prepared from the instructions supplied in the LawVriksh workspace.</p>
              <h2>Proposed position</h2>
              <p>Our client reserves all rights and disputes any allegation not supported by the record. Please provide the documents relied upon within seven days.</p>
              <h2>Next action</h2>
              <ul><li>Confirm names and dates.</li><li>Review the linked matter documents.</li><li>Approve the draft before issue.</li></ul>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function App() {
  const [mode, setMode] = useState<Mode>("chat")
  const [pinnedSidebar, setPinnedSidebar] = useState<GlobalPage | null>(null)
  const [sidebarExplicitlyCollapsed, setSidebarExplicitlyCollapsed] = useState(false)
  const [sidebarPinnedByUser, setSidebarPinnedByUser] = useState(false)
  const [globalPage, setGlobalPage] = useState<GlobalPage>("home")
  const [selectedMatterId, setSelectedMatterId] = useState<string | null>(null)
  const [matterPageByMatter, setMatterPageByMatter] = useState<Record<string, MatterPageKey>>({})
  const [mattersListForced, setMattersListForced] = useState(false)
  const [selectedHistory, setSelectedHistory] = useState<string>("")
  const [session, setSession] = useState(0)
  const [searchQuery, setSearchQuery] = useState("")
  const [hearingPhase, setHearingPhase] = useState<HearingPreparationPhase>("timeline")
  const [hearingResetToken, setHearingResetToken] = useState(0)
  const [selectedPlaybookId, setSelectedPlaybookId] = useState<string | null>(null)
  const [playbookCreateToken, setPlaybookCreateToken] = useState(0)

  const currentMatter = getMatter(selectedMatterId)
  const matterPage: MatterPageKey = (selectedMatterId && matterPageByMatter[selectedMatterId]) || "overview"
  const isMatterOverview = globalPage === "matters" && !!currentMatter && !mattersListForced && matterPage === "overview"
  const isMatterDocuments = globalPage === "matters" && !!currentMatter && !mattersListForced && matterPage === "documents"
  const useIdentityHeader = isMatterOverview || isMatterDocuments
  const overviewBrief = currentMatter ? getMatterOverviewBrief(currentMatter) : null
  const createNewDraft = () => {
    setMode("draft")
    setSelectedHistory("")
    setSession((value) => value + 1)
    setGlobalPage("ask")
  }

  const handleHearingPhaseChange = useCallback((phase: HearingPreparationPhase) => {
    setHearingPhase(phase)
  }, [])

  const selectMatter = (id: string) => {
    setSelectedMatterId(id)
    setGlobalPage("matters")
    if (!sidebarExplicitlyCollapsed) setPinnedSidebar("matters")
    setMattersListForced(false)
    setMatterPageByMatter((current) => ({ ...current, [id]: "overview" }))
  }

  const openHearing = (id: string) => {
    setSelectedMatterId(id)
    setGlobalPage("matters")
    if (!sidebarExplicitlyCollapsed) setPinnedSidebar("matters")
    setMattersListForced(false)
    setMatterPageByMatter((current) => ({ ...current, [id]: "hearing-prep" }))
  }

  const showAllMatters = () => {
    setMattersListForced(true)
    setGlobalPage("matters")
    if (!sidebarExplicitlyCollapsed && selectedMatterId) setPinnedSidebar("matters")
  }

  const switchMatter = (id: string) => {
    setSelectedMatterId(id)
    setGlobalPage("matters")
    if (!sidebarExplicitlyCollapsed) setPinnedSidebar("matters")
    setMattersListForced(false)
    setMatterPageByMatter((current) => ({ ...current, [id]: current[id] ?? matterPage }))
  }

  const handleGlobalItemClick = (page: GlobalPage) => {
    setGlobalPage(page)
    if (sidebarExplicitlyCollapsed && page === "ask") {
      setPinnedSidebar("ask")
      setSidebarExplicitlyCollapsed(false)
      return
    }
    if (!sidebarExplicitlyCollapsed) {
      const shouldPin = sidebarPinnedByUser || page === "ask" || (page === "matters" && !!selectedMatterId)
      setPinnedSidebar(shouldPin ? page : null)
    }
    if (page === "matters") setMattersListForced(!selectedMatterId)
  }

  const togglePinnedSidebar = () => {
    if (pinnedSidebar) {
      setPinnedSidebar(null)
      setSidebarExplicitlyCollapsed(true)
      setSidebarPinnedByUser(false)
      return
    }
    setPinnedSidebar(globalPage)
    setSidebarExplicitlyCollapsed(false)
    setSidebarPinnedByUser(true)
  }

  const changeMatterPage = (page: MatterPageKey) => {
    if (!selectedMatterId) return
    setGlobalPage("matters")
    setMattersListForced(false)
    if (!sidebarExplicitlyCollapsed) setPinnedSidebar("matters")
    setMatterPageByMatter((current) => ({ ...current, [selectedMatterId]: page }))
  }

  const searchedHistory: AskHistoryItem[] = history.filter((item) =>
    `${item.title} ${item.prompt}`.toLowerCase().includes(searchQuery.toLowerCase()),
  )
  const selectedItem = history.find((item) => item.id === selectedHistory)
  const initialMessages = useMemo(() => fixtureMessages(selectedItem), [selectedItem])

  const changeMode = (value: string) => {
    const next = value as Mode
    setMode(next)
    setSelectedHistory("")
    setSession((value) => value + 1)
  }

  const newConversation = () => {
    setSelectedHistory("")
    setSession((value) => value + 1)
  }

  const hearingPhaseLabel = matterPage === "hearing-prep" && hearingPhase !== "timeline"
    ? (hearingPhase === "scenario" ? "Prepare hearing" : "Hearing brief")
    : undefined

  const renderMain = () => {
    if (globalPage === "home") {
      return <HomeDashboard onSelectMatter={selectMatter} onOpenHearing={openHearing} onGoToAsk={() => setGlobalPage("ask")} onGoToMatters={() => setGlobalPage("matters")} />
    }
    if (globalPage === "ask") {
      return <ChatSurface key={`${mode}-${selectedHistory}-${session}-${selectedMatterId ?? "none"}`} mode={mode} initialMessages={initialMessages} defaultMatter={currentMatter?.name} />
    }
    if (globalPage === "playbooks") {
      return <PlaybooksPage selectedPlaybookId={selectedPlaybookId} createRequestToken={playbookCreateToken} />
    }
    if (!currentMatter || mattersListForced) {
      return <MattersListPage onSelectMatter={selectMatter} />
    }
    switch (matterPage) {
      case "documents": return <MatterDocumentsPage matter={currentMatter} />
      case "facts-review": return <MatterFactsReviewPage matter={currentMatter} />
      case "drafts": return <MatterDraftsPage matter={currentMatter} />
      case "notes": return <MatterNotesPage matter={currentMatter} />
      case "docs-matrix": return <MatterDocsMatrixPage matter={currentMatter} />
      case "hearing-prep": return (
        <div className="hearing-host">
          <HearingPreparationPage
            onPhaseChange={handleHearingPhaseChange}
            resetToken={hearingResetToken}
            matterTitle={currentMatter.name}
            caseNumber={currentMatter.caseNumber}
          />
        </div>
      )
      default: return (
        <MatterOverviewPage
          matter={currentMatter}
          onNavigate={changeMatterPage}
          onOpenPlaybooks={() => setGlobalPage("playbooks")}
        />
      )
    }
  }

  const isChatOrHearing = globalPage === "ask" || (globalPage === "matters" && matterPage === "hearing-prep" && !!currentMatter)

  return (
    <div className={`app-shell ${pinnedSidebar ? "sidebar-pinned" : ""}`}>
      <AppSidebar
        pinnedPage={pinnedSidebar}
        globalPage={globalPage}
        onGlobalItemClick={handleGlobalItemClick}
        selectedMatterId={selectedMatterId}
        onSelectMatter={selectMatter}
        onSwitchMatter={switchMatter}
        onCreateMatter={() => { setSelectedMatterId(null); setMattersListForced(true); setGlobalPage("matters"); if (!sidebarExplicitlyCollapsed) setPinnedSidebar(sidebarPinnedByUser ? "matters" : null) }}
        onShowAllMatters={showAllMatters}
        matterPage={matterPage}
        onMatterPageChange={changeMatterPage}
        askMode={mode as AskMode}
        askHistory={searchedHistory}
        selectedHistoryId={selectedHistory}
        onSelectHistory={(id) => { setSelectedHistory(id); setGlobalPage("ask"); if (!sidebarExplicitlyCollapsed) setPinnedSidebar("ask") }}
        onNewConversation={() => { newConversation(); setGlobalPage("ask"); if (!sidebarExplicitlyCollapsed) setPinnedSidebar("ask") }}
        selectedPlaybookId={selectedPlaybookId}
        onSelectPlaybook={(id) => { setSelectedPlaybookId(id); setGlobalPage("playbooks"); if (!sidebarExplicitlyCollapsed) setPinnedSidebar(sidebarPinnedByUser ? "playbooks" : null) }}
        onCreatePlaybook={() => { setGlobalPage("playbooks"); if (!sidebarExplicitlyCollapsed) setPinnedSidebar(sidebarPinnedByUser ? "playbooks" : null); setPlaybookCreateToken((value) => value + 1) }}
        onTogglePinned={togglePinnedSidebar}
      />

      <main className={`main-content page-${globalPage} ${useIdentityHeader ? "page-matter-overview" : ""}`}>
        <header className={`topbar ${useIdentityHeader ? "topbar-overview" : ""}`}>
          <div className="page-title">
            {useIdentityHeader && currentMatter && overviewBrief ? (
              <section className="mov-identity">
                <button className="mov-back-button" onClick={showAllMatters} aria-label="Back to all matters">
                  <ArrowLeft size={16} />
                </button>
                <div className="mov-identity-text">
                  <span className="mov-identity-name">
                    <h1>{currentMatter.name}</h1>
                    {isMatterDocuments && (
                      <span className="mov-identity-page-crumb">
                        <ChevronRight size={13} /> Documents
                      </span>
                    )}
                  </span>
                  <p className="mov-identity-meta">
                    <span className="mov-case-no">{currentMatter.caseNumber}</span>
                    <span className="mov-dot">·</span>
                    <span>{currentMatter.court}</span>
                    <span className="mov-dot">·</span>
                    <span>{overviewBrief.presidingAuthority}</span>
                  </p>
                </div>
              </section>
            ) : globalPage === "matters" && currentMatter ? (
              <MatterPageHeader
                matter={currentMatter}
                pageLabel={matterPageTitle(matterPage)}
                phase={hearingPhaseLabel}
                onPhaseReset={() => setHearingResetToken((value) => value + 1)}
                onSelectMatter={selectMatter}
              />
            ) : globalPage === "ask" ? (
              selectedItem?.title ?? (mode === "draft" ? "New Draft" : "New Chat")
            ) : globalPage === "home" ? null : globalPage === "matters" ? "Matters" : "Playbooks"}
          </div>
          {globalPage === "ask" && <Tabs value={mode} onValueChange={changeMode} className="mode-tabs">
              <TabsList>
                <TabsTrigger value="chat">Chat</TabsTrigger>
                <TabsTrigger value="draft">Draft</TabsTrigger>
              </TabsList>
            </Tabs>}
          <div className="top-actions">
            {useIdentityHeader && currentMatter && (
              <>
                <button className="mov-upload-button" onClick={() => changeMatterPage("documents")}><Upload size={15} /> Upload document</button>
                <DropdownMenu>
                  <DropdownMenuTrigger render={<button className="mov-new-button" />}>
                    <Plus size={15} /> Create new <ChevronDown size={13} />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent side="bottom" align="end" sideOffset={8} className="w-56">
                    <DropdownMenuItem onClick={createNewDraft}><SquarePen size={15} /> Create new draft</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => changeMatterPage("hearing-prep")}><CalendarDays size={15} /> Create new hearing brief</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => changeMatterPage("notes")}><StickyNote size={15} /> Create new note</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
            <label className="universal-search">
              <Search size={16} />
              <input value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search anything..." aria-label="Universal search" />
              <kbd>&#8984; K</kbd>
            </label>
            <div className="avatar small">PJ</div>
          </div>
        </header>
        {isChatOrHearing ? renderMain() : <div className="page-host">{renderMain()}</div>}
      </main>
    </div>
  )
}

createRoot(document.getElementById("app")!).render(<StrictMode><App /></StrictMode>)
