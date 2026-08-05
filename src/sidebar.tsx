import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import {
  AlertCircle,
  ArrowRight,
  BookMarked,
  ChevronDown,
  FilePlus2,
  FolderKanban,
  Home,
  MessageCircleMore,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Search,
  SquarePen,
  UserRound,
  type LucideIcon,
} from "lucide-react"

import {
  getMatter,
  getRecentMatters,
  matterNavGroups,
  matters,
  type Matter,
  type MatterPageKey,
} from "@/lib/workspace-data"
import {
  getAttentionPlaybooksForSidebar,
  getChamberPlaybooksForSidebar,
  getPersonalPlaybooksForSidebar,
  getRecentPlaybooksForSidebar,
  type SidebarPlaybook,
} from "@/lib/playbook-data"

export type GlobalPage = "home" | "ask" | "matters" | "playbooks"
export type AskMode = "chat" | "draft"

export type AskHistoryItem = {
  id: string
  title: string
  mode: AskMode
  status?: "Linked" | "Unlinked"
}

const globalNavItems: { key: GlobalPage; label: string; icon: LucideIcon }[] = [
  { key: "home", label: "Home", icon: Home },
  { key: "ask", label: "Ask", icon: MessageCircleMore },
  { key: "matters", label: "Matters", icon: FolderKanban },
  { key: "playbooks", label: "Playbook", icon: BookMarked },
]

const matterOrder: MatterPageKey[] = [
  "overview", "documents", "docs-matrix", "facts-review", "drafts", "notes", "hearing-prep",
]

const matterLabels: Record<MatterPageKey, string> = {
  overview: "Overview",
  documents: "Documents",
  "docs-matrix": "Document Matrix",
  "facts-review": "Fact Review",
  drafts: "Drafts",
  notes: "Notes",
  "hearing-prep": "Hearing",
}

export function MatterSwitcher({
  selectedId,
  onSelect,
  align = "start",
  trigger,
  topOption,
}: {
  selectedId: string | null
  onSelect: (id: string) => void
  align?: "start" | "end"
  trigger: ReactNode
  topOption?: { id: string; label: string; icon?: LucideIcon }
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [position, setPosition] = useState({ top: 0, left: 0 })
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const close = (event: MouseEvent) => {
      if (!triggerRef.current?.contains(event.target as Node) && !panelRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", close)
    return () => document.removeEventListener("mousedown", close)
  }, [open])

  const toggle = () => {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (rect) {
      const width = 260
      setPosition({ top: rect.bottom + 6, left: align === "end" ? Math.max(8, rect.right - width) : Math.min(rect.left, window.innerWidth - width - 8) })
    }
    setOpen((value) => !value)
  }

  const filtered = matters.filter((matter) => `${matter.name} ${matter.caseNumber}`.toLowerCase().includes(query.toLowerCase()))
  const selectTop = () => { if (topOption) { onSelect(topOption.id); setOpen(false); setQuery("") } }
  const TopIcon = topOption?.icon ?? FolderKanban
  return (
    <>
      <button ref={triggerRef} className="matter-switcher-trigger" onClick={toggle} aria-expanded={open}>{trigger}</button>
      {open && createPortal(
        <div ref={panelRef} className="header-matter-switcher" style={{ top: position.top, left: position.left }}>
          <SearchField value={query} onChange={setQuery} placeholder="Search matters" />
          {topOption && !query && (
            <>
              <button className={`context-row ${selectedId === topOption.id ? "active" : ""}`} onClick={selectTop}>
                <TopIcon size={16} />
                <span><strong>{topOption.label}</strong></span>
              </button>
              <div className="matter-switcher-divider" role="separator" />
            </>
          )}
          <MatterRows items={filtered} selectedId={selectedId} onSelect={(id) => { onSelect(id); setOpen(false); setQuery("") }} />
        </div>,
        document.body,
      )}
    </>
  )
}

function PanelHeader({ title, onCollapse }: { title: string; onCollapse?: () => void }) {
  return (
    <header className="context-panel-header">
      <strong>{title}</strong>
      {onCollapse && <button className="context-collapse-button" onClick={onCollapse} aria-label="Collapse sidebar"><PanelLeftClose size={16} /></button>}
    </header>
  )
}

function ContextPointer({ top, isClosing }: { top: number; isClosing: boolean }) {
  return (
    <svg className={`context-pointer ${isClosing ? "is-closing" : ""}`} style={{ top }} viewBox="0 0 16 28" aria-hidden="true">
      <path d="M16 0 0 14l16 14Z" fill="var(--primary)" />
    </svg>
  )
}

function SearchField({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <label className="context-search">
      <Search size={15} />
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  )
}

function MatterRows({ items, selectedId, onSelect }: { items: Matter[]; selectedId: string | null; onSelect: (id: string) => void }) {
  return (
    <div className="context-list">
      {items.map((matter) => (
        <button className={`context-row two-line ${selectedId === matter.id ? "active" : ""}`} key={matter.id} onClick={() => onSelect(matter.id)}>
          <FolderKanban size={16} />
          <span><strong>{matter.name}</strong><small>{matter.caseNumber} · {matter.lastActivity}</small></span>
        </button>
      ))}
    </div>
  )
}

function HomeContext({ selectedMatterId, onSelectMatter, onViewAllMatters }: { selectedMatterId: string | null; onSelectMatter: (id: string) => void; onViewAllMatters: () => void }) {
  return (
    <div className="context-panel-body">
      <div className="context-section">
        <span className="context-section-title">Recent matters</span>
        <MatterRows items={getRecentMatters(5)} selectedId={selectedMatterId} onSelect={onSelectMatter} />
        <button className="all-matters-link" onClick={onViewAllMatters}>View all matters <ArrowRight size={14} /></button>
      </div>
    </div>
  )
}

function AskContext({
  mode, items, selectedId, onSelect, onNew,
}: {
  mode: AskMode
  items: AskHistoryItem[]
  selectedId: string
  onSelect: (id: string) => void
  onNew: () => void
}) {
  const [query, setQuery] = useState("")
  const filtered = items.filter((item) => item.mode === mode && item.title.toLowerCase().includes(query.toLowerCase()))
  const activity = ["Today", "Yesterday", "3 days ago", "Last week"]
  return (
    <div className="context-panel-body">
      <button className="context-primary-action" onClick={onNew}><SquarePen size={16} />{mode === "draft" ? "New draft" : "New chat"}</button>
      <SearchField value={query} onChange={setQuery} placeholder="Search chats" />
      <div className="context-section">
        <span className="context-section-title">Recent {mode === "draft" ? "drafts" : "chats"}</span>
        <div className="context-list">
          {filtered.map((item, index) => (
            <button className={`context-row two-line ${selectedId === item.id ? "active" : ""}`} key={item.id} onClick={() => onSelect(item.id)}>
              <MessageCircleMore size={16} />
              <span><strong>{item.title}</strong><small>{activity[index % activity.length]}</small></span>
              {selectedId === item.id && <span className="active-marker" aria-label="Active chat" />}
            </button>
          ))}
          {!filtered.length && <p className="context-empty">No chats match this search.</p>}
        </div>
      </div>
    </div>
  )
}

function AllMattersContext({ selectedId, onSelect, onCreate }: { selectedId: string | null; onSelect: (id: string) => void; onCreate: () => void }) {
  const [query, setQuery] = useState("")
  const filtered = matters.filter((matter) => `${matter.name} ${matter.caseNumber}`.toLowerCase().includes(query.toLowerCase()))
  return (
    <div className="context-panel-body">
      <button className="context-primary-action" onClick={onCreate}><Plus size={16} />Create new matter</button>
      <SearchField value={query} onChange={setQuery} placeholder="Search matters" />
      <div className="context-section">
        <span className="context-section-title">All matters</span>
        <MatterRows items={filtered} selectedId={selectedId} onSelect={onSelect} />
        {!filtered.length && <p className="context-empty">No matters match this search.</p>}
      </div>
    </div>
  )
}

function SelectedMatterContext({
  matter, matterPage, isMatterNavigationActive, onMatterPageChange, onSwitchMatter, onShowAllMatters,
}: {
  matter: Matter
  matterPage: MatterPageKey
  isMatterNavigationActive: boolean
  onMatterPageChange: (page: MatterPageKey) => void
  onSwitchMatter: (id: string) => void
  onShowAllMatters: () => void
}) {
  const itemByKey = useMemo(() => new Map(matterNavGroups.flatMap((group) => group.items).map((item) => [item.key, item])), [])
  return (
    <div className="context-panel-body matter-context">
      <MatterSwitcher selectedId={matter.id} onSelect={onSwitchMatter} align="start" trigger={<span className="matter-selector-trigger"><span><strong>{matter.name}</strong><small>{matter.caseNumber}</small></span><Search size={14} /><ChevronDown size={15} /></span>} />
      <nav className="matter-context-nav" aria-label={`${matter.name} pages`}>
        <button className="context-row matter-all-link" onClick={onShowAllMatters}><FolderKanban size={16} /><span>All matters</span></button>
        <div className="matter-nav-divider" role="separator" />
        {matterOrder.map((key) => {
          const item = itemByKey.get(key)
          if (!item) return null
          const Icon = item.icon
          const count = item.counterKey ? matter.attention[item.counterKey] : 0
          return (
            <button key={key} className={`context-row ${isMatterNavigationActive && matterPage === key ? "active" : ""}`} onClick={() => onMatterPageChange(key)}>
              <Icon size={16} /><span>{matterLabels[key]}</span>{!!count && <span className="nav-counter">{count}</span>}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

function PlaybookRows({ items, selectedId, onSelect, attention = false }: { items: SidebarPlaybook[]; selectedId: string | null; onSelect: (id: string) => void; attention?: boolean }) {
  return (
    <div className="context-list">
      {items.map((playbook) => (
        <button className={`context-row two-line ${selectedId === playbook.id ? "active" : ""}`} key={playbook.id} onClick={() => onSelect(playbook.id)}>
          <BookMarked size={16} />
          <span><strong>{playbook.title}</strong><small>{attention ? playbook.needsAttention : playbook.meta}</small></span>
          {attention ? <AlertCircle size={14} /> : selectedId === playbook.id ? <span className="active-marker" aria-label="Active playbook" /> : null}
        </button>
      ))}
    </div>
  )
}

function MatterStorageWidget() {
  const usedLabel = "161.5 KB"
  const totalLabel = "5 GB"
  const percentLabel = "0.00%"
  return (
    <div className="matter-storage-widget">
      <span className="storage-widget-title">Storage</span>
      <div className="storage-bar-track">
        <div className="storage-bar-fill" style={{ width: "2%" }} />
      </div>
      <p className="storage-widget-meta">
        <span className="storage-used-pct">{percentLabel} used</span> — {usedLabel} / {totalLabel}
      </p>
    </div>
  )
}

function PlaybooksContext({ selectedId, onSelect, onCreate }: { selectedId: string | null; onSelect: (id: string) => void; onCreate: () => void }) {
  const [query, setQuery] = useState("")
  const all = [...getPersonalPlaybooksForSidebar(), ...getChamberPlaybooksForSidebar()]
  const filtered = all.filter((item) => item.title.toLowerCase().includes(query.toLowerCase()))
  return (
    <div className="context-panel-body">
      <button className="context-primary-action" onClick={onCreate}><FilePlus2 size={16} />Add Playbook</button>
      <SearchField value={query} onChange={setQuery} placeholder="Search playbooks" />
      {!query && <div className="context-section"><span className="context-section-title">Recent</span><PlaybookRows items={getRecentPlaybooksForSidebar(3)} selectedId={selectedId} onSelect={onSelect} /></div>}
      <div className="context-section"><span className="context-section-title">{query ? "Results" : "All playbooks"}</span><PlaybookRows items={filtered} selectedId={selectedId} onSelect={onSelect} /></div>
      {!query && <div className="context-section"><span className="context-section-title">Needs attention</span><PlaybookRows items={getAttentionPlaybooksForSidebar()} selectedId={selectedId} onSelect={onSelect} attention /></div>}
    </div>
  )
}

export function AppSidebar({
  pinnedPage,
  globalPage,
  onGlobalItemClick,
  selectedMatterId,
  onSelectMatter,
  onSwitchMatter,
  onCreateMatter,
  onShowAllMatters,
  matterPage,
  onMatterPageChange,
  askMode,
  askHistory,
  selectedHistoryId,
  onSelectHistory,
  onNewConversation,
  selectedPlaybookId,
  onSelectPlaybook,
  onCreatePlaybook,
  onTogglePinned,
}: {
  pinnedPage: GlobalPage | null
  globalPage: GlobalPage
  onGlobalItemClick: (page: GlobalPage) => void
  selectedMatterId: string | null
  onSelectMatter: (id: string) => void
  onSwitchMatter: (id: string) => void
  onCreateMatter: () => void
  onShowAllMatters: () => void
  matterPage: MatterPageKey
  onMatterPageChange: (page: MatterPageKey) => void
  askMode: AskMode
  askHistory: AskHistoryItem[]
  selectedHistoryId: string
  onSelectHistory: (id: string) => void
  onNewConversation: () => void
  selectedPlaybookId: string | null
  onSelectPlaybook: (id: string) => void
  onCreatePlaybook: () => void
  onTogglePinned: () => void
}) {
  const [hoveredPage, setHoveredPage] = useState<GlobalPage | null>(null)
  const [isClosingTemporary, setIsClosingTemporary] = useState(false)
  const hoverCloseTimer = useRef<number | undefined>(undefined)
  const closeAnimationTimer = useRef<number | undefined>(undefined)
  const visiblePage = hoveredPage ?? pinnedPage
  const temporary = visiblePage !== null && visiblePage !== pinnedPage
  const selectedMatter = getMatter(selectedMatterId)
  const finishTemporaryAction = (action: () => void) => () => { action(); if (temporary) setHoveredPage(null) }
  const visibleIndex = visiblePage ? globalNavItems.findIndex((item) => item.key === visiblePage) : -1
  const cancelPendingClose = () => {
    window.clearTimeout(hoverCloseTimer.current)
    window.clearTimeout(closeAnimationTimer.current)
    setIsClosingTemporary(false)
  }
  const scheduleOpen = (page: GlobalPage) => {
    cancelPendingClose()
    setHoveredPage(page)
  }
  const scheduleClose = () => {
    cancelPendingClose()
    hoverCloseTimer.current = window.setTimeout(() => {
      if (hoveredPage && hoveredPage !== pinnedPage) {
        setIsClosingTemporary(true)
        closeAnimationTimer.current = window.setTimeout(() => {
          setHoveredPage(null)
          setIsClosingTemporary(false)
        }, 135)
      } else {
        setHoveredPage(null)
      }
    }, 110)
  }

  useEffect(() => () => { window.clearTimeout(hoverCloseTimer.current); window.clearTimeout(closeAnimationTimer.current) }, [])

  return (
    <aside className={`navigation-system ${pinnedPage ? "is-pinned" : ""}`} onMouseEnter={cancelPendingClose} onMouseLeave={scheduleClose}>
      <div className="global-rail">
        <div className="rail-brand">
          <img src="/lawvriksh-logo.png" alt="LawVriksh" />
          {!pinnedPage && <button className="rail-toggle" onClick={onTogglePinned} aria-label={`Expand ${globalNavItems.find((item) => item.key === globalPage)?.label} sidebar`}><PanelLeftOpen size={17} /></button>}
        </div>
        <nav className="global-rail-nav" aria-label="Global navigation">
          {globalNavItems.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              className={`global-rail-item ${hoveredPage === key ? "hovered" : ""} ${globalPage === key ? "selected" : ""}`}
              onMouseEnter={() => scheduleOpen(key)}
              onFocus={() => { cancelPendingClose(); setHoveredPage(key) }}
              onClick={() => { setIsClosingTemporary(false); onGlobalItemClick(key) }}
              aria-pressed={pinnedPage === key}
            >
              <Icon size={19} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="global-rail-utilities" aria-label="Account controls">
          <button className="rail-utility-button" aria-label="Settings" title="Settings"><Settings size={18} /></button>
          <button className="rail-utility-button rail-profile-button" aria-label="Profile" title="Profile"><UserRound size={18} /></button>
        </div>
      </div>

      {visiblePage && (
        <>
          {temporary && <ContextPointer top={80 + visibleIndex * 58} isClosing={isClosingTemporary} />}
          <section className={`context-panel ${temporary ? "is-temporary" : "is-pinned"} ${isClosingTemporary ? "is-closing" : ""}`} onMouseEnter={() => { cancelPendingClose(); setHoveredPage(visiblePage) }} aria-label={`${globalNavItems.find((item) => item.key === visiblePage)?.label} navigation`}>
            <PanelHeader title={globalNavItems.find((item) => item.key === visiblePage)?.label ?? "Navigation"} onCollapse={!temporary ? onTogglePinned : undefined} />
            {visiblePage === "home" && <HomeContext selectedMatterId={selectedMatterId} onSelectMatter={(id) => finishTemporaryAction(() => onSelectMatter(id))()} onViewAllMatters={finishTemporaryAction(onShowAllMatters)} />}
            {visiblePage === "ask" && <AskContext mode={askMode} items={askHistory} selectedId={selectedHistoryId} onSelect={(id) => finishTemporaryAction(() => onSelectHistory(id))()} onNew={finishTemporaryAction(onNewConversation)} />}
            {visiblePage === "matters" && (selectedMatter ? (
              <>
                <SelectedMatterContext matter={selectedMatter} matterPage={matterPage} isMatterNavigationActive={globalPage === "matters"} onMatterPageChange={(page) => finishTemporaryAction(() => onMatterPageChange(page))()} onSwitchMatter={onSwitchMatter} onShowAllMatters={finishTemporaryAction(onShowAllMatters)} />
                <MatterStorageWidget />
              </>
            ) : (
              <AllMattersContext selectedId={selectedMatterId} onSelect={(id) => finishTemporaryAction(() => onSelectMatter(id))()} onCreate={finishTemporaryAction(onCreateMatter)} />
            ))}
            {visiblePage === "playbooks" && <PlaybooksContext selectedId={selectedPlaybookId} onSelect={(id) => finishTemporaryAction(() => onSelectPlaybook(id))()} onCreate={finishTemporaryAction(onCreatePlaybook)} />}
          </section>
        </>
      )}
    </aside>
  )
}
