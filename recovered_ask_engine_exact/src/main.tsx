import { StrictMode, useMemo, useState } from "react"
import { createRoot } from "react-dom/client"
import { useChat } from "@ai-sdk/react"
import { createChat } from "@shadcn/helpers/ai-sdk"
import type { UIMessage } from "ai"
import ReactMarkdown from "react-markdown"
import {
  Archive,
  AlertTriangle,
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronLeft,
  Copy,
  Download,
  FileSearch,
  FileText,
  FileSpreadsheet,
  FileSpreadsheet,
  FolderKanban,
  FolderOpen,
  Home,
  Languages,
  Link2,
  MessageCircleMore,
  Mic,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Search,
  SendHorizontal,
  Sparkles,
  SquarePen,
  Upload,
  Upload,
  X,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import "./style.css"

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

const navItems = [
  { label: "Homepage", icon: Home },
  { label: "Matter Management", icon: FolderKanban },
  { label: "Personal Database", icon: Archive },
  { label: "Note Taker", icon: SquarePen },
  { label: "Review Queue", icon: BookOpen },
]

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
    <Marker role="status" className="reasoning-marker">
      <MarkerIcon>{active ? <Spinner /> : <Check />}</MarkerIcon>
      <MarkerContent className={active ? "shimmer" : ""}>{text}</MarkerContent>
    </Marker>
  )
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

function CitationControls({ graphRef }: { graphRef: React.RefObject<HTMLDivElement | null> }) {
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
  open,
  onOpenChange,
  sources,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  sources: typeof documentSources
}) {
  const [view, setView] = useState<"sources" | "map">("sources")
  const [selectedSource, setSelectedSource] = useState<(typeof documentSources)[number] | null>(null)
  const graphRef = useRef<HTMLDivElement>(null)

  return (
    <aside className={`sources-panel ${open ? "is-open" : "is-collapsed"} ${view === "map" ? "show-map" : ""}`} aria-label="Sources and citation map">
      {!open ? (
        <button className="sources-rail" onClick={() => onOpenChange(true)} aria-label="Open sources panel"><PanelRightOpen size={17} /><span>Sources</span></button>
      ) : (
        <>
          <div className="sources-header">
            <div><span className="sources-eyebrow">Evidence for this response</span><strong>{selectedSource ? selectedSource.title : view === "map" ? "Citation map" : "Sources"}</strong></div>
            <button className="sources-close" onClick={() => onOpenChange(false)} aria-label="Collapse sources panel"><PanelRightClose size={17} /></button>
          </div>
          {selectedSource ? (
            <div className="evidence-viewer pdf-viewer">
              <div className="viewer-toolbar"><button onClick={() => setSelectedSource(null)}>â† Sources</button><span>PDF preview</span></div>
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
            <>
              <div className="sources-tabs" role="tablist" aria-label="Evidence views">
                <button className={view === "sources" ? "active" : ""} onClick={() => setView("sources")} role="tab" aria-selected={view === "sources"}>Sources <span>{sources.length}</span></button>
                <button className={view === "map" ? "active" : ""} onClick={() => setView("map")} role="tab" aria-selected={view === "map"}><Network size={14} /> Citation map</button>
              </div>
              {view === "sources" ? (
                <div className="source-list">
              <p className="source-intro">Documents cited in this response</p>
              {sources.map((source) => (
                <button className="source-item" key={source.id} onClick={() => setSelectedSource(source)}>
                  <FileText size={16} />
                  <span><strong>{source.title}</strong><small>{source.meta}</small></span>
                </button>
              ))}
              <button className="view-citation-map" onClick={() => setView("map")}>View citation map <Network size={15} /></button>
                </div>
              ) : (
                <div className="evidence-viewer citation-map-shell" ref={graphRef}>
                  <ReactFlow nodes={citationNodes} edges={citationEdges} fitView fitViewOptions={{ padding: 0.22 }} nodesDraggable={false} nodesConnectable={false} elementsSelectable={false} proOptions={{ hideAttribution: true }}>
                    <Background color="#e4e4e7" gap={18} size={1} />
                    <CitationControls graphRef={graphRef} />
                  </ReactFlow>
                  <div className="citation-legend"><span><i className="legend-answer" /> Answer</span><span><i className="legend-statute" /> Statutory source</span><span><i className="legend-case" /> Case law</span><span><i className="legend-document" /> Document</span></div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </aside>
  )
}

function MessageThread({
  messages,
  status,
  onOpenDocument,
  mode,
}: {
  messages: UIMessage[]
  status: string
  onOpenDocument: () => void
  mode: Mode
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
                  return <div key={index}>
                    <div className="typeset typeset-chat assistant-copy max-w-[37em]"><ReactMarkdown>{part.text}</ReactMarkdown></div>
                    {isDocumentBrief && <ConflictSummary />}
                  </div>
                }
                if (part.type === "file") {
                  return <DocumentCard key={index} onOpen={onOpenDocument} />
                }
                return null
              })}
              {!busy && <div className="message-actions">
                <button aria-label="Copy response"><Copy size={15} /></button>
                <button aria-label="Regenerate response"><RotateCcw size={15} /></button>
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
}: {
  mode: Mode
  input: string
  setInput: (value: string) => void
  submit: () => void
  busy: boolean
}) {
  const [template, setTemplate] = useState("Choose template")
  const [language, setLanguage] = useState("English")
  const [matter, setMatter] = useState(mode === "draft" ? "" : "All Matters")
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false)
  const [contextDialogOpen, setContextDialogOpen] = useState(false)
  const [matterSearch, setMatterSearch] = useState("")
  const [fileSearch, setFileSearch] = useState("")
  const [fileSearch, setFileSearch] = useState("")
  const matters = [
    { name: "All Matters", meta: "Every matter in your workspace", icon: FolderKanban },
    { name: "Sharma v. Union of India", meta: "Supreme Court Â· Civil", icon: BookOpen },
    { name: "Mehta Industries - Contract Review", meta: "Commercial Â· Contract", icon: FileText },
    { name: "Kaur Estate Matter", meta: "District Court Â· Property", icon: Archive },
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
            <button className="composer-icon" onClick={() => setContextDialogOpen(true)} aria-label="Attach context"><Plus size={19} /></button>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger render={<button className="composer-icon" aria-label="Add context" />}>
                <Plus size={19} />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="bottom" align="start" sideOffset={8} className="w-56">
                <DropdownMenuItem onClick={() => setMatter("All Matters")}><FileText /> Upload file</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setMatter("All Matters")}><Link2 /> Link file</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <div className="matter-selector-wrap">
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

function ChatSurface({
  mode,
  initialMessages,
}: {
  mode: Mode
  initialMessages: UIMessage[]
}) {
  const chatFixture = useMemo(() => buildTransport(mode, initialMessages), [mode, initialMessages])
  const { messages, sendMessage, status } = useChat({
    id: `${mode}-${initialMessages[0]?.id ?? "new"}`,
    messages: chatFixture.initialMessages,
    transport: chatFixture.transport,
  })
  const [input, setInput] = useState("")
  const [documentOpen, setDocumentOpen] = useState(false)
  const busy = status === "submitted" || status === "streaming"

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
      <section className={`chat-page ${messages.length ? "has-messages" : "is-empty"}`}>
        {!messages.length && (
          <div className="starter">
            <h1>{mode === "draft" ? <>What do you want to <em>draft</em> today?</> : <>Ask a <em>question</em></>}</h1>
          </div>
        )}
        {!!messages.length && <MessageThread messages={messages} status={status} onOpenDocument={() => setDocumentOpen(true)} />}
        <div className="prompt-area">
          <Composer mode={mode} input={input} setInput={setInput} submit={submit} busy={busy} />
          {!messages.length && <div className="quick-actions">
            {suggestions.map((suggestion) => <button key={suggestion} onClick={() => setInput(suggestion)}>{suggestion}</button>)}
          </div>}
        </div>
        <div className="privacy-note">LawVriksh can make mistakes. Check important information.</div>
      </section>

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
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [active, setActive] = useState("Homepage")
  const [selectedHistory, setSelectedHistory] = useState<string>("")
  const [session, setSession] = useState(0)

  const visibleHistory = history.filter((item) => item.mode === mode)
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

  return (
    <div className={`app-shell ${sidebarOpen ? "" : "sidebar-collapsed"}`}>
      <aside className="sidebar">
        <div className="brand-row">
          <img className="brand-mark" src="/lawvriksh-logo.png" alt="LawVriksh" />
          <span className="brand-name">LawVriksh</span>
          <button className="sidebar-toggle" onClick={() => setSidebarOpen((value) => !value)} aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}>
            {sidebarOpen ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}
          </button>
        </div>

        <button className="new-chat" onClick={newConversation} title="New conversation">
          <Plus size={17} /><span>{mode === "draft" ? "New draft" : "New chat"}</span><kbd>âŒ˜ K</kbd>
        </button>

        <nav aria-label="Main navigation">
          <p className="nav-label">WORKSPACE</p>
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} title={label} className={`nav-item ${active === label ? "active" : ""}`} onClick={() => setActive(label)}>
              <Icon size={18} /><span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-history">
          <div className="recent-title"><span>{mode === "draft" ? "DRAFT HISTORY" : "CHAT HISTORY"}</span><MoreHorizontal size={15} /></div>
          {visibleHistory.map((item) => (
            <button key={item.id} title={item.title} className={`history-item ${selectedHistory === item.id ? "selected" : ""}`} onClick={() => setSelectedHistory(item.id)}>
              <MessageCircleMore size={16} />
              <span className="history-title">{item.title}</span>
              {mode === "draft" && item.status && (
                <Badge className={item.status === "Linked" ? "status-linked" : "status-unlinked"}>{item.status}</Badge>
              )}
            </button>
          ))}
        </div>

        <div className="profile">
          <div className="avatar">PJ</div>
          <div className="profile-copy"><strong>Prabhjot Jaswal</strong><span>LawVriksh</span></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="page-title">{selectedItem?.title ?? (mode === "draft" ? "New Draft" : "New Chat")}</div>
          <Tabs value={mode} onValueChange={changeMode} className="mode-tabs">
            <TabsList>
              <TabsTrigger value="chat">Chat</TabsTrigger>
              <TabsTrigger value="draft">Draft</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="top-actions">
            <button className="help">Help</button>
            <button className="icon-button" aria-label="Notifications"><Bell size={18} /></button>
            <div className="avatar small">PJ</div>
          </div>
        </header>
        <ChatSurface key={`${mode}-${selectedHistory}-${session}`} mode={mode} initialMessages={initialMessages} />
      </main>
    </div>
  )
}

createRoot(document.getElementById("app")!).render(<StrictMode><App /></StrictMode>)
