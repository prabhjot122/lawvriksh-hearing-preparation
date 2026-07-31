import { useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import {
  AlertCircle,
  BookMarked,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  FolderKanban,
  Home,
  MessageCircleMore,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Search,
  Sparkles,
  SquarePen,
  Upload,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  findMatterNavGroupId,
  getAttentionPlaybooks,
  getChamberPlaybooks,
  getMatter,
  getPersonalPlaybooks,
  getRecentMatters,
  getRecentPlaybooks,
  matterNavGroups,
  matters,
  type Matter,
  type MatterPageKey,
  type Playbook,
} from "@/lib/workspace-data"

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
  { key: "ask", label: "Ask", icon: Sparkles },
  { key: "matters", label: "Matters", icon: FolderKanban },
  { key: "playbooks", label: "Playbooks", icon: BookMarked },
]

const GROUP_STATE_KEY = "lawvriksh:matter-nav-groups"

function loadGroupState(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(GROUP_STATE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore malformed storage
  }
  return Object.fromEntries(matterNavGroups.map((group) => [group.id, true]))
}

export function MatterSwitcher({
  selectedId,
  onSelect,
  align = "start",
  trigger,
}: {
  selectedId: string | null
  onSelect: (id: string) => void
  align?: "start" | "end"
  trigger: ReactNode
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [open])

  const visible = matters.filter((matter) => matter.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="matter-switcher" ref={containerRef}>
      <button className="matter-switcher-trigger" onClick={() => setOpen((value) => !value)} aria-label="Switch matter" aria-expanded={open}>
        {trigger}
      </button>
      {open && (
        <div className={`matter-menu matter-switcher-panel align-${align}`}>
          <label className="matter-search">
            <Search size={15} />
            <input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search matters" />
          </label>
          <div className="matter-options">
            {visible.map((matter) => (
              <button
                className="matter-option"
                key={matter.id}
                onClick={() => {
                  onSelect(matter.id)
                  setOpen(false)
                  setSearch("")
                }}
              >
                <FolderKanban size={16} />
                <span>
                  <strong>{matter.name}</strong>
                  <small>{matter.caseNumber}</small>
                </span>
                {selectedId === matter.id && <Check size={15} />}
              </button>
            ))}
            {!visible.length && <p className="matter-empty">No matters match that search.</p>}
          </div>
        </div>
      )}
    </div>
  )
}

function RecentMattersList({
  items,
  selectedId,
  onSelect,
}: {
  items: Matter[]
  selectedId: string | null
  onSelect: (id: string) => void
}) {
  return (
    <div className="context-block">
      <div className="context-block-title"><span>Recent Matters</span></div>
      <div className="context-list">
        {items.map((matter) => (
          <button
            key={matter.id}
            title={matter.name}
            className={`context-matter-item ${selectedId === matter.id ? "active" : ""}`}
            onClick={() => onSelect(matter.id)}
          >
            <span className="context-matter-dot" aria-hidden="true" />
            <span className="context-matter-copy">
              <strong>{matter.name}</strong>
              <small>{matter.caseNumber} · {matter.lastActivity}</small>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

function AskContext({
  mode,
  items,
  selectedId,
  onSelect,
  onNew,
}: {
  mode: AskMode
  items: AskHistoryItem[]
  selectedId: string
  onSelect: (id: string) => void
  onNew: () => void
}) {
  const filtered = items.filter((item) => item.mode === mode)
  return (
    <div className="context-block ask-context">
      <button className="new-chat" onClick={onNew} title={mode === "draft" ? "New draft" : "New chat"}>
        <MessageCircleMore size={17} /><span>{mode === "draft" ? "New draft" : "New chat"}</span><kbd>&#8984; K</kbd>
      </button>
      <div className="context-block-title"><span>{mode === "draft" ? "Recent Drafts" : "Chat History"}</span></div>
      <div className="context-list">
        {filtered.map((item) => (
          <button
            key={item.id}
            title={item.title}
            className={`history-item ${selectedId === item.id ? "selected" : ""}`}
            onClick={() => onSelect(item.id)}
          >
            <MessageCircleMore size={16} />
            <span className="history-title">{item.title}</span>
            {mode === "draft" && item.status && (
              <Badge className={item.status === "Linked" ? "status-linked" : "status-unlinked"}>{item.status}</Badge>
            )}
          </button>
        ))}
        {!filtered.length && <p className="context-empty">No {mode === "draft" ? "drafts" : "conversations"} yet.</p>}
      </div>
    </div>
  )
}

function MatterContext({
  matter,
  matterPage,
  onMatterPageChange,
  onSelectMatter,
}: {
  matter: Matter
  matterPage: MatterPageKey
  onMatterPageChange: (page: MatterPageKey) => void
  onSelectMatter: (id: string) => void
}) {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(loadGroupState)

  useEffect(() => {
    const activeGroupId = findMatterNavGroupId(matterPage)
    setExpandedGroups((current) => (current[activeGroupId] ? current : { ...current, [activeGroupId]: true }))
  }, [matterPage])

  useEffect(() => {
    try {
      localStorage.setItem(GROUP_STATE_KEY, JSON.stringify(expandedGroups))
    } catch {
      // storage unavailable — preference just won't persist
    }
  }, [expandedGroups])

  return (
    <div className="context-block matter-context">
      <div className="current-matter-block">
        <span className="context-block-title small">Current Matter</span>
        <div className="current-matter-card">
          <strong title={matter.name}>{matter.name}</strong>
          <span className="current-matter-case">{matter.caseNumber}</span>
          <MatterSwitcher
            selectedId={matter.id}
            onSelect={onSelectMatter}
            trigger={<><Search size={12} /> Switch matter <ChevronDown size={12} /></>}
          />
        </div>
      </div>
      <nav className="matter-nav" aria-label="Matter navigation">
        {matterNavGroups.map((group) => (
          <details
            key={group.id}
            className="nav-group"
            open={expandedGroups[group.id] ?? false}
            onToggle={(event) => {
              const isOpen = event.currentTarget.open
              setExpandedGroups((current) => ({ ...current, [group.id]: isOpen }))
            }}
          >
            <summary className="nav-group-summary">
              <ChevronRight className="nav-group-chevron" size={13} />
              <span>{group.label}</span>
            </summary>
            <div className="nav-group-items">
              {group.items.map((item) => {
                const Icon = item.icon
                const count = item.counterKey ? matter.attention[item.counterKey] : 0
                const active = matterPage === item.key
                return (
                  <button
                    key={item.key}
                    className={`nav-item matter-nav-item ${active ? "active" : ""}`}
                    onClick={() => onMatterPageChange(item.key)}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                    {!!count && <i className="nav-counter">{count}</i>}
                  </button>
                )
              })}
            </div>
          </details>
        ))}
      </nav>
    </div>
  )
}

function PlaybookGroup({ title, items, attention }: { title: string; items: Playbook[]; attention?: boolean }) {
  if (!items.length) return null
  return (
    <div className="context-subblock">
      <span className="context-block-title small">{title}</span>
      <div className="context-list">
        {items.map((playbook) => (
          <div className={`playbook-row ${attention ? "attention" : ""}`} key={playbook.id} title={playbook.title}>
            <span className="playbook-row-copy">
              <strong>{playbook.title}</strong>
              <small>{attention ? playbook.needsAttention : playbook.meta}</small>
            </span>
            {attention && <AlertCircle size={13} className="playbook-alert" />}
          </div>
        ))}
      </div>
    </div>
  )
}

function PlaybooksContext() {
  return (
    <div className="context-block playbooks-context">
      <PlaybookGroup title="Recent Playbooks" items={getRecentPlaybooks(4)} />
      <PlaybookGroup title="Personal Playbooks" items={getPersonalPlaybooks()} />
      <PlaybookGroup title="Chamber Playbooks" items={getChamberPlaybooks()} />
      <PlaybookGroup title="Playbooks Needing Attention" items={getAttentionPlaybooks()} attention />
    </div>
  )
}

export function AppSidebar({
  collapsed,
  onToggleCollapsed,
  globalPage,
  onGlobalPageChange,
  selectedMatterId,
  onSelectMatter,
  matterPage,
  onMatterPageChange,
  askMode,
  askHistory,
  selectedHistoryId,
  onSelectHistory,
  onNewConversation,
}: {
  collapsed: boolean
  onToggleCollapsed: () => void
  globalPage: GlobalPage
  onGlobalPageChange: (page: GlobalPage) => void
  selectedMatterId: string | null
  onSelectMatter: (id: string) => void
  matterPage: MatterPageKey
  onMatterPageChange: (page: MatterPageKey) => void
  askMode: AskMode
  askHistory: AskHistoryItem[]
  selectedHistoryId: string
  onSelectHistory: (id: string) => void
  onNewConversation: () => void
}) {
  const selectedMatter = getMatter(selectedMatterId)

  return (
    <aside className="sidebar">
      <div className="brand-row">
        <img className="brand-mark" src="/lawvriksh-logo.png" alt="LawVriksh" />
        <span className="brand-name">LawVriksh</span>
        <button className="sidebar-toggle" onClick={onToggleCollapsed} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
        </button>
      </div>

      <nav className="global-nav" aria-label="Main navigation">
        {globalNavItems.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            title={label}
            className={`nav-item global-nav-item ${globalPage === key ? "active" : ""}`}
            onClick={() => onGlobalPageChange(key)}
          >
            <Icon size={18} /><span>{label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-context">
        {globalPage === "home" && (
          <RecentMattersList items={getRecentMatters(4)} selectedId={selectedMatterId} onSelect={onSelectMatter} />
        )}
        {globalPage === "ask" && (
          <AskContext mode={askMode} items={askHistory} selectedId={selectedHistoryId} onSelect={onSelectHistory} onNew={onNewConversation} />
        )}
        {globalPage === "matters" && (
          selectedMatter ? (
            <MatterContext matter={selectedMatter} matterPage={matterPage} onMatterPageChange={onMatterPageChange} onSelectMatter={onSelectMatter} />
          ) : (
            <RecentMattersList items={getRecentMatters(6)} selectedId={selectedMatterId} onSelect={onSelectMatter} />
          )
        )}
        {globalPage === "playbooks" && <PlaybooksContext />}
      </div>

      <div className="sidebar-actions">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" size="icon-sm" aria-label="Create or upload" className="quick-create" />}>
            <Plus size={19} />
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-52">
            <DropdownMenuItem><FileText /> Upload document</DropdownMenuItem>
            <DropdownMenuItem><FolderKanban /> Create new matter</DropdownMenuItem>
            <DropdownMenuItem><SquarePen /> Create new note</DropdownMenuItem>
            <DropdownMenuItem><Upload /> Upload to workspace</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <div className="sidebar-profile">
          <div className="avatar">PJ</div>
          <div className="profile-copy"><strong>Prabhjot Jaswal</strong><span>Advocate</span></div>
        </div>
      </div>
    </aside>
  )
}
