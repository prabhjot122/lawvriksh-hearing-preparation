import { useEffect, useMemo, useRef, useState } from "react"
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FilePlus2,
  Folder as FolderIcon,
  FolderInput,
  Layers,
  Link2,
  MoreHorizontal,
  PanelRightClose,
  Plus,
  RotateCcw,
  ScanText,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  X,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"
import {
  factsStatusOptions,
  libraryDocumentRows,
  matterDocumentRows,
  reviewStatusOptions,
  smartFilters,
  type DocAction,
  type FactsStatus,
  type LibraryDocumentRow,
  type MatterDocumentRow,
  type ReviewStatus,
  type SmartFilterId,
} from "@/lib/documents-data"
import { getMatter, type Matter } from "@/lib/workspace-data"
import { MatterSwitcher } from "@/sidebar"

const PAGE_SIZE = 6
const ALL_LIBRARY_MATTERS_ID = "all-library-matters"

const reviewStatusStyles: Record<ReviewStatus, string> = {
  Ready: "border-transparent bg-[#dcfce7] text-[#166534]",
  Processing: "border-transparent bg-[#fef3c7] text-[#92400e]",
  "Needs attention": "border-transparent bg-destructive/10 text-destructive",
  Failed: "border-transparent bg-destructive/15 text-destructive",
}

const docActionStyles: Record<DocAction, { label: string; icon: typeof Eye }> = {
  "view-facts": { label: "View facts", icon: Eye },
  "extract-facts": { label: "Extract facts", icon: Sparkles },
  retry: { label: "Retry", icon: RotateCcw },
}

const docActionColors: Record<DocAction, string> = {
  "view-facts": "border-[#bcd6e6] bg-[#eaf3f9] text-[#1f5c80] hover:bg-[#dcecf5]",
  "extract-facts": "border-[#eed9a5] bg-[#fdf1d9] text-[#7a4a08] hover:bg-[#fbe7bd]",
  retry: "border-[#f2c4bc] bg-[#fdeae7] text-[#8c1f14] hover:bg-[#fbdcd5]",
}

// Matches the platform's pill-shaped control tokens (see .mov-upload-button / .secondary-button-lg)
const pillButtonClass = "inline-flex h-[34px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg px-3.5 text-[12px] font-medium gap-1.5"
const chipButtonClass = "inline-flex h-[30px] shrink-0 items-center justify-center whitespace-nowrap rounded-full px-3 text-[11.5px] font-medium gap-1.5"

const smartFilterStyles: Record<SmartFilterId, { idle: string; active: string }> = {
  "needs-attention": { idle: "border-[#f2c4bc] bg-[#fdeae7] text-[#8c1f14] hover:bg-[#fbdcd5]", active: "border-[#e6a99c] bg-[#f8c9bd] text-[#6e160c]" },
  "ocr-issues": { idle: "border-[#eed9a5] bg-[#fdf1d9] text-[#7a4a08] hover:bg-[#fbe7bd]", active: "border-[#e0c37e] bg-[#f7dfa9] text-[#5c3705]" },
  "recently-uploaded": { idle: "border-border bg-accent text-accent-foreground hover:bg-accent/80", active: "border-primary/40 bg-accent text-accent-foreground" },
  "linked-to-draft": { idle: "border-[#c5dfca] bg-[#e8f3ea] text-[#356544] hover:bg-[#dceee0]", active: "border-[#a8d0b1] bg-[#d3ead8] text-[#284d33]" },
  "not-linked-to-draft": { idle: "border-border bg-muted text-muted-foreground hover:bg-muted/70", active: "border-border bg-muted text-foreground" },
}

function PdfIcon({ className }: { className?: string }) {
  return (
    <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-md bg-[#fbe4de] text-[#a5342a]", className)}>
      <FileText className="size-3.5" />
    </span>
  )
}

const badgeTextClass = "h-[19px] gap-1 px-1.5 text-[10.5px] font-medium"

function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  return (
    <Badge variant="outline" className={cn(badgeTextClass, reviewStatusStyles[status])}>
      {status === "Needs attention" && <AlertTriangle className="size-2.5" />}
      {status}
    </Badge>
  )
}

function DocActionButton({ action }: { action: DocAction }) {
  const { label, icon: Icon } = docActionStyles[action]
  return (
    <button type="button" className={cn(chipButtonClass, "border", docActionColors[action])}>
      <Icon className="size-3" /> {label}
    </button>
  )
}

function DraftBadge({ draft }: { draft: MatterDocumentRow["linkedDraft"] }) {
  if (draft === "Not linked") return <Badge variant="outline" className={cn(badgeTextClass, "border-border bg-transparent text-muted-foreground")}>Not linked</Badge>
  return (
    <Badge variant="outline" className={cn(badgeTextClass, "border-transparent bg-accent text-accent-foreground")}>
      <Link2 className="size-2.5" />
      {draft}
    </Badge>
  )
}

type SheetFilters = {
  statuses: Set<ReviewStatus>
  facts: Set<FactsStatus>
  draftUsage: "any" | "linked-any" | "not-linked" | "linked-active"
  dateRange: "any" | "today" | "7d" | "30d" | "custom"
}

const emptySheetFilters: SheetFilters = {
  statuses: new Set(),
  facts: new Set(),
  draftUsage: "any",
  dateRange: "any",
}

function toggleInSet<T>(set: Set<T>, value: T) {
  const next = new Set(set)
  if (next.has(value)) next.delete(value)
  else next.add(value)
  return next
}

export function MatterDocumentsPage({ matter }: { matter: Matter }) {
  const [scope, setScope] = useState<"matter" | "library">("matter")

  // Matter-scope state
  const [search, setSearch] = useState("")
  const [activeSmartFilters, setActiveSmartFilters] = useState<Set<SmartFilterId>>(new Set())
  const [appliedFilters, setAppliedFilters] = useState<SheetFilters>(emptySheetFilters)
  const [draftFilters, setDraftFilters] = useState<SheetFilters>(emptySheetFilters)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set())
  const [page, setPage] = useState(1)

  // Library-scope state
  const [librarySearch, setLibrarySearch] = useState("")
  const [libraryLocationFilter, setLibraryLocationFilter] = useState<"all" | string>("all")
  const [selectedLibraryRows, setSelectedLibraryRows] = useState<Set<string>>(new Set())

  const toggleSmartFilter = (id: SmartFilterId) => {
    setPage(1)
    setActiveSmartFilters((current) => toggleInSet(current, id))
  }

  const matchesSmartFilters = (doc: MatterDocumentRow) => {
    for (const id of activeSmartFilters) {
      if (id === "needs-attention" && doc.reviewStatus !== "Needs attention") return false
      if (id === "ocr-issues" && !doc.ocrIssue) return false
      if (id === "recently-uploaded" && !doc.recentlyUploaded) return false
      if (id === "linked-to-draft" && doc.linkedDraft === "Not linked") return false
      if (id === "not-linked-to-draft" && doc.linkedDraft !== "Not linked") return false
    }
    return true
  }

  const matchesSheetFilters = (doc: MatterDocumentRow) => {
    if (appliedFilters.statuses.size && !appliedFilters.statuses.has(doc.reviewStatus)) return false
    if (appliedFilters.facts.size && !appliedFilters.facts.has(doc.facts)) return false
    if (appliedFilters.draftUsage === "linked-any" && doc.linkedDraft === "Not linked") return false
    if (appliedFilters.draftUsage === "not-linked" && doc.linkedDraft !== "Not linked") return false
    if (appliedFilters.draftUsage === "linked-active" && doc.linkedDraft !== "Writ Petition") return false
    if (appliedFilters.dateRange === "today" && doc.updatedSort < 125) return false
    if (appliedFilters.dateRange === "7d" && doc.updatedSort < 105) return false
    if (appliedFilters.dateRange === "30d" && doc.updatedSort < 60) return false
    return true
  }

  const visibleRows = useMemo(() => {
    const query = search.trim().toLowerCase()
    const rows = matterDocumentRows.filter((doc) => {
      if (!matchesSmartFilters(doc)) return false
      if (!matchesSheetFilters(doc)) return false
      if (!query) return true
      return `${doc.name} ${doc.type} ${doc.folderLabel}`.toLowerCase().includes(query)
    })
    return [...rows].sort((a, b) => b.updatedSort - a.updatedSort)
  }, [search, activeSmartFilters, appliedFilters])

  const totalPages = Math.max(1, Math.ceil(visibleRows.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = visibleRows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  const allPageSelected = pageRows.length > 0 && pageRows.every((doc) => selectedRows.has(doc.id))
  const somePageSelected = pageRows.some((doc) => selectedRows.has(doc.id))

  const toggleRow = (id: string) => setSelectedRows((current) => toggleInSet(current, id))
  const toggleAllOnPage = () => {
    setSelectedRows((current) => {
      const next = new Set(current)
      if (allPageSelected) pageRows.forEach((doc) => next.delete(doc.id))
      else pageRows.forEach((doc) => next.add(doc.id))
      return next
    })
  }

  const hasAnyFilterActive = activeSmartFilters.size > 0 || search.trim().length > 0 ||
    appliedFilters.statuses.size > 0 || appliedFilters.facts.size > 0 ||
    appliedFilters.draftUsage !== "any" || appliedFilters.dateRange !== "any"

  const clearAllFilters = () => {
    setSearch("")
    setActiveSmartFilters(new Set())
    setAppliedFilters(emptySheetFilters)
    setDraftFilters(emptySheetFilters)
    setPage(1)
  }

  const openSheet = () => { setDraftFilters(appliedFilters); setSheetOpen(true) }
  const applySheet = () => { setAppliedFilters(draftFilters); setSheetOpen(false); setPage(1) }
  const clearSheet = () => { setDraftFilters(emptySheetFilters) }

  // --- Library scope derived data ---
  const libraryMatterFilterName = libraryLocationFilter === "all" ? null : getMatter(libraryLocationFilter)?.name ?? null

  const visibleLibraryRows = useMemo(() => {
    const query = librarySearch.trim().toLowerCase()
    const currentMatterNames = new Set(matterDocumentRows.map((doc) => doc.name))
    return libraryDocumentRows.filter((doc) => {
      if (currentMatterNames.has(doc.name)) return false
      if (libraryMatterFilterName && doc.location !== libraryMatterFilterName) return false
      if (!query) return true
      return `${doc.name} ${doc.type} ${doc.location}`.toLowerCase().includes(query)
    })
  }, [librarySearch, libraryMatterFilterName])

  const toggleLibraryRow = (id: string) => setSelectedLibraryRows((current) => toggleInSet(current, id))

  const noDocumentsAtAll = matterDocumentRows.length === 0
  const noFilterMatches = !noDocumentsAtAll && visibleRows.length === 0

  return (
    <div className="matter-page documents-page">
      {/* 1. Title */}
      <div className="flex shrink-0 flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-[26px] leading-none font-normal text-foreground">Documents</h1>
          <p className="mt-1.5 text-[12.5px] text-muted-foreground">Manage, review, and organise documents connected to this matter.</p>
        </div>
      </div>

      {scope === "matter" ? (
        <>
          {/* 2. Primary toolbar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <ScopeTabs scope={scope} onScopeChange={setScope} />

              <div className="relative min-w-0 max-w-md flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1) }}
                  placeholder="Search documents by name, type, content, or tag…"
                  className="h-[34px] rounded-lg border-border bg-[#fffaf4] pl-9 text-[12px] placeholder:text-muted-foreground"
                />
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Button
                variant="outline"
                className={cn(pillButtonClass, "border-border bg-[#fffaf4] text-[#4b3428] hover:border-[#d88a65] hover:bg-[#f5e5d7] hover:text-[#8d3515]")}
                onClick={openSheet}
              >
                <SlidersHorizontal className="size-3.5" /> Filters
                {(appliedFilters.statuses.size + appliedFilters.facts.size +
                  (appliedFilters.draftUsage !== "any" ? 1 : 0) + (appliedFilters.dateRange !== "any" ? 1 : 0)) > 0 && (
                  <Badge className="h-[18px] rounded-full px-1.5 text-[10.5px]">
                    {appliedFilters.statuses.size + appliedFilters.facts.size +
                      (appliedFilters.draftUsage !== "any" ? 1 : 0) + (appliedFilters.dateRange !== "any" ? 1 : 0)}
                  </Badge>
                )}
              </Button>
              <FilterDrawer open={sheetOpen} onClose={() => setSheetOpen(false)} title="Filter documents">
                  <div className="flex-1 space-y-6 overflow-y-auto px-5 py-4">
                    <FilterGroup title="Review status">
                      <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
                        {reviewStatusOptions.map((status) => (
                          <label key={status} className="flex items-center gap-2 text-[12.5px] text-foreground">
                            <Checkbox
                              checked={draftFilters.statuses.has(status)}
                              onCheckedChange={() => setDraftFilters((f) => ({ ...f, statuses: toggleInSet(f.statuses, status) }))}
                            />
                            {status}
                          </label>
                        ))}
                      </div>
                    </FilterGroup>

                    <FilterGroup title="Facts status">
                      <div className="grid grid-cols-2 gap-x-3 gap-y-2.5">
                        {factsStatusOptions.map((fact) => (
                          <label key={fact} className="flex items-center gap-2 text-[12.5px] text-foreground">
                            <Checkbox
                              checked={draftFilters.facts.has(fact)}
                              onCheckedChange={() => setDraftFilters((f) => ({ ...f, facts: toggleInSet(f.facts, fact) }))}
                            />
                            {fact}
                          </label>
                        ))}
                      </div>
                    </FilterGroup>

                    <FilterGroup title="Draft usage">
                      <RadioGroup
                        value={draftFilters.draftUsage}
                        onValueChange={(v) => setDraftFilters((f) => ({ ...f, draftUsage: v as SheetFilters["draftUsage"] }))}
                        className="gap-2.5"
                      >
                        {[
                          { value: "any", label: "Any" },
                          { value: "linked-any", label: "Linked to any draft" },
                          { value: "not-linked", label: "Not linked to a draft" },
                          { value: "linked-active", label: "Linked to active draft" },
                        ].map((opt) => (
                          <label key={opt.value} className="flex items-center gap-2 text-[12.5px] text-foreground">
                            <RadioGroupItem value={opt.value} />
                            {opt.label}
                          </label>
                        ))}
                      </RadioGroup>
                    </FilterGroup>

                    <FilterGroup title="Date">
                      <RadioGroup
                        value={draftFilters.dateRange}
                        onValueChange={(v) => setDraftFilters((f) => ({ ...f, dateRange: v as SheetFilters["dateRange"] }))}
                        className="gap-2.5"
                      >
                        {[
                          { value: "any", label: "Any time" },
                          { value: "today", label: "Uploaded today" },
                          { value: "7d", label: "Last 7 days" },
                          { value: "30d", label: "Last 30 days" },
                          { value: "custom", label: "Custom date range" },
                        ].map((opt) => (
                          <label key={opt.value} className="flex items-center gap-2 text-[12.5px] text-foreground">
                            <RadioGroupItem value={opt.value} />
                            {opt.label}
                          </label>
                        ))}
                      </RadioGroup>
                    </FilterGroup>
                  </div>
                  <div className="mt-auto flex shrink-0 flex-row items-center justify-between gap-2 border-t border-border px-5 py-4">
                    <button className={cn(pillButtonClass, "text-muted-foreground hover:text-foreground")} onClick={clearSheet}>Clear filters</button>
                    <button
                      className={cn(pillButtonClass, "border border-primary bg-primary text-primary-foreground hover:bg-[color-mix(in_srgb,var(--primary),#000_10%)]")}
                      onClick={applySheet}
                    >
                      Apply filters
                    </button>
                  </div>
              </FilterDrawer>

              <DropdownMenu>
                <DropdownMenuTrigger render={<Button variant="outline" className={cn(pillButtonClass, "border-primary bg-transparent text-primary hover:bg-primary/10")} />}>
                  <Plus className="size-3.5" /> Add documents
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={8} className="w-56">
                  <DropdownMenuItem className="text-[12.5px]"><Upload className="size-4" /> Upload new documents</DropdownMenuItem>
                  <DropdownMenuItem className="text-[12.5px]" onClick={() => setScope("library")}><FolderInput className="size-4" /> Add existing documents</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* 4. Smart filter chips */}
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {smartFilters.map((chip) => {
              const active = activeSmartFilters.has(chip.id)
              const tone = smartFilterStyles[chip.id]
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleSmartFilter(chip.id)}
                  className={cn(
                    chipButtonClass,
                    "inline-flex items-center border transition-colors",
                    active ? tone.active : tone.idle,
                    active && "ring-1 ring-inset ring-current/25"
                  )}
                >
                  {active && <Check className="size-3" />}
                  {chip.label}
                  <span className="text-[10.5px] opacity-70">{chip.count}</span>
                </button>
              )
            })}
            {hasAnyFilterActive && (
              <Button size="sm" variant="ghost" className="h-[30px] gap-1 text-[11.5px] text-muted-foreground" onClick={clearAllFilters}>
                <X className="size-3" /> Clear all
              </Button>
            )}
          </div>

          <div className="shrink-0 border-b border-border pb-2.5" />

          {/* Bulk selection bar */}
          {selectedRows.size > 0 && (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/25 bg-accent/60 px-3.5 py-2">
              <span className="flex items-center gap-2 text-[12.5px] font-medium text-foreground">
                <Badge className="h-[18px] rounded-full px-1.5 text-[10.5px]">{selectedRows.size}</Badge>
                document{selectedRows.size === 1 ? "" : "s"} selected
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button className={cn(chipButtonClass, "border border-border bg-background text-[#4b3428] hover:border-[#d88a65] hover:bg-[#f5e5d7]")}><Link2 className="size-3.5" /> Link to draft</button>
                <button className={cn(chipButtonClass, "border border-border bg-background text-[#4b3428] hover:border-[#d88a65] hover:bg-[#f5e5d7]")}><FolderInput className="size-3.5" /> Move to folder</button>
                <button className={cn(chipButtonClass, "border border-destructive/30 bg-destructive/10 text-destructive hover:bg-destructive/20")}><Trash2 className="size-3.5" /> Delete</button>
                <button className={cn(chipButtonClass, "gap-1 text-muted-foreground hover:text-foreground")} onClick={() => setSelectedRows(new Set())}>
                  <X className="size-3.5" /> Clear
                </button>
              </div>
            </div>
          )}

          {/* 7. Table */}
          <div className="min-h-0 flex-1">
          {noDocumentsAtAll ? (
            <EmptyState
              title="No documents have been added to this matter yet."
              primaryLabel="Add documents"
              onPrimary={() => {}}
            />
          ) : noFilterMatches ? (
            <EmptyState
              title="No documents match your filters."
              description="Try a different search term or clear the active filters."
              primaryLabel="Clear filters"
              onPrimary={clearAllFilters}
            />
          ) : (
              <Table containerClassName="h-full rounded-lg border border-border bg-white">
                <TableHeader className="sticky top-0 z-10 bg-white">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-10">
                      <Checkbox
                        checked={allPageSelected}
                        indeterminate={!allPageSelected && somePageSelected}
                        onCheckedChange={toggleAllOnPage}
                        aria-label="Select all documents on this page"
                      />
                    </TableHead>
                    <TableHead className="min-w-[220px] text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Document</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Status</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Linked draft</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Size</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Uploaded</TableHead>
                    <TableHead className="w-[132px] text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Action</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pageRows.map((doc) => (
                    <TableRow key={doc.id} data-state={selectedRows.has(doc.id) ? "selected" : undefined}>
                      <TableCell>
                        <Checkbox checked={selectedRows.has(doc.id)} onCheckedChange={() => toggleRow(doc.id)} aria-label={`Select ${doc.name}`} />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <PdfIcon />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <button className="truncate text-left text-[12.5px] font-medium text-foreground hover:text-primary">{doc.name}</button>
                              {doc.ocrIssue && (
                                <button className="inline-flex shrink-0 items-center gap-1 text-[11px] font-medium text-primary hover:underline">
                                  <ScanText className="size-3" /> Review OCR
                                </button>
                              )}
                            </div>
                            <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">{doc.meta}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell><ReviewStatusBadge status={doc.reviewStatus} /></TableCell>
                      <TableCell><DraftBadge draft={doc.linkedDraft} /></TableCell>
                      <TableCell className="whitespace-nowrap text-[11.5px] text-muted-foreground">{doc.size}</TableCell>
                      <TableCell className="whitespace-nowrap text-[11.5px] text-muted-foreground">{doc.updated}</TableCell>
                      <TableCell>{doc.docAction && <DocActionButton action={doc.docAction} />}</TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
                            <MoreHorizontal className="size-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" sideOffset={6} className="w-52">
                            <DropdownMenuItem className="text-[12.5px]"><ExternalLink className="size-4" /> Open document</DropdownMenuItem>
                            <DropdownMenuItem className="text-[12.5px]"><ScanText className="size-4" /> Review OCR</DropdownMenuItem>
                            <DropdownMenuItem className="text-[12.5px]"><Eye className="size-4" /> View extracted facts</DropdownMenuItem>
                            <DropdownMenuItem className="text-[12.5px]"><Link2 className="size-4" /> Link to draft</DropdownMenuItem>
                            <DropdownMenuItem className="text-[12.5px]"><FolderInput className="size-4" /> Move to folder</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="text-[12.5px]"><Download className="size-4" /> Download</DropdownMenuItem>
                            <DropdownMenuItem variant="destructive" className="text-[12.5px]"><Trash2 className="size-4" /> Delete</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
          )}
          </div>

          {/* 11. Footer */}
          {!noDocumentsAtAll && !noFilterMatches && (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-[11.5px] text-muted-foreground">
                Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, visibleRows.length)} of {visibleRows.length} documents
              </span>
              <Pagination className="mx-0 w-auto">
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious onClick={() => setPage((p) => Math.max(1, p - 1))} className={cn("text-[11.5px]", currentPage === 1 && "pointer-events-none opacity-40")} />
                  </PaginationItem>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <PaginationItem key={n}>
                      <PaginationLink isActive={n === currentPage} onClick={() => setPage(n)} className="text-[11.5px]">{n}</PaginationLink>
                    </PaginationItem>
                  ))}
                  <PaginationItem>
                    <PaginationNext onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className={cn("text-[11.5px]", currentPage === totalPages && "pointer-events-none opacity-40")} />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </>
      ) : (
        <>
          {/* Library mode toolbar */}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <ScopeTabs scope={scope} onScopeChange={setScope} />

              <div className="relative min-w-0 max-w-md flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input value={librarySearch} onChange={(e) => setLibrarySearch(e.target.value)} placeholder="Search the document library…" className="h-[34px] rounded-lg border-border bg-[#fffaf4] pl-9 text-[12px] placeholder:text-muted-foreground" />
              </div>
            </div>
          </div>

          {/* Helper callout */}
          <div className="flex shrink-0 items-start gap-2.5 rounded-lg border border-primary/25 bg-accent/50 px-3.5 py-2.5">
            <FilePlus2 className="mt-0.5 size-3.5 shrink-0 text-primary" />
            <p className="text-[12px] text-foreground">
              Select the documents you'd like to migrate into <strong>{matter.name}</strong>. Documents already in this matter aren't shown here.
            </p>
          </div>

          {/* Matter filter */}
          <div className="flex shrink-0 items-center">
            <MatterSwitcher
              selectedId={libraryLocationFilter === "all" ? ALL_LIBRARY_MATTERS_ID : libraryLocationFilter}
              onSelect={(id) => setLibraryLocationFilter(id === ALL_LIBRARY_MATTERS_ID ? "all" : id)}
              align="start"
              topOption={{ id: ALL_LIBRARY_MATTERS_ID, label: "All documents", icon: Layers }}
              trigger={
                <span className="inline-flex h-[38px] shrink-0 items-center gap-2 rounded-lg border border-primary/40 bg-white py-1.5 pr-3 pl-1.5 shadow-sm transition-colors hover:border-primary hover:bg-primary/5">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                    {libraryLocationFilter === "all" ? <Layers className="size-3.5" /> : <FolderIcon className="size-3.5" />}
                  </span>
                  <span className="max-w-[220px] truncate text-[12.5px] font-semibold text-foreground">
                    {libraryLocationFilter === "all" ? "All documents" : (getMatter(libraryLocationFilter)?.name ?? libraryLocationFilter)}
                  </span>
                  <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
                </span>
              }
            />
          </div>

          <div className="shrink-0 border-b border-border pb-2.5" />

          {selectedLibraryRows.size > 0 && (
            <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-lg border border-primary/25 bg-accent/60 px-3.5 py-2">
              <span className="flex items-center gap-2 text-[12.5px] font-medium text-foreground">
                <Badge className="h-[18px] rounded-full px-1.5 text-[10.5px]">{selectedLibraryRows.size}</Badge>
                document{selectedLibraryRows.size === 1 ? "" : "s"} selected
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button className={cn(chipButtonClass, "border border-border bg-background text-[#4b3428] hover:border-[#d88a65] hover:bg-[#f5e5d7]")}><Eye className="size-3.5" /> Preview</button>
                <button className={cn(chipButtonClass, "border border-border bg-background text-[#4b3428] hover:border-[#d88a65] hover:bg-[#f5e5d7]")}><ExternalLink className="size-3.5" /> View source matter</button>
                <button className={cn(pillButtonClass, "h-[30px] border border-primary bg-primary text-[11.5px] text-primary-foreground hover:bg-[color-mix(in_srgb,var(--primary),#000_10%)]")}><FilePlus2 className="size-3.5" /> Add selected to {matter.name}</button>
                <button className={cn(chipButtonClass, "gap-1 text-muted-foreground hover:text-foreground")} onClick={() => setSelectedLibraryRows(new Set())}>
                  <X className="size-3.5" /> Clear
                </button>
              </div>
            </div>
          )}

          <div className="min-h-0 flex-1">
          {visibleLibraryRows.length === 0 ? (
            <EmptyState title="No documents match your search." description="Try a different search term." primaryLabel="Clear search" onPrimary={() => setLibrarySearch("")} />
          ) : (
              <Table containerClassName="h-full rounded-lg border-2 border-primary/35 bg-white ring-2 ring-primary/10">
                <TableHeader className="sticky top-0 z-10 bg-white">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-10" />
                    <TableHead className="min-w-[220px] text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Document</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Status</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Matter / Location</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Size</TableHead>
                    <TableHead className="text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Uploaded</TableHead>
                    <TableHead className="w-[132px] text-[10px] font-semibold tracking-wide text-muted-foreground uppercase">Action</TableHead>
                    <TableHead className="w-10" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {visibleLibraryRows.map((doc) => (
                    <LibraryRow key={doc.id} doc={doc} checked={selectedLibraryRows.has(doc.id)} onToggle={() => toggleLibraryRow(doc.id)} matterName={matter.name} />
                  ))}
                </TableBody>
              </Table>
          )}
          </div>

          <span className="shrink-0 text-[11.5px] text-muted-foreground">Showing {visibleLibraryRows.length} of {libraryDocumentRows.length} library documents</span>
        </>
      )}
    </div>
  )
}

function LibraryRow({ doc, checked, onToggle, matterName }: { doc: LibraryDocumentRow; checked: boolean; onToggle: () => void; matterName: string }) {
  return (
    <TableRow data-state={checked ? "selected" : undefined}>
      <TableCell><Checkbox checked={checked} onCheckedChange={onToggle} aria-label={`Select ${doc.name}`} /></TableCell>
      <TableCell>
        <div className="flex items-center gap-2.5">
          <PdfIcon />
          <div className="min-w-0">
            <button className="truncate text-left text-[12.5px] font-medium text-foreground hover:text-primary">{doc.name}</button>
            <p className="mt-0.5 truncate text-[10.5px] text-muted-foreground">{doc.meta}</p>
          </div>
        </div>
      </TableCell>
      <TableCell><ReviewStatusBadge status={doc.status} /></TableCell>
      <TableCell className="whitespace-nowrap text-[11.5px] text-muted-foreground">{doc.location}</TableCell>
      <TableCell className="whitespace-nowrap text-[11.5px] text-muted-foreground">{doc.size}</TableCell>
      <TableCell className="whitespace-nowrap text-[11.5px] text-muted-foreground">{doc.updated}</TableCell>
      <TableCell>{doc.docAction && <DocActionButton action={doc.docAction} />}</TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
            <MoreHorizontal className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={6} className="w-56">
            <DropdownMenuItem className="text-[12.5px]"><Eye className="size-4" /> Preview</DropdownMenuItem>
            <DropdownMenuItem className="text-[12.5px]"><FilePlus2 className="size-4" /> Add to {matterName}</DropdownMenuItem>
            <DropdownMenuItem className="text-[12.5px]"><ExternalLink className="size-4" /> View source matter</DropdownMenuItem>
            <DropdownMenuItem className="text-[12.5px]"><Download className="size-4" /> Download</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

function ScopeTabs({ scope, onScopeChange }: { scope: "matter" | "library"; onScopeChange: (scope: "matter" | "library") => void }) {
  const tabClass = (active: boolean) =>
    cn(
      "rounded-[7px] px-4 text-[12.5px] font-semibold transition-colors",
      active
        ? "!bg-primary !text-primary-foreground shadow-[0_2px_8px_color-mix(in_srgb,var(--primary)_30%,transparent)]"
        : "bg-white text-[#7a6552]"
    )
  return (
    <Tabs value={scope} onValueChange={(v) => onScopeChange(v as "matter" | "library")}>
      <TabsList className="h-9 shrink-0 gap-1 rounded-lg border border-border bg-white p-1">
        <TabsTrigger value="matter" className={tabClass(scope === "matter")}>This matter</TabsTrigger>
        <TabsTrigger value="library" className={tabClass(scope === "library")}>Document Library</TabsTrigger>
      </TabsList>
    </Tabs>
  )
}

function FilterDrawer({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: React.ReactNode
}) {
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) onClose()
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose()
    }
    document.addEventListener("mousedown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open, onClose])

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="false"
      aria-hidden={!open}
      aria-label={title}
      className={cn(
        "fixed inset-y-0 right-0 z-40 flex w-full max-w-sm flex-col border-l border-border bg-popover text-popover-foreground shadow-2xl transition-transform duration-300 ease-in-out",
        open ? "translate-x-0" : "pointer-events-none translate-x-full"
      )}
    >
      <div className="flex shrink-0 items-center justify-between border-b border-border px-5 py-4">
        <h2 className="text-[14px] font-semibold text-foreground">{title}</h2>
        <button
          type="button"
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={onClose}
          aria-label="Collapse filters"
        >
          <PanelRightClose className="size-4" />
        </button>
      </div>
      {children}
    </div>
  )
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-2.5 text-[10.5px] font-semibold tracking-wide text-muted-foreground uppercase">{title}</Label>
      {children}
    </div>
  )
}

function EmptyState({
  title,
  description,
  primaryLabel,
  secondaryLabel,
  onPrimary,
  onSecondary,
}: {
  title: string
  description?: string
  primaryLabel: string
  secondaryLabel?: string
  onPrimary: () => void
  onSecondary?: () => void
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
      <div className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <FolderIcon className="size-5" />
      </div>
      <div className="space-y-1">
        <p className="text-[12.5px] font-medium text-foreground">{title}</p>
        {description && <p className="max-w-sm text-[11.5px] text-muted-foreground">{description}</p>}
      </div>
      <div className="mt-1 flex items-center gap-2">
        <button className={cn(pillButtonClass, "h-[30px] border border-primary bg-primary text-[11.5px] text-primary-foreground hover:bg-[color-mix(in_srgb,var(--primary),#000_10%)]")} onClick={onPrimary}>{primaryLabel}</button>
        {secondaryLabel && (
          <button className={cn(chipButtonClass, "border border-border bg-background text-[#4b3428] hover:border-[#d88a65] hover:bg-[#f5e5d7]")} onClick={onSecondary}>{secondaryLabel}</button>
        )}
      </div>
    </div>
  )
}
