import { useState } from "react"
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardCheck,
  FileText,
  FolderKanban,
  GitCompare,
  Plus,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  SquarePen,
  StickyNote,
  User,
} from "lucide-react"

import { MatterSwitcher } from "@/sidebar"
import {
  getMatterOverviewBrief,
  getRecentMatters,
  matterDocuments,
  matterDrafts,
  matterFacts,
  matterMatrixRows,
  matterNavGroups,
  matterNotes,
  matters,
  matterNavLabel,
  type Matter,
  type MatterPageKey,
} from "@/lib/workspace-data"

export function MatterPageHeader({
  matter,
  pageLabel,
  phase,
  onPhaseReset,
  onSelectMatter,
}: {
  matter: Matter
  pageLabel: string
  phase?: string
  onPhaseReset?: () => void
  onSelectMatter: (id: string) => void
}) {
  return (
    <div className="matter-page-header">
      <MatterSwitcher
        selectedId={matter.id}
        onSelect={onSelectMatter}
        align="start"
        trigger={
          <span className="matter-page-header-trigger">
            <strong>{matter.name}</strong>
            <ChevronDown size={12} />
          </span>
        }
      />
      <span className="matter-page-header-case">{matter.caseNumber}</span>
      <span className="matter-page-header-sep">/</span>
      {phase ? (
        <>
          <button className="matter-page-header-link" onClick={onPhaseReset}>{pageLabel}</button>
          <span className="matter-page-header-sep">/</span>
          <span className="matter-page-header-current">{phase}</span>
        </>
      ) : (
        <span className="matter-page-header-current">{pageLabel}</span>
      )}
    </div>
  )
}

function AttentionDots({ matter }: { matter: Matter }) {
  const total = matter.attention.documents + matter.attention.factsReview + matter.attention.hearingPrep + matter.attention.docsMatrix
  if (!total) return <span className="matter-card-clear"><Check size={11} /> Nothing pending</span>
  return <span className="matter-card-attention"><AlertTriangle size={11} /> {total} need attention</span>
}

export function HomePage({
  onSelectMatter,
  onGoToAsk,
  onGoToMatters,
}: {
  onSelectMatter: (id: string) => void
  onGoToAsk: () => void
  onGoToMatters: () => void
}) {
  const recent = getRecentMatters(4)
  return (
    <div className="home-page">
      <section className="home-hero">
        <span className="eyebrow">Wednesday · 31 July</span>
        <h1>Good afternoon, <em>Prabhjot</em></h1>
        <p>Pick up where you left off, or start something new.</p>
        <div className="home-hero-actions">
          <button className="primary-button-lg" onClick={onGoToAsk}><Sparkles size={16} /> Ask a question</button>
          <button className="secondary-button-lg" onClick={onGoToMatters}><FolderKanban size={16} /> Browse matters</button>
        </div>
      </section>

      <section className="home-section">
        <div className="home-section-title"><h2>Recent Matters</h2><button className="text-link" onClick={onGoToMatters}>View all <ArrowRight size={13} /></button></div>
        <div className="matter-card-grid">
          {recent.map((matter) => (
            <button className="matter-card" key={matter.id} onClick={() => onSelectMatter(matter.id)}>
              <span className="matter-card-top"><FolderKanban size={16} /><span>{matter.practiceArea}</span></span>
              <strong>{matter.name}</strong>
              <span className="matter-card-case">{matter.caseNumber}</span>
              <span className="matter-card-foot"><span>{matter.lastActivity}</span><AttentionDots matter={matter} /></span>
            </button>
          ))}
        </div>
      </section>
    </div>
  )
}

export function MattersListPage({ onSelectMatter }: { onSelectMatter: (id: string) => void }) {
  const [search, setSearch] = useState("")
  const visible = matters.filter((matter) => `${matter.name} ${matter.caseNumber} ${matter.practiceArea}`.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="matters-list-page">
      <header className="matters-list-header">
        <div><h1>Matters</h1><p>{matters.length} matters in your workspace</p></div>
        <div className="matters-list-actions">
          <label className="matters-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search matters" /></label>
          <button className="primary-button-lg"><Plus size={15} /> New matter</button>
        </div>
      </header>
      <div className="matters-table">
        <div className="matters-table-row matters-table-head">
          <span>Matter</span><span>Court &amp; stage</span><span>Last activity</span><span>Attention</span>
        </div>
        {visible.map((matter) => (
          <button className="matters-table-row" key={matter.id} onClick={() => onSelectMatter(matter.id)}>
            <span className="matters-table-name"><strong>{matter.name}</strong><small>{matter.caseNumber} · {matter.practiceArea}</small></span>
            <span className="matters-table-court">{matter.court}<small>{matter.stage}</small></span>
            <span className="matters-table-activity">{matter.lastActivity}</span>
            <span><AttentionDots matter={matter} /></span>
          </button>
        ))}
        {!visible.length && <p className="matters-empty">No matters match that search.</p>}
      </div>
    </div>
  )
}

export function MatterOverviewPage({
  matter,
  onNavigate,
  onOpenPlaybooks,
}: {
  matter: Matter
  onNavigate: (page: MatterPageKey) => void
  onOpenPlaybooks?: () => void
}) {
  const brief = getMatterOverviewBrief(matter)

  const workItem = matterNavGroups.flatMap((group) => group.items).find((item) => item.key === brief.continueWork.target)
  const WorkIcon = workItem?.icon ?? CalendarDays

  return (
    <div className="overview-scroll">
    <div className="matter-page overview-page">
      <section className="mov-ribbon">
        <div className="mov-ribbon-facts">
          <div className="mov-fact">
            <span>Stage</span>
            <strong>{brief.snapshot.stage}</strong>
          </div>
          <i className="mov-fact-sep" />
          <div className="mov-fact">
            <span>Next hearing</span>
            <strong>{brief.snapshot.nextHearingDate}<small> · {brief.snapshot.nextHearingCourt}</small></strong>
          </div>
        </div>
        <div className="mov-ribbon-status">
          <span className={`mov-status-chip tone-${brief.snapshot.readinessTone}`}>
            <ClipboardCheck size={14} />
            <span><b>{brief.snapshot.readiness}</b><small>{brief.snapshot.readinessNote}</small></span>
          </span>
          <span className={`mov-status-chip tone-${brief.snapshot.blockerTone}`}>
            <AlertTriangle size={14} />
            <span><b>{brief.snapshot.blocker}</b><small>{brief.snapshot.blockerNote}</small></span>
          </span>
        </div>
      </section>

      <section className="mov-card mov-continue-card" title={brief.continueWork.lastActivity}>
        <span className="mov-resume-medallion"><WorkIcon size={17} /></span>
        <div className="mov-resume-text">
          <strong className="mov-resume-title">{brief.continueWork.title}</strong>
          <span className="mov-resume-context">{brief.continueWork.context}</span>
        </div>
        <button className="mov-resume-cta" onClick={() => onNavigate(brief.continueWork.target)}>
          Resume {workItem?.label ?? "Hearing Prep"} <ArrowRight size={13} />
        </button>
      </section>

      <section className="mov-grid">
        <article className="mov-card mov-position">
          <h2 className="mov-position-heading">Current position</h2>
          <p className="mov-position-lead">{brief.position.paragraph}</p>
          <div className="mov-fact-list">
            <div className="mov-fact-row">
              <span className="mov-fact-icon"><User size={15} /></span>
              <span className="mov-fact-label">Side represented</span>
              <strong className="mov-fact-value">{brief.position.side}</strong>
            </div>
            <div className="mov-fact-row">
              <span className="mov-fact-icon"><FileText size={15} /></span>
              <span className="mov-fact-label">Relief sought</span>
              <strong className="mov-fact-value">{brief.position.relief}</strong>
            </div>
            <div className="mov-fact-row">
              <span className="mov-fact-icon"><Scale size={15} /></span>
              <span className="mov-fact-label">Core issue</span>
              <strong className="mov-fact-value">{brief.position.coreIssue}</strong>
            </div>
            <div className="mov-fact-row">
              <span className="mov-fact-icon"><Briefcase size={15} /></span>
              <span className="mov-fact-label">Practice area</span>
              <strong className="mov-fact-value">{matter.practiceArea}</strong>
            </div>
          </div>
          <div className="mov-card-footer">
            <button className="mov-textlink" type="button">View full case details <ArrowRight size={13} /></button>
          </div>
        </article>

        <div className="mov-col mov-aside-col">
          <article className="mov-card mov-progression-card">
            <h2>Case progression</h2>
            <div className="mov-htl">
              <span className="mov-htl-track" />
              {brief.progression.map((stage) => (
                <div className={`mov-htl-item ${stage.label === "Current" ? "is-current" : ""}`} key={stage.label}>
                  <span className="mov-htl-dotrow"><span className="mov-htl-dot" /></span>
                  <span className="mov-htl-label">{stage.label}</span>
                  <strong className="mov-htl-date">{stage.date}</strong>
                  <p className="mov-htl-desc">{stage.description}</p>
                </div>
              ))}
            </div>
            <div className="mov-card-footer">
              <button className="mov-textlink" type="button">View full chronology <ArrowRight size={13} /></button>
            </div>
          </article>

          <article className="mov-card mov-playbooks-card">
            <h2>Connected playbooks</h2>
            <div className="mov-pb-list">
              {brief.playbooks.map((pb) => (
                <button className="mov-pb-row" key={pb.name} onClick={onOpenPlaybooks}>
                  <span className="mov-pb-dot" aria-label={pb.status} />
                  <span className="mov-pb-text"><strong>{pb.name}</strong><small>{pb.info}</small></span>
                  <span className="mov-pb-arrow"><ArrowUpRight size={13} /></span>
                </button>
              ))}
            </div>
            <div className="mov-card-footer mov-playbooks-footer">
              <span>{brief.playbooks.length} playbooks applied to this matter</span>
              <button className="mov-textlink" onClick={onOpenPlaybooks}>Manage playbooks <ArrowRight size={13} /></button>
            </div>
          </article>
        </div>
      </section>
    </div>
    </div>
  )
}

export function MatterDocumentsPage({ matter }: { matter: Matter }) {
  const docs = matterDocuments(matter)
  const groups: { tone: "ready" | "review" | "missing"; title: string }[] = [
    { tone: "ready", title: "Ready" },
    { tone: "review", title: "Needs review" },
    { tone: "missing", title: "Missing" },
  ]
  return (
    <div className="matter-page documents-page">
      {groups.map(({ tone, title }) => {
        const rows = docs.filter((doc) => doc.status === tone)
        if (!rows.length) return null
        return (
          <section className={`doc-group tone-${tone}`} key={tone}>
            <h3><span />{title}<small>{rows.length}</small></h3>
            <div className="doc-rows">
              {rows.map((doc) => (
                <button className="doc-row" key={doc.name}>
                  <FileText size={17} />
                  <span><strong>{doc.name}</strong><small>{doc.meta}</small></span>
                </button>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export function MatterFactsReviewPage({ matter }: { matter: Matter }) {
  const facts = matterFacts(matter)
  return (
    <div className="matter-page facts-page">
      <p className="facts-intro">{facts.filter((f) => !f.verified).length} facts still need verification against the source record.</p>
      <div className="facts-list">
        {facts.map((fact) => (
          <div className={`fact-row ${fact.verified ? "verified" : "unverified"}`} key={fact.fact}>
            {fact.verified ? <ShieldCheck size={16} /> : <AlertTriangle size={16} />}
            <span><strong>{fact.fact}</strong><small>{fact.source}</small></span>
            <i className="fact-status">{fact.verified ? "Verified" : "Needs check"}</i>
          </div>
        ))}
      </div>
    </div>
  )
}

export function MatterDraftsPage({ matter }: { matter: Matter }) {
  const drafts = matterDrafts(matter)
  return (
    <div className="matter-page drafts-page">
      <div className="drafts-list">
        {drafts.map((draft) => (
          <button className="draft-row" key={draft.title}>
            <SquarePen size={16} />
            <span><strong>{draft.title}</strong><small>Updated {draft.updated}</small></span>
            <i className={`draft-status ${draft.status === "Linked" ? "status-linked" : draft.status === "Unlinked" ? "status-unlinked" : "status-review"}`}>{draft.status}</i>
          </button>
        ))}
      </div>
    </div>
  )
}

export function MatterNotesPage({ matter }: { matter: Matter }) {
  const notes = matterNotes(matter)
  return (
    <div className="matter-page notes-page">
      <div className="notes-grid">
        {notes.map((note) => (
          <article className="note-card" key={note.title}>
            <header><StickyNote size={14} /><strong>{note.title}</strong></header>
            <p>{note.snippet}</p>
            <span>{note.updated}</span>
          </article>
        ))}
      </div>
    </div>
  )
}

export function MatterDocsMatrixPage({ matter }: { matter: Matter }) {
  const rows = matterMatrixRows(matter)
  return (
    <div className="matter-page matrix-page">
      <p className="facts-intro"><GitCompare size={14} /> Cross-checking facts across two or more source documents.</p>
      <div className="matrix-table">
        <div className="matrix-row matrix-head"><span>Field</span><span>Source A</span><span>Source B</span><span>Status</span></div>
        {rows.map((row) => (
          <div className={`matrix-row ${row.conflict ? "conflict" : ""}`} key={row.field}>
            <span className="matrix-field">{row.field}</span>
            <span>{row.sourceA}</span>
            <span>{row.sourceB}</span>
            <span className="matrix-status">{row.conflict ? <><AlertTriangle size={13} /> Conflict</> : <><Check size={13} /> Matches</>}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export function matterPageTitle(page: MatterPageKey): string {
  return matterNavLabel(page)
}
