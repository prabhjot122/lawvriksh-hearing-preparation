/* ==========================================================================
   LawVriksh Playbooks — React port of the original dummy frontend.
   Mirrors D:\Landing-page\playbook (index.html + app.js + style.css):
   same views, same state machine, same micro-interactions. No backend.
   ========================================================================== */

import { Fragment, useCallback, useEffect, useReducer, useRef, useState } from "react"
import type { ReactNode } from "react"
import { IconTrash } from "@tabler/icons-react"

import {
  CHAMBER_PLAYBOOKS,
  EXTRACTED_FROM_UPLOAD,
  RULE_FILLERS,
  TEMPLATES,
  addInstructionToPlaybook,
  archiveBlock,
  autoStructure,
  computeImpact,
  computeReview,
  ensureTrailingEmptyBlock,
  findReplaceCandidate,
  getPlaybookStore,
  guessApplyTo,
  guessApplyWhen,
  guessCourt,
  guessLegislation,
  guessSection,
  isInstruction,
  makeEmptyBlock,
  makeHeading,
  matchesSearch,
  originLabel,
  playbookCoverage,
  publishPlaybook,
  recommend,
  relativeDate,
  ruleCount,
  splitIntoRules,
  uid,
  whyText,
  makeConfirmedBlock,
  deriveExecution,
  executionBreakdown,
  logChange,
  ruleSources,
  type InstructionBlock,
  type PlaybookBlock,
  type PlaybookRecord,
} from "@/lib/playbook-data"

import {
  EXECUTION_BLURB,
  EXECUTION_SCHEMA,
  EXECUTION_SLUG,
  EXECUTION_TYPES,
  PROFILE_FIELD_LABEL,
  REQUIREMENT_LEVELS,
  PROFILE_FIELD_OPTIONS,
  PROFILE_QUESTION,
  PROFILE_QUESTION_OPTIONS,
  SEVERITIES,
  STRUCTURAL_PROFILE_FIELDS,
  buildQuestions,
  countRulesOutside,
  emptyProfile,
  inferParams,
  inferPositions,
  inferProfile,
  matchRuleToProfile,
  missingProfileFields,
  profileLine,
  suggestProfileName,
  type ExecutionType,
  type PlaybookProfile,
  type ProfileField,
  type RuleParams,
  type RulePositions,
  type RuleQuestion,
} from "@/lib/playbook-execution"

/* ---------------------------------------------------------------------- */
/* Icons — traced from the original inline SVGs                            */
/* ---------------------------------------------------------------------- */

const S = { fill: "none", viewBox: "0 0 24 24" } as const

const IconSearch = () => <svg className="pbf-icon" {...S}><circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" /><path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
const IconPlus = () => <svg className="pbf-icon" {...S}><path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
const IconPlusBig = () => <svg {...S}><path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
const IconArrowLeft = () => <svg className="pbf-icon" {...S}><path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
const IconClose = () => <svg className="pbf-icon-sm" {...S}><path d="M6 6L18 18M6 18L18 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
const IconCheck = () => <svg className="pbf-icon pbf-check" {...S}><path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
const IconChevronRight = () => <svg {...S}><path d="M9 6L15 12L9 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
const IconChevronLeft = () => <svg className="pbf-icon-sm" {...S}><path d="M15 6L9 12L15 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
const IconMic = () => <svg className="pbf-icon-sm" {...S}><rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.6" /><path d="M5 11C5 14.9 8.1 18 12 18C15.9 18 19 14.9 19 11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M12 18V21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
const IconAttach = () => <svg className="pbf-icon-sm" {...S}><path d="M17 8L9.5 15.5C8.1 16.9 5.9 16.9 4.5 15.5C3.1 14.1 3.1 11.9 4.5 10.5L12.5 2.5C13.4 1.6 14.9 1.6 15.8 2.5C16.7 3.4 16.7 4.9 15.8 5.8L8.3 13.3C7.9 13.7 7.2 13.7 6.8 13.3C6.4 12.9 6.4 12.2 6.8 11.8L13.3 5.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
const IconUpload = () => <svg className="pbf-icon-lg" {...S}><path d="M12 4V15M12 4L7 9M12 4L17 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M4 16V18C4 19.1 4.9 20 6 20H18C19.1 20 20 19.1 20 18V16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
const IconBooks = () => <svg className="pbf-icon-lg" {...S}><path d="M4 6C4 5 5 4 8 4C11 4 12 5 12 6V19C12 18 11 17 8 17C5 17 4 18 4 19V6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M20 6C20 5 19 4 16 4C13 4 12 5 12 6V19C12 18 13 17 16 17C19 17 20 18 20 19V6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
const IconRules = () => <svg {...S}><path d="M5 5H19V19H5V5Z" stroke="currentColor" strokeWidth="1.6" /><path d="M8 9H16M8 13H16M8 17H12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
const IconEye = () => <svg {...S} aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /><circle cx="12" cy="12" r="2.6" stroke="currentColor" strokeWidth="1.7" /></svg>
const IconLock = () => <svg className="pbf-rule-lock" {...S}><rect x="5" y="10" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.6" /><path d="M8 10V7C8 4.8 9.8 3 12 3C14.2 3 16 4.8 16 7V10" stroke="currentColor" strokeWidth="1.6" /></svg>
const IconWarnTriangle = () => <svg {...S}><path d="M10.6 4.4C11.2 3.4 12.8 3.4 13.4 4.4L20.6 17C21.2 18 20.4 19.3 19.2 19.3H4.8C3.6 19.3 2.8 18 3.4 17L10.6 4.4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M12 9V13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><circle cx="12" cy="16.2" r="1" fill="currentColor" /></svg>
const IconDots = () => <svg {...S} width="16" height="16"><circle cx="9" cy="6" r="1.4" fill="currentColor" /><circle cx="15" cy="6" r="1.4" fill="currentColor" /><circle cx="9" cy="12" r="1.4" fill="currentColor" /><circle cx="15" cy="12" r="1.4" fill="currentColor" /><circle cx="9" cy="18" r="1.4" fill="currentColor" /><circle cx="15" cy="18" r="1.4" fill="currentColor" /></svg>
const IconScale = () => <svg className="pbf-meta-icon-svg" {...S}>
  <path d="M12 4V20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  <path d="M6 7H18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  <path d="M9 20H15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  <path d="M6 7L3.5 12.5C3.5 13.9 4.6 15 6 15C7.4 15 8.5 13.9 8.5 12.5L6 7Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
  <path d="M18 7L15.5 12.5C15.5 13.9 16.6 15 18 15C19.4 15 20.5 13.9 20.5 12.5L18 7Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
</svg>
const IconPin = () => <svg className="pbf-meta-icon-svg" {...S}>
  <path d="M12 21C12 21 19 14.5 19 10A7 7 0 0 0 5 10C5 14.5 12 21 12 21Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
  <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.6" />
</svg>

const REVIEW_ICONS = {
  check: <svg {...S}><path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  warn: <svg {...S}><path d="M12 9V13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /><circle cx="12" cy="16.3" r="1" fill="currentColor" /><path d="M10.6 4.4C11.2 3.4 12.8 3.4 13.4 4.4L20.6 17C21.2 18 20.4 19.3 19.2 19.3H4.8C3.6 19.3 2.8 18 3.4 17L10.6 4.4Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" /></svg>,
  info: <svg {...S}><circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.7" /><path d="M12 11V16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><circle cx="12" cy="8.2" r="1" fill="currentColor" /></svg>,
}

const TEMPLATE_ICONS: Record<string, ReactNode> = {
  doc: <svg {...S}><path d="M7 3H14L19 8V21H7V3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M14 3V8H19" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M9.5 12.5H15.5M9.5 15.5H15.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>,
  clock: <svg {...S}><circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.6" /><path d="M12 7.5V12L15 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  review: <svg {...S}><path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /><circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.4" /></svg>,
  checklist: <svg {...S}><path d="M4.5 7L6 8.5L9 5.5M4.5 17L6 18.5L9 15.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /><path d="M12.5 7.5H20M12.5 17H20" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>,
  warn: <svg {...S}><path d="M10.6 4.4C11.2 3.4 12.8 3.4 13.4 4.4L20.6 17C21.2 18 20.4 19.3 19.2 19.3H4.8C3.6 19.3 2.8 18 3.4 17L10.6 4.4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M12 9V13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /><circle cx="12" cy="16.2" r="1" fill="currentColor" /></svg>,
  bulb: <svg {...S}><path d="M9 18H15M10 21H14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /><path d="M12 3C8.7 3 6 5.7 6 9C6 11.2 7.2 12.6 8.2 13.7C8.8 14.4 9 15 9 15.5V16H15V15.5C15 15 15.2 14.4 15.8 13.7C16.8 12.6 18 11.2 18 9C18 5.7 15.3 3 12 3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>,
}

/* ---------------------------------------------------------------------- */
/* Local state shapes                                                      */
/* ---------------------------------------------------------------------- */

type View = "home" | "editor" | "composer"
type ComposerStage = "input" | "thinking" | "review" | "nomatch" | "profile"
type ImportedItem = { id: string; text: string; source: string }
type SopItem = { id: string; text: string; added: boolean; _rec?: { pbId: string; section: string | null } | null }

type ComposerRule = {
  id: string
  sentence: string
  /* §8.5 — Level 1/2/3 state carried per extracted rule */
  execType: ExecutionType
  suggestedExec: ExecutionType
  params: RuleParams
  positions: RulePositions
  questions: RuleQuestion[]
  answeredQuestionIds: string[]
  detailsOpen: boolean
  /** Level 1 reopened — the lawyer clicked the exec tag because it's wrong. */
  execEditing: boolean
  requirementLevel: string
  severity: string
  reason: string
  suggestedAction: string
  controlType: string
  matterType: string
  hearingStage: string
  courtForum: string
  codeLegislation: string
  destPbId: string | null
  destSection: string | null
  matchedTags: string[]
  removed: boolean
  expanded: boolean
  replaceCandidateId: string | null
  replaceMode: "replace" | "add"
  pickerOpen: boolean
  pickerQuery: string
}

type Composer = {
  raw: string
  rules: ComposerRule[]
  multiDest: boolean
  overallPickerOpen: boolean
  stage: ComposerStage
  suggested: { name: string; applyTo: string; applyWhen: string; section: string | null } | null
  /* §3A — inferred once, confirmed compactly, never a setup form. */
  profileDraft: { name: string; profile: PlaybookProfile } | null
}

type Store = {
  playbooks: PlaybookRecord[]
  searchQuery: string
  currentPlaybookId: string | null
  importedQueue: ImportedItem[]
  sopReviewItems: SopItem[]
  panelCollapsed: boolean
  highlightBlockIds: string[] | null
  view: View
  composer: Composer
  reviewQueue: { items: { pbId: string; blockId: string }[]; index: number }
  createModalFromComposerRaw: string | null
}

/* ----------------------------------------------------------------------
   Progressive disclosure (§8.5)
   Level 1 — execution type pills
   Level 2 — essential inline parameters + position row
   Level 3 — one question at a time, inside the rule block
   ---------------------------------------------------------------------- */

/** Level 1. A suggested chip on the rule itself — never a blocking screen. */
function ExecutionPills({
  value,
  suggested,
  onChange,
}: {
  value: ExecutionType
  suggested: ExecutionType
  onChange: (t: ExecutionType) => void
}) {
  return (
    <div className="pbf-exec-block">
      <div className="pbf-exec-head">
        <span className="pbf-exec-label">Used for</span>
        <span className="pbf-exec-current">{value}</span>
        {value === suggested && <span className="pbf-exec-suggested-tag">Suggested</span>}
      </div>
      <div className="pbf-exec-pills" role="radiogroup" aria-label="Used for">
        {EXECUTION_TYPES.map((t) => (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={t === value}
            className={`pbf-exec-pill ex-${EXECUTION_SLUG[t]} ${t === value ? "is-on" : ""}`}
            onClick={() => onChange(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <p className="pbf-exec-blurb">{EXECUTION_BLURB[value]}</p>
    </div>
  )
}

/** Level 2. Same interaction as InlineToken, but driven by an arbitrary
    option list so each execution type can bring its own vocabulary. */
function ValueToken({
  options,
  value,
  placeholder,
  free,
  onCommit,
}: {
  options: string[]
  value: string | null
  placeholder: string
  free?: boolean
  onCommit: (val: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [query, setQuery] = useState("")
  const [touched, setTouched] = useState(false)
  const doneRef = useRef(false)
  const empty = !value
  const text = value || placeholder
  const filtered = touched ? options.filter((o) => o.toLowerCase().includes(query.toLowerCase())) : options

  const start = () => {
    doneRef.current = false
    setTouched(false)
    setQuery(empty ? "" : text)
    setEditing(true)
  }
  const finish = (val: string | null) => {
    if (doneRef.current) return
    doneRef.current = true
    if (val) onCommit(val)
    setEditing(false)
  }

  if (!editing) {
    return (
      <span className={`pbf-itok ${empty ? "pbf-itok-empty" : ""}`} tabIndex={0} role="button"
        onClick={start}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); start() } }}>
        {text}
      </span>
    )
  }

  return (
    <span className="pbf-itok-edit-wrap">
      <input className="pbf-itok-input" autoFocus value={query}
        style={{ width: `${Math.max(6, query.length)}ch` }}
        onChange={(e) => { setTouched(true); setQuery(e.target.value) }}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === "Enter") { e.preventDefault(); finish((free ? query.trim() : "") || filtered[0] || query.trim() || null) }
          else if (e.key === "Escape") { e.preventDefault(); finish(null) }
        }}
        onBlur={() => setTimeout(() => finish(free ? query.trim() || null : null), 120)} />
      <span className="pbf-itok-suggest">
        {filtered.length ? filtered.map((o) => (
          <span key={o} className="pbf-itok-opt" onMouseDown={(e) => { e.preventDefault(); finish(o) }}>{o}</span>
        )) : <span className="pbf-itok-opt pbf-itok-opt-empty">{free ? "Press Enter to use your own wording" : "No matches"}</span>}
      </span>
    </span>
  )
}

/** Level 2. A short, plain "Applies to" phrase — at most two values, pulled
    from the rule's own context or, failing that, the Playbook's own profile
    (e.g. a Fact Verification rule inside the NDA Playbook reads "NDA · India"
    even though it has no document-type field of its own). Everything else
    the execution type carries lives under Advanced options, generated silently. */
function appliesToText(params: RuleParams, profile: PlaybookProfile | null): string | null {
  const GENERIC = new Set(["Any document", "Any matter", "Any court", "General / Not restricted", "General contract review"])
  const clean = (v: string | null | undefined) => (v && !GENERIC.has(v) ? v : null)
  const primary = clean(params.matterType as string) || clean(params.documentType as string) || clean(profile?.documentType || null)
  const secondary = clean(params.jurisdiction as string) || clean(profile?.jurisdiction || null)
  const parts = [primary, secondary].filter((v): v is string => !!v)
  return parts.length ? parts.join(" · ") : null
}

/** The rule statement is the one thing that must dominate a rule card —
    everything else (execution type, applicability) sits in one lighter,
    secondary row underneath it, never on the same line as the sentence. */
function RuleMetaRow({
  execType,
  tagExpanded,
  showSuggested,
  onTagClick,
  params,
  profile,
}: {
  execType: ExecutionType
  tagExpanded: boolean
  showSuggested: boolean
  onTagClick: () => void
  params: RuleParams
  profile: PlaybookProfile | null
}) {
  const applies = appliesToText(params, profile)
  return (
    <div className="pbf-rule-meta-row">
      <span className="pbf-meta-group">
        <span className="pbf-meta-icon-badge"><IconScale /></span>
        <span className="pbf-meta-label">Used for</span>
        <button type="button" className={`pbf-meta-pill ex-${EXECUTION_SLUG[execType]}`}
          aria-expanded={tagExpanded} title="Click to change if this is wrong" onClick={onTagClick}>
          {execType}
        </button>
        {showSuggested && <span className="pbf-meta-suggested">Suggested</span>}
      </span>
      {applies && (
        <>
          <span className="pbf-meta-divider" aria-hidden="true" />
          <span className="pbf-meta-group">
            <span className="pbf-meta-icon-badge"><IconPin /></span>
            <span className="pbf-meta-label">Applies to:</span>
            <span className="pbf-meta-value">{applies}</span>
          </span>
        </>
      )}
    </div>
  )
}

/** Level 3. Exactly one open question is shown, inside the rule block. */
function RuleQuestionBlock({
  question,
  onAnswer,
  onSkip,
}: {
  question: RuleQuestion
  onAnswer: (option: string) => void
  onSkip: () => void
}) {
  return (
    <div className={`pbf-rule-question ${question.kind === "profile-expand" ? "is-profile" : ""}`}>
      <p className="pbf-rq-text">{question.question}</p>
      <div className="pbf-rq-options">
        {question.options.map((o) => (
          <button key={o} type="button" className="pbf-rq-opt" onClick={() => onAnswer(o)}>{o}</button>
        ))}
        <button type="button" className="pbf-rq-skip" onClick={onSkip}>Skip for now</button>
      </div>
    </div>
  )
}

/** §8.5 "What remains inside Details" — the complete stored structure.
    Only fields the selected execution type actually uses are rendered.
    Positions (preferred/fallback/deviation/redline) are backend-only data
    in this demo and are not surfaced anywhere in the frontend. */
function RuleDetailsGrid({
  execType,
  controlType,
  params,
  requirementLevel,
  severity,
  reason,
  suggestedAction,
  replacementWording,
  onParam,
  onRequirementLevel,
  onSeverity,
}: {
  execType: ExecutionType
  controlType: string
  params: RuleParams
  requirementLevel: string
  severity: string
  reason: string
  suggestedAction: string
  replacementWording: string
  onParam: (key: string, val: string) => void
  onRequirementLevel: (val: string) => void
  onSeverity: (val: string) => void
}) {
  const schema = EXECUTION_SCHEMA[execType]

  return (
    <div className="pbf-details-grid">
      <div className="pbf-dg-row"><span className="pbf-dg-key">Used for</span><span className="pbf-dg-val">{execType}</span></div>
      <div className="pbf-dg-row"><span className="pbf-dg-key">Check type</span><span className="pbf-dg-val">{controlType}</span></div>
      <div className="pbf-dg-row">
        <span className="pbf-dg-key">Requirement level</span>
        <span className="pbf-dg-val">
          <ValueToken options={REQUIREMENT_LEVELS} placeholder="select requirement level" value={requirementLevel} onCommit={onRequirementLevel} />
        </span>
      </div>
      {schema.params.map((p) => (
        <div className="pbf-dg-row" key={p.key}>
          <span className="pbf-dg-key">{p.label}</span>
          <span className="pbf-dg-val">
            <ValueToken options={p.options} free={p.free} placeholder={p.placeholder}
              value={(params[p.key] as string) || null} onCommit={(v) => onParam(p.key, v)} />
          </span>
        </div>
      ))}
      <div className="pbf-dg-row">
        <span className="pbf-dg-key">Severity</span>
        <span className="pbf-dg-val">
          <ValueToken options={SEVERITIES} placeholder="select severity" value={severity} onCommit={onSeverity} />
        </span>
      </div>
      <div className="pbf-dg-row"><span className="pbf-dg-key">Reason</span><span className="pbf-dg-val pbf-dg-prose">{reason}</span></div>
      <div className="pbf-dg-row"><span className="pbf-dg-key">Suggested action</span><span className="pbf-dg-val pbf-dg-prose">{suggestedAction}</span></div>
      {!!replacementWording && (
        <div className="pbf-dg-row"><span className="pbf-dg-key">Replacement wording</span><span className="pbf-dg-val pbf-dg-prose">{replacementWording}</span></div>
      )}
    </div>
  )
}

/* Text field that behaves like the original uncontrolled inputs:
   edits live locally, commits on blur (and optionally on Enter). */
function LiveInput({
  value,
  onCommit,
  onEnter,
  className,
  placeholder,
  readOnly,
  ariaLabel,
  autoFocus,
  selectOnFocus,
  externalValue,
  multiline,
}: {
  value: string
  onCommit?: (v: string) => void
  onEnter?: (v: string) => void
  className?: string
  placeholder?: string
  readOnly?: boolean
  ariaLabel?: string
  autoFocus?: boolean
  selectOnFocus?: boolean
  externalValue?: string | null
  multiline?: boolean
}) {
  const [local, setLocal] = useState(value)
  useEffect(() => { setLocal(value) }, [value])
  useEffect(() => { if (externalValue != null) setLocal(externalValue) }, [externalValue])
  if (multiline) return (
    <textarea
      className={className}
      value={local}
      placeholder={placeholder}
      readOnly={readOnly}
      aria-label={ariaLabel}
      autoFocus={autoFocus}
      autoComplete="off"
      rows={1}
      onFocus={(e) => { if (selectOnFocus) e.target.select() }}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={() => onCommit?.(local)}
      onKeyDown={(e) => { if (e.key === "Enter" && onEnter) { e.preventDefault(); onEnter(local) } }}
    />
  )
  return (
    <input
      type="text"
      className={className}
      value={local}
      placeholder={placeholder}
      readOnly={readOnly}
      aria-label={ariaLabel}
      autoFocus={autoFocus}
      autoComplete="off"
      onFocus={(e) => { if (selectOnFocus) e.target.select() }}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={() => onCommit?.(local)}
      onKeyDown={(e) => { if (e.key === "Enter" && onEnter) { e.preventDefault(); onEnter(local) } }}
    />
  )
}

/* ----------------------------------------------------------------------
   Stateful leaf components live at module scope so their identity is
   stable across renders — defining them inside the parent would make React
   remount the subtree on every render and throw away focus/local state.
   ---------------------------------------------------------------------- */

function ComposerInputStage({
  initialRaw,
  onSubmit,
  onAttach,
}: {
  initialRaw: string
  onSubmit: (raw: string) => void
  onAttach: () => void
}) {
  const [value, setValue] = useState(initialRaw)
  const [listening, setListening] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => { const t = window.setTimeout(() => inputRef.current?.focus(), 60); return () => window.clearTimeout(t) }, [])

  const mic = () => {
    const samples = [
      "Always verify that original documents are available before an evidence hearing.",
      "Ensure written submissions are filed at least two days before arguments.",
      "Check that the legal demand notice is sent within 30 days of the cheque return memo.",
    ]
    setListening(true)
    window.setTimeout(() => {
      setListening(false)
      setValue(samples[Math.floor(Math.random() * samples.length)])
      inputRef.current?.focus()
    }, 1100)
  }

  return (
    <div className="pbf-cpg-stage">
      <p className="pbf-composer-eyebrow">Tell LawVriksh what it should remember…</p>
      <div className="pbf-composer-input-row">
        <input ref={inputRef} type="text" value={value} autoComplete="off"
          placeholder={listening ? "Listening…" : "e.g. Always verify that original documents are available before an evidence hearing."}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onSubmit(value) } }} />
        <button className="pbf-composer-icon-btn" type="button" aria-label="Import an SOP or checklist instead" onClick={onAttach}><IconAttach /></button>
        <button className={`pbf-composer-icon-btn ${listening ? "listening" : ""}`} type="button" aria-label="Speak your instruction" onClick={mic}><IconMic /></button>
      </div>
      <p className="pbf-composer-hint">Press <kbd>Enter</kbd> to continue.</p>
    </div>
  )
}

function EmptyBlockRow({
  block,
  index,
  onSubmit,
}: {
  block: InstructionBlock
  index: number
  onSubmit: (blockId: string, raw: string) => void
}) {
  const [value, setValue] = useState(block.raw)
  const [listening, setListening] = useState(false)
  const ref = useRef<HTMLInputElement>(null)

  const mic = () => {
    const sampleLines = [
      "Always check that the previous court order has been reviewed before an argument hearing.",
      "Require the vakalatnama to be filed before the first hearing in any new matter.",
      "Flag if the limitation period is close to expiry before filing.",
    ]
    setListening(true)
    window.setTimeout(() => {
      setListening(false)
      setValue(sampleLines[Math.floor(Math.random() * sampleLines.length)])
      ref.current?.focus()
    }, 1100)
  }

  return (
    <div className="pbf-instruction-input-row">
      <input ref={ref} type="text" data-role="raw-input" value={value} autoComplete="off"
        placeholder={listening ? "Listening…" : index === 0
          ? "Tell LawVriksh what it should remember… e.g. Whenever a civil matter reaches the evidence stage, verify that the original documents are available."
          : "Add another instruction…"}
        onChange={(e) => setValue(e.target.value)}
        onBlur={() => { block.raw = value }}
        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onSubmit(block.id, value) } }} />
      <button className={`pbf-mic-btn ${listening ? "listening" : ""}`} type="button" title="Speak your instruction" onClick={mic}><IconMic /></button>
    </div>
  )
}

/** §3B — controlled-editable profile. Structural fields are staged, checked
    against the existing rules, and only reach the active version on publish. */
function ProfileEditBody({
  pb,
  initial,
  onClose,
  onApply,
  onCreateNew,
}: {
  pb: PlaybookRecord
  initial: PlaybookProfile
  onClose: () => void
  onApply: (next: PlaybookProfile) => void
  onCreateNew: (next: PlaybookProfile) => void
}) {
  const [draft, setDraft] = useState<PlaybookProfile>(initial)
  const sources = ruleSources(pb)
  const stranded = countRulesOutside(sources, draft)
  const changed = STRUCTURAL_PROFILE_FIELDS.filter((f) => draft[f] !== pb.profile[f])
  const identityChange = changed.includes("documentType") || changed.includes("legalDomain")

  return (
    <div className="pbf-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="pbf-modal pbf-profile-modal">
        <div className="pbf-modal-head-row">
          <h2>Edit Playbook profile</h2>
          <button className="pbf-icon-close" type="button" onClick={onClose}><IconClose /></button>
        </div>
        <p className="pbf-review-intro">
          Name and purpose can be changed freely. Legal domain, document type, jurisdiction and scope define this Playbook's identity, so they are changed here.
        </p>

        <div className="pbf-profile-fields">
          {(["legalDomain", "documentType", "jurisdiction", "scope"] as ProfileField[]).map((f) => (
            <label className="pbf-pf-row" key={f}>
              <span className="pbf-pf-label">{PROFILE_FIELD_LABEL[f]}</span>
              <select className="pbf-pf-select" value={(draft[f] as string) || ""}
                onChange={(e) => setDraft({ ...draft, [f]: e.target.value })}>
                <option value="" disabled>Not set</option>
                {PROFILE_FIELD_OPTIONS[f].map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </label>
          ))}
        </div>

        {!!changed.length && (
          <div className={`pbf-impact-warning ${stranded ? "is-severe" : ""}`}>
            <IconWarnTriangle />
            <div>
              {stranded > 0
                ? <p>Changing the {PROFILE_FIELD_LABEL[changed[0]].toLowerCase()} from <strong>{String(pb.profile[changed[0]] || "not set")}</strong> to <strong>{String(draft[changed[0]])}</strong> may place <strong>{stranded} rule{stranded === 1 ? "" : "s"}</strong> outside this Playbook's profile.</p>
                : <p>No existing rule falls outside the new profile.</p>}
              <p className="pbf-iw-note">The active published profile does not change. Profile changes belong to the draft and become active only after publishing.</p>
              {identityChange && stranded > 0 && (
                <p className="pbf-iw-note">This looks like a major identity change — creating a new Playbook is usually safer than repurposing this one.</p>
              )}
            </div>
          </div>
        )}

        <div className="pbf-modal-actions pbf-profile-actions">
          <button className="pbf-hbtn" type="button" onClick={onClose}>Cancel</button>
          <button className="pbf-hbtn" type="button" onClick={() => onCreateNew(draft)}>Create a new Playbook instead</button>
          <button className="pbf-hbtn pbf-hbtn-primary" type="button" onClick={() => onApply(draft)}>
            {stranded > 0 ? `Update profile & review ${stranded} rule${stranded === 1 ? "" : "s"}` : "Update profile"}
          </button>
        </div>
      </div>
    </div>
  )
}

function CreateModal({ onCancel, onCreate }: { onCancel: () => void; onCreate: (name: string, desc: string) => void }) {
  const [name, setName] = useState("")
  const [desc, setDesc] = useState("")
  return (
    <div className="pbf-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel() }}>
      <div className="pbf-modal pbf-create-modal">
        <h2>New Playbook</h2>
        <label className="pbf-field-label" htmlFor="newPlaybookName">Playbook name</label>
        <input id="newPlaybookName" type="text" autoFocus autoComplete="off" placeholder="e.g. Civil Evidence Stage Practices"
          value={name} onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && name.trim()) onCreate(name, desc) }} />
        <label className="pbf-field-label" htmlFor="newPlaybookDesc">Description <span>(optional)</span></label>
        <textarea id="newPlaybookDesc" rows={2} placeholder="Instructions that should apply while preparing civil matters for evidence hearings."
          value={desc} onChange={(e) => setDesc(e.target.value)} />
        <div className="pbf-modal-actions">
          <button className="pbf-hbtn" type="button" onClick={onCancel}>Cancel</button>
          <button className="pbf-hbtn pbf-hbtn-primary" type="button" disabled={!name.trim()} onClick={() => onCreate(name, desc)}>Create &amp; open editor</button>
        </div>
      </div>
    </div>
  )
}

function ImportModal({
  onClose,
  onExtracted,
  onToast,
}: {
  onClose: () => void
  onExtracted: (texts: string[]) => void
  onToast: (msg: string) => void
}) {
  const [pane, setPane] = useState<"options" | "upload" | "chamber">("options")
  const [uploading, setUploading] = useState(false)
  const [imported, setImported] = useState<Record<number, boolean>>({})

  const simulateUpload = () => {
    setUploading(true)
    window.setTimeout(() => {
      onClose()
      onExtracted(EXTRACTED_FROM_UPLOAD.slice())
    }, 1300)
  }

  return (
    <div className="pbf-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <div className="pbf-modal pbf-import-modal">
        <div className="pbf-modal-head-row">
          <h2>Import Rules</h2>
          <button className="pbf-icon-close" type="button" onClick={onClose}><IconClose /></button>
        </div>

        {pane === "options" && (
          <div className="pbf-import-options">
            <button className="pbf-import-option" type="button" onClick={() => setPane("upload")}>
              <IconUpload />
              <span className="pbf-io-title">Upload a document</span>
              <span className="pbf-io-sub">Checklist, SOP, court guideline or personal notes</span>
            </button>
            <button className="pbf-import-option" type="button" onClick={() => setPane("chamber")}>
              <IconBooks />
              <span className="pbf-io-title">Import from Chamber Library</span>
              <span className="pbf-io-sub">Browse Playbooks shared across your chamber</span>
            </button>
          </div>
        )}

        {pane === "upload" && (
          <div className="pbf-import-pane">
            {!uploading && (
              <button className="pbf-dropzone" type="button" onClick={simulateUpload}>
                <IconUpload />
                <span>Click to choose a file, or drop it here</span>
                <span className="pbf-io-sub">PDF, DOCX or TXT — dummy demo, nothing is actually uploaded</span>
              </button>
            )}
            {uploading && (
              <div className="pbf-upload-progress">
                <div className="pbf-spinner" />
                <span>Reading Evidence_Stage_Checklist.pdf…</span>
              </div>
            )}
          </div>
        )}

        {pane === "chamber" && (
          <div className="pbf-import-pane">
            <div className="pbf-chamber-list">
              {CHAMBER_PLAYBOOKS.map((c, i) => (
                <div className="pbf-chamber-item" key={c.name}>
                  <div className="pbf-ci-info">
                    <div className="pbf-ci-name">{c.name}</div>
                    <div className="pbf-ci-meta">{c.count} rules</div>
                  </div>
                  <button className={`pbf-ci-import-btn ${imported[i] ? "done" : ""}`} disabled={!!imported[i]}
                    onClick={() => {
                      const n = Math.min(6, c.count)
                      const texts: string[] = []
                      for (let k = 0; k < n; k++) texts.push(`${c.name} — instruction ${k + 1}: ${TEMPLATES[k % TEMPLATES.length].text}`)
                      setImported((cur) => ({ ...cur, [i]: true }))
                      onToast(`${n} instructions imported from ${c.name} — review before adding`)
                      window.setTimeout(() => { onClose(); onExtracted(texts) }, 500)
                    }}>{imported[i] ? "Imported" : "Import"}</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {pane !== "options" && <button className="pbf-back-link" type="button" onClick={() => { setPane("options"); setUploading(false) }}>← Back to import options</button>}
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------------- */
/* Root feature component                                                  */
/* ---------------------------------------------------------------------- */

export function PlaybooksPage({ selectedPlaybookId, createRequestToken = 0 }: { selectedPlaybookId?: string | null; createRequestToken?: number }) {
  const [, forceRender] = useReducer((x: number) => x + 1, 0)
  const render = useCallback(() => forceRender(), [])

  const storeRef = useRef<Store | null>(null)
  if (storeRef.current === null) {
    storeRef.current = {
      playbooks: getPlaybookStore(),
      searchQuery: "",
      currentPlaybookId: null,
      importedQueue: [],
      sopReviewItems: [],
      panelCollapsed: false,
      highlightBlockIds: null,
      view: "home",
      composer: { raw: "", rules: [], multiDest: false, overallPickerOpen: false, stage: "input", suggested: null, profileDraft: null },
      reviewQueue: { items: [], index: 0 },
      createModalFromComposerRaw: null,
    }
  }
  const st = storeRef.current

  /* modal visibility */
  const [createOpen, setCreateOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [reviewOpen, setReviewOpen] = useState(false)
  const [previewFor, setPreviewFor] = useState<{ pb: PlaybookRecord; title: string } | null>(null)
  const [sopOpen, setSopOpen] = useState(false)
  /* §9A — "Compatible Playbooks" list for an off-profile rule */
  const [compatibleFor, setCompatibleFor] = useState<string | null>(null)
  /* §3B — structural profile edit, with its own impact check */
  const [profileEditOpen, setProfileEditOpen] = useState(false)
  /* §3A — the one profile checkpoint, run before Review Playbook / Publish */
  const [checkpointOpen, setCheckpointOpen] = useState(false)

  /* transient UI */
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [live, setLive] = useState("")
  const toastTimer = useRef<number | undefined>(undefined)
  const saveTimer = useRef<number | undefined>(undefined)
  const homeSearchRef = useRef<HTMLInputElement>(null)
  const editorNameRef = useRef<HTMLInputElement>(null)
  const canvasRef = useRef<HTMLDivElement>(null)

  const toast = useCallback((msg: string) => {
    setToastMsg(msg)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2400)
  }, [])

  const flashSaving = useCallback(() => {
    setSaving(true)
    window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => setSaving(false), 650)
  }, [])

  const announce = useCallback((msg: string) => setLive(msg), [])

  const currentPlaybook = () => st.playbooks.find((p) => p.id === st.currentPlaybookId)

  /* ---------------- navigation ---------------- */

  const openEditor = (id: string) => {
    st.currentPlaybookId = id
    st.importedQueue = []
    st.view = "editor"
    const pb = st.playbooks.find((p) => p.id === id)
    if (pb) ensureTrailingEmptyBlock(pb)
    render()
  }

  useEffect(() => {
    if (selectedPlaybookId && selectedPlaybookId !== st.currentPlaybookId) openEditor(selectedPlaybookId)
  }, [selectedPlaybookId])

  const previousCreateRequest = useRef(createRequestToken)
  useEffect(() => {
    if (createRequestToken !== previousCreateRequest.current) {
      previousCreateRequest.current = createRequestToken
      st.createModalFromComposerRaw = null
      setCreateOpen(true)
    }
  }, [createRequestToken])

  const goHome = () => {
    st.reviewQueue = { items: [], index: 0 }
    st.view = "home"
    render()
  }

  /* ---------------- editor: block transitions ---------------- */

  const submitRaw = (blockId: string, raw: string) => {
    const pb = currentPlaybook()
    if (!pb || !raw.trim()) return
    const block = pb.blocks.find((b) => b.id === blockId)
    if (!block || !isInstruction(block)) return
    block.raw = raw.trim()
    block.state = "thinking"
    render()
    flashSaving()
    window.setTimeout(() => {
      autoStructure(block, pb)
      acceptRule(block.id)
    }, 700)
  }

  const acceptRule = (blockId: string) => {
    const pb = currentPlaybook()
    if (!pb) return
    const block = pb.blocks.find((b) => b.id === blockId)
    if (!block || !isInstruction(block)) return
    block.state = "confirmed"
    block.lifecycle = "proposed"
    block.origin = "typed"
    block.lastModifiedDaysAgo = 0
    block.execConfirmed = true
    ensureTrailingEmptyBlock(pb)
    logChange(pb, `Rule added — “${block.raw.slice(0, 60)}”`)
    /* §3A — the profile is inferred once real content exists, never before. */
    maybeInferProfile(pb)
    render()
    flashSaving()
    toast("Instruction added to Playbook")
  }

  /* §3A step 5 — infer a provisional profile from the first batch of rules.
     Only fills what is still blank; the lawyer's own values always win. */
  const maybeInferProfile = (pb: PlaybookRecord) => {
    if (pb.profile.confirmed) return
    const sources = ruleSources(pb)
    if (!sources.length) return
    const inferred = inferProfile(pb.description || pb.name, sources)
    ;(["purpose", "legalDomain", "documentType", "jurisdiction"] as ProfileField[]).forEach((f) => {
      if (!pb.profile[f] && inferred[f]) (pb.profile as unknown as Record<string, string>)[f] = inferred[f] as string
    })
    pb.profile.provisional = true
  }

  const deleteBlock = (blockId: string) => {
    const pb = currentPlaybook()
    if (!pb) return
    const idx = pb.blocks.findIndex((b) => b.id === blockId)
    if (idx === -1) return
    pb.blocks.splice(idx, 1)
    ensureTrailingEmptyBlock(pb)
    render()
    flashSaving()
  }

  /* Hovering a rule card reveals a centered "+" on its top edge — this is
     how a new rule gets inserted at a specific spot, rather than only ever
     at the bottom of the Playbook. */
  const insertEmptyBefore = (blockId: string) => {
    const pb = currentPlaybook()
    if (!pb) return
    const idx = pb.blocks.findIndex((b) => b.id === blockId)
    if (idx === -1) return
    const nb = makeEmptyBlock()
    pb.blocks.splice(idx, 0, nb)
    render()
    window.setTimeout(() => {
      const el = canvasRef.current?.querySelector<HTMLInputElement>(`[data-block="${nb.id}"] input[data-role="raw-input"]`)
      el?.scrollIntoView({ behavior: "smooth", block: "center" })
      el?.focus()
    }, 40)
  }

  const deleteHeading = (blockId: string) => {
    const pb = currentPlaybook()
    if (!pb) return
    pb.blocks = pb.blocks.filter((b) => b.id !== blockId)
    render()
    flashSaving()
  }

  /* ---------------- review queue ---------------- */

  const goToReviewQueueItem = (idx: number) => {
    const item = st.reviewQueue.items[idx]
    if (!item) return
    st.reviewQueue.index = idx
    const pb = st.playbooks.find((p) => p.id === item.pbId)
    const sameEditorOpen = st.currentPlaybookId === item.pbId && st.view === "editor"
    st.highlightBlockIds = [item.blockId]
    if (sameEditorOpen) {
      render()
    } else {
      announce(pb ? `Reviewing a rule in ${pb.name}.` : "Reviewing a rule.")
      openEditor(item.pbId)
    }
  }

  const startReviewQueue = (items: { pbId: string; blockId: string }[]) => {
    st.reviewQueue = { items, index: 0 }
    goToReviewQueueItem(0)
  }

  const dismissReviewQueue = () => {
    st.reviewQueue = { items: [], index: 0 }
    render()
  }

  /* after a template insert, focus its first [placeholder] post-commit */
  const pendingTemplateFocus = useRef<string | null>(null)
  useEffect(() => {
    const id = pendingTemplateFocus.current
    if (!id) return
    pendingTemplateFocus.current = null
    const el = canvasRef.current?.querySelector<HTMLInputElement>(`[data-block="${id}"] .pbf-rule-instruction-input`)
    if (!el) return
    el.scrollIntoView({ behavior: "smooth", block: "center" })
    el.focus()
    const m = /\[[^\]]*\]/.exec(el.value)
    if (m) el.setSelectionRange(m.index, m.index + m[0].length)
  })

  /* highlight: scroll into view + focus, then clear on outside pointerdown */
  useEffect(() => {
    if (!st.highlightBlockIds?.length || st.view !== "editor") return
    const first = canvasRef.current?.querySelector<HTMLElement>(`[data-block="${st.highlightBlockIds[0]}"]`)
    if (first) {
      first.scrollIntoView({ behavior: "smooth", block: "center" })
      const t = window.setTimeout(() => first.focus({ preventScroll: true }), 350)
      return () => window.clearTimeout(t)
    }
  })

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (!st.highlightBlockIds?.length) return
      if (st.view !== "editor") return
      const target = e.target as HTMLElement
      if (target.closest(".pbf-block-highlight, .pbf-review-queue-widget")) return
      st.highlightBlockIds = null
      render()
    }
    document.addEventListener("pointerdown", onPointerDown)
    return () => document.removeEventListener("pointerdown", onPointerDown)
  }, [st, render])

  /* "/" focuses home search; Escape leaves the composer */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && st.view === "home" && (document.activeElement as HTMLElement)?.tagName !== "INPUT") {
        e.preventDefault()
        homeSearchRef.current?.focus()
      }
      if (e.key === "Escape" && st.view === "composer") goHome()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  })

  /* ---------------- import ---------------- */

  const handleExtractedBatch = (texts: string[]) => {
    if (st.currentPlaybookId && st.view === "editor") {
      texts.forEach((text) => st.importedQueue.push({ id: uid("imp"), text, source: "upload" }))
      if (st.panelCollapsed) st.panelCollapsed = false
      render()
      toast(`${texts.length} instructions extracted — review before adding`)
    } else {
      st.sopReviewItems = texts.map((text) => ({ id: uid("imp"), text, added: false }))
      setSopOpen(true)
      render()
    }
  }

  const closeSopReview = () => {
    setSopOpen(false)
    st.view = "home"
    render()
  }

  /* ---------------- composer ---------------- */

  const openComposer = (prefill?: string) => {
    st.composer = { raw: prefill || "", rules: [], multiDest: false, overallPickerOpen: false, stage: "input", suggested: null, profileDraft: null }
    st.view = "composer"
    render()
  }

  const buildRuleRow = (sentence: string): ComposerRule => {
    const rawLower = sentence.toLowerCase()
    const rec = recommend(st.playbooks, sentence)
    const top = rec.candidates[0] || null
    const destPbId = top ? top.pb.id : null
    let replaceCandidateId: string | null = null
    if (top) {
      const cand = findReplaceCandidate(top.pb, sentence)
      if (cand) replaceCandidateId = cand.id
    }
    const exec = deriveExecution(sentence)
    return {
      id: uid("rule"),
      sentence,
      execType: exec.execType,
      suggestedExec: exec.execType,
      params: exec.params,
      positions: exec.positions,
      questions: buildQuestions(sentence, exec.execType, exec.params, top ? top.pb.profile : null),
      answeredQuestionIds: [],
      detailsOpen: false,
      execEditing: false,
      requirementLevel: exec.severity === "Critical" || exec.severity === "High" ? "Mandatory" : exec.severity === "Medium" ? "Lawyer review required" : "Advisory",
      severity: exec.severity,
      reason: exec.reason,
      suggestedAction: exec.suggestedAction,
      controlType: exec.controlType,
      matterType: guessApplyTo(rawLower),
      hearingStage: guessApplyWhen(rawLower),
      courtForum: guessCourt(rawLower),
      codeLegislation: guessLegislation(rawLower),
      destPbId,
      destSection: guessSection(rawLower),
      matchedTags: top ? top.matchedTags : [],
      removed: false,
      expanded: false,
      replaceCandidateId,
      replaceMode: replaceCandidateId ? "replace" : "add",
      pickerOpen: false,
      pickerQuery: "",
    }
  }

  const forceReplaceCandidate = (row: ComposerRule) => {
    if (row.replaceCandidateId) return
    const pb = row.destPbId ? st.playbooks.find((p) => p.id === row.destPbId) : null
    if (!pb) return
    /* Only offer to replace a rule that runs in the same place — replacing a
       Document Review rule with a Matter Management one makes no sense. */
    const active = pb.blocks.find((b) => isInstruction(b) && b.lifecycle === "active" && b.execType === row.execType)
    if (active) { row.replaceCandidateId = active.id; row.replaceMode = "replace" }
  }

  const recomputeMultiDest = () => {
    const active = st.composer.rules.filter((r) => !r.removed)
    const ids = new Set(active.map((r) => r.destPbId).filter(Boolean))
    st.composer.multiDest = ids.size > 1
  }

  const activeRules = () => st.composer.rules.filter((r) => !r.removed)

  const evaluateComposerStage = () => {
    const rows = activeRules()
    if (!rows.length || !rows.some((r) => r.destPbId)) {
      const rawLower = st.composer.raw.toLowerCase()
      const applyTo = guessApplyTo(rawLower)
      const applyWhen = guessApplyWhen(rawLower)
      const section = guessSection(rawLower)
      const suggestedName = `${applyTo === "Any" ? "General" : applyTo.replace(" matters", "")} ${applyWhen === "Any" ? "Practices" : applyWhen + " Practices"}`
      st.composer.suggested = { name: suggestedName, applyTo, applyWhen, section }
      /* §9B — generate the suggested broad profile from the extracted rules. */
      const sources = rows.map((r) => ({ raw: r.sentence, execType: r.execType, params: r.params }))
      const profile = inferProfile(st.composer.raw, sources)
      st.composer.profileDraft = { name: uniqueName(suggestProfileName(profile, sources)), profile }
      st.composer.stage = "nomatch"
    } else {
      st.composer.stage = "review"
    }
  }

  const composerSubmitRaw = (rawIn: string) => {
    const raw = rawIn.trim()
    if (!raw) return
    st.composer.raw = raw
    st.composer.stage = "thinking"
    render()
    window.setTimeout(() => {
      let sentences = splitIntoRules(raw)
      if (sentences.length > 3) sentences = sentences.slice(0, 3)
      /* Pad short instructions so the demo always shows more than one
         execution type — but never repeat something already extracted. */
      const gist = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, "").split(/\s+/).slice(0, 4).join(" ")
      RULE_FILLERS.forEach((f) => {
        if (sentences.length >= 3) return
        const candidate = f()
        if (sentences.some((s) => gist(s) === gist(candidate))) return
        sentences.push(candidate)
      })
      st.composer.rules = sentences.map(buildRuleRow)
      // scripted demo behaviour: only the last rule ever proposes a replacement
      st.composer.rules.forEach((r) => { r.replaceCandidateId = null; r.replaceMode = "add" })
      forceReplaceCandidate(st.composer.rules[st.composer.rules.length - 1])
      recomputeMultiDest()
      evaluateComposerStage()
      render()
    }, 650)
  }

  /* Carry everything the lawyer confirmed in the composer into the stored rule. */
  const execPayload = (row: ComposerRule) => ({
    execType: row.execType,
    params: row.params,
    positions: row.positions,
    severity: row.severity,
    reason: row.reason,
    suggestedAction: row.suggestedAction,
    questions: row.questions,
    answeredQuestionIds: row.answeredQuestionIds,
    importance: row.requirementLevel,
  })

  const composerAddAllRules = () => {
    const rows = st.composer.rules.filter((r) => !r.removed)
    if (!rows.length) return
    const queueItems: { pbId: string; blockId: string }[] = []
    rows.forEach((row) => {
      const pb = row.destPbId ? st.playbooks.find((p) => p.id === row.destPbId) : null
      if (!pb) return
      const block = addInstructionToPlaybook(pb, row.destSection, row.sentence, row.matterType, row.hearingStage, {
        court: row.courtForum,
        legislation: row.codeLegislation,
        origin: "typed",
        replaces: row.replaceMode === "replace" ? row.replaceCandidateId : null,
        ...execPayload(row),
      })
      queueItems.push({ pbId: pb.id, blockId: block.id })
    })
    if (!queueItems.length) return
    toast(queueItems.length === 1 ? "The instruction was added to the Playbook draft" : `${queueItems.length} rules added to draft`)
    startReviewQueue(queueItems)
  }

  const uniqueName = (base: string) => {
    const existing = new Set(st.playbooks.map((pb) => pb.name.toLowerCase()))
    let name = base
    let suffix = 2
    while (existing.has(name.toLowerCase())) name = `${base} ${suffix++}`
    return name
  }

  /* §3A — "Create New Playbook" infers the profile from the instruction plus
     every reviewed rule, then shows one compact confirmation. Only unresolved
     fields require input before the draft is created. */
  const composerProposeProfile = () => {
    const rows = st.composer.rules.filter((r) => !r.removed)
    if (!rows.length) return
    const sources = rows.map((r) => ({ raw: r.sentence, execType: r.execType, params: r.params }))
    const profile = inferProfile(st.composer.raw, sources)
    st.composer.profileDraft = { name: uniqueName(suggestProfileName(profile, sources)), profile }
    st.composer.stage = "profile"
    render()
  }

  const composerCreatePlaybookWithRules = () => {
    const rows = st.composer.rules.filter((r) => !r.removed)
    const draft = st.composer.profileDraft
    if (!rows.length || !draft) return
    const pb: PlaybookRecord = {
      id: uid("pb"),
      name: draft.name,
      description: `Rules created from: “${st.composer.raw}”`,
      status: "draft", scope: "mine", editedDaysAgo: 0, activeVersion: 0, history: [],
      profile: { ...draft.profile, provisional: false, confirmed: true },
      changeLog: [],
      tags: [...new Set(rows.flatMap((row) => [row.matterType, row.hearingStage, draft.profile.documentType || ""]).filter((v) => v && v !== "Any").map((v) => v.toLowerCase()))],
      blocks: [],
    }
    const queueItems = rows.map((row) => {
      const block = addInstructionToPlaybook(pb, row.destSection, row.sentence, row.matterType, row.hearingStage, {
        court: row.courtForum, legislation: row.codeLegislation, origin: "typed", ...execPayload(row),
      })
      return { pbId: pb.id, blockId: block.id }
    })
    st.playbooks.unshift(pb)
    toast(`${pb.name} created as Draft v1.0 with ${queueItems.length} rule${queueItems.length === 1 ? "" : "s"}`)
    startReviewQueue(queueItems)
  }

  const composerCreateFromSuggestion = () => {
    const s = st.composer.suggested
    if (!s) return
    const rows = st.composer.rules.filter((r) => !r.removed)
    const sources = rows.map((r) => ({ raw: r.sentence, execType: r.execType, params: r.params }))
    const pb: PlaybookRecord = {
      id: uid("pb"), name: st.composer.profileDraft?.name || s.name, description: `Instructions extracted from: "${st.composer.raw}"`,
      status: "draft", scope: "mine", editedDaysAgo: 0, activeVersion: 0, history: [],
      profile: { ...(st.composer.profileDraft?.profile || inferProfile(st.composer.raw, sources)), provisional: false, confirmed: true },
      changeLog: [],
      tags: [s.applyTo.toLowerCase(), s.applyWhen.toLowerCase()].filter((t) => t && t !== "any"),
      blocks: [],
    }
    const blockIds = rows.length
      ? rows.map((row) => addInstructionToPlaybook(pb, s.section, row.sentence, row.matterType || s.applyTo, row.hearingStage || s.applyWhen, { court: row.courtForum, legislation: row.codeLegislation, origin: "typed", ...execPayload(row) }).id)
      : [addInstructionToPlaybook(pb, s.section, st.composer.raw, s.applyTo, s.applyWhen).id]
    st.playbooks.unshift(pb)
    toast("Draft Playbook created from your instruction")
    startReviewQueue(blockIds.map((blockId) => ({ pbId: pb.id, blockId })))
  }

  /* ---------------- create ---------------- */

  const createBlankPlaybook = () => {
    const pb: PlaybookRecord = {
      id: uid("pb"), name: uniqueName("New Playbook"), description: "", status: "draft", scope: "mine",
      editedDaysAgo: 0, activeVersion: 0, history: [], tags: [], blocks: [makeEmptyBlock()],
      /* §8.1 — no setup form. The profile stays empty until the first rules
         exist, then it is inferred and confirmed inline. */
      profile: emptyProfile(), changeLog: [],
    }
    st.playbooks.unshift(pb)
    openEditor(pb.id)
    window.setTimeout(() => { editorNameRef.current?.focus(); editorNameRef.current?.select() }, 40)
    toast("Blank Draft v1.0 created — rename it, then add your first instruction")
  }

  const confirmCreate = (name: string, desc: string) => {
    if (!name.trim()) return
    const pb: PlaybookRecord = {
      id: uid("pb"), name: name.trim(), description: desc.trim(), status: "draft", scope: "mine",
      editedDaysAgo: 0, activeVersion: 0, history: [], tags: [], blocks: [makeEmptyBlock()],
      profile: emptyProfile(), changeLog: [],
    }
    st.playbooks.unshift(pb)
    setCreateOpen(false)
    if (st.createModalFromComposerRaw) {
      st.composer.overallPickerOpen = false
      st.composer.rules.forEach((r) => { if (!r.removed) r.destPbId = pb.id })
      recomputeMultiDest()
      st.createModalFromComposerRaw = null
      evaluateComposerStage()
      render()
      toast("Draft Playbook created — set as destination")
    } else {
      openEditor(pb.id)
      toast("Playbook created")
    }
  }

  /* ---------------- shared render pieces ---------------- */

  const openPreviewForPlaybook = (pb: PlaybookRecord) => setPreviewFor({ pb, title: `Preview — ${pb.name}` })

  const DestStripCards = ({ query, forRow }: { query: string; forRow: ComposerRule | null }) => {
    const q = (query || "").trim().toLowerCase()
    const currentId = forRow ? forRow.destPbId : (activeRules()[0] && activeRules()[0].destPbId)
    const recommendedId = forRow
      ? recommend(st.playbooks, forRow.sentence).candidates[0]?.pb?.id
      : recommend(st.playbooks, st.composer.raw).candidates[0]?.pb?.id
    const pool = st.playbooks.filter((pb) => !q || pb.name.toLowerCase().includes(q) || pb.tags.some((t) => t.includes(q)))
    const ordered = pool.slice().sort((a, b) => (Number(b.id === recommendedId) - Number(a.id === recommendedId)) || a.editedDaysAgo - b.editedDaysAgo)

    const selectDest = (pbId: string, name: string) => {
      if (forRow) {
        forRow.destPbId = pbId
        forRow.pickerOpen = false
        forRow.pickerQuery = ""
      } else {
        if (!st.composer.rules.length) st.composer.rules = [buildRuleRow(st.composer.raw)]
        st.composer.rules.forEach((r) => { if (!r.removed) r.destPbId = pbId })
        st.composer.overallPickerOpen = false
        announce(`Destination set to ${name}`)
      }
      recomputeMultiDest()
      evaluateComposerStage()
      render()
    }

    return (
      <div className="pbf-dest-strip" role="list" aria-label="Destination Playbooks">
        {ordered.length ? ordered.map((pb) => (
          <div className={`pbf-dest-chip-card ${pb.id === recommendedId ? "is-best" : ""} ${currentId === pb.id ? "is-selected" : ""}`} role="listitem" key={pb.id}>
            <button type="button" className="pbf-dcc-select" aria-pressed={currentId === pb.id} aria-label={`Select ${pb.name}`} onClick={() => selectDest(pb.id, pb.name)}>
              <span className="pbf-dcc-topline">
                <span className="pbf-dcc-mark">PB</span>
                <span className="pbf-dcc-type">{pb.id === recommendedId ? "Profile match" : "Playbook"}</span>
              </span>
              <span className="pbf-dcc-name">{pb.name}</span>
              <span className="pbf-dcc-profile">{profileLine(pb.profile)}</span>
              <span className="pbf-dcc-footer">
                <span className="pbf-dcc-meta">{ruleCount(pb)} rules · {pb.status === "active" ? `v${pb.activeVersion}` : "Draft"}</span>
                <span className="pbf-dcc-choice">{currentId === pb.id ? "Selected ✓" : "Choose"}</span>
              </span>
            </button>
            <button type="button" className="pbf-dcc-preview" aria-label={`Preview ${pb.name}`} title="Preview this Playbook" onClick={() => openPreviewForPlaybook(pb)}><IconEye /></button>
          </div>
        )) : <div className="pbf-dcc-empty">No Playbooks match “{q}”.</div>}
        {!forRow && (
          <button type="button" className="pbf-dest-chip-card pbf-create-new" aria-label="Create a new draft Playbook for this instruction"
            onClick={() => { st.createModalFromComposerRaw = st.composer.raw; setCreateOpen(true) }}>
            <IconPlus />
            <span className="pbf-dcc-name">New draft Playbook</span>
          </button>
        )}
      </div>
    )
  }

  /* ====================================================================== */
  /* HOME                                                                    */
  /* ====================================================================== */

  const PlaybookCard = ({ pb, i }: { pb: PlaybookRecord; i: number }) => (
    <button className="pbf-card" style={{ animationDelay: `${Math.min(i, 6) * 35}ms` }} onClick={() => openEditor(pb.id)}>
      <div className="pbf-card-top">
        <span className="pbf-card-name">{pb.name}</span>
        <span className={`pbf-status-tag ${pb.status}`}>{pb.status === "active" ? "Active" : "Draft"}</span>
      </div>
      <div className="pbf-card-profile">
        {[pb.profile.purpose, pb.profile.documentType, pb.status === "active" ? `v${pb.activeVersion}` : "Draft v1.0"]
          .filter(Boolean).join(" · ")}
      </div>
      <div className="pbf-card-desc">{pb.description || <em>No description yet.</em>}</div>
      <div className="pbf-card-exec">
        {executionBreakdown(pb).map((e) => (
          <span className={`pbf-card-exec-chip ex-${EXECUTION_SLUG[e.type as ExecutionType]}`} key={e.type}>{e.type} {e.count}</span>
        ))}
      </div>
      <div className="pbf-card-foot">
        <span className="pbf-rules-count"><IconRules />{ruleCount(pb)} rule{ruleCount(pb) === 1 ? "" : "s"}</span>
        <span className="pbf-edited">Edited {relativeDate(pb.editedDaysAgo)}</span>
      </div>
    </button>
  )

  const HomeView = () => {
    const q = st.searchQuery.trim()
    const searching = q.length > 0
    const results = st.playbooks.filter((pb) => matchesSearch(pb, q)).slice().sort((a, b) => a.editedDaysAgo - b.editedDaysAgo)
    const recentlyUsed = st.playbooks.filter((pb) => pb.scope === "mine").slice().sort((a, b) => a.editedDaysAgo - b.editedDaysAgo).slice(0, 4)
    const chamber = st.playbooks.filter((pb) => pb.scope === "chamber" && pb.status === "active")
    const drafts = st.playbooks.filter((pb) => pb.status === "draft")

    return (
      <main className="pbf-view pbf-home">
        <header className="pbf-home-header">
          <div className="pbf-brand">
            <span className="pbf-brand-mark">LV</span>
            <div className="pbf-brand-text">
              <span className="pbf-brand-name">LawVriksh</span>
              <span className="pbf-brand-module">Playbooks</span>
            </div>
          </div>
          <div className="pbf-search-wrap">
            <IconSearch />
            <input ref={homeSearchRef} type="text" placeholder="Search Playbooks, rules, case types, courts, hearing stages…" autoComplete="off"
              value={st.searchQuery} onChange={(e) => { st.searchQuery = e.target.value; render() }} />
            <kbd>/</kbd>
          </div>
          <button className="pbf-sort-btn" type="button" onClick={createBlankPlaybook}><IconPlus />New Playbook</button>
        </header>

        <section className="pbf-hero">
          <button className="pbf-create-btn" type="button" onClick={() => openComposer()} aria-label="Add instruction">
            <span className="pbf-create-plus"><IconPlusBig /></span>
          </button>
          <h1>Add instruction</h1>
          <p>Tell LawVriksh what it should remember — it will work out where it belongs.</p>
        </section>

        {searching ? (
          <section className="pbf-recent-section">
            <div className="pbf-recent-head">
              <h2>Search results</h2>
              <span className="pbf-recent-count">{results.length ? `${results.length} Playbook${results.length === 1 ? "" : "s"}` : ""}</span>
            </div>
            <div className="pbf-recent-grid">{results.map((pb, i) => <Fragment key={pb.id}>{PlaybookCard({ pb, i })}</Fragment>)}</div>
            {!results.length && <div className="pbf-empty-state"><p>No Playbooks match “{q}”.</p></div>}
          </section>
        ) : (
          <section className="pbf-recent-section">
            <div className="pbf-group">
              <div className="pbf-recent-head"><h2>Recently used Playbooks</h2></div>
              <div className="pbf-recent-grid">{recentlyUsed.map((pb, i) => <Fragment key={pb.id}>{PlaybookCard({ pb, i })}</Fragment>)}</div>
            </div>
            <div className="pbf-group">
              <div className="pbf-recent-head"><h2>Active chamber Playbooks</h2></div>
              <div className="pbf-recent-grid">{chamber.map((pb, i) => <Fragment key={pb.id}>{PlaybookCard({ pb, i })}</Fragment>)}</div>
            </div>
            <div className="pbf-group">
              <div className="pbf-recent-head"><h2>Drafts requiring attention</h2></div>
              <div className="pbf-recent-grid">{drafts.map((pb, i) => <Fragment key={pb.id}>{PlaybookCard({ pb, i })}</Fragment>)}</div>
            </div>
          </section>
        )}
      </main>
    )
  }

  /* ====================================================================== */
  /* COMPOSER (full page)                                                    */
  /* ====================================================================== */

  const ComposerRawRecap = () => (
    <div className="pbf-raw-recap pbf-composer-raw">
      <span className="pbf-quote-mark">“</span>{st.composer.raw}<span className="pbf-quote-mark">”</span>
    </div>
  )


  const ComposerThinkingStage = () => (
    <div className="pbf-cpg-stage">
      {ComposerRawRecap()}
      <div className="pbf-thinking-row">
        <div className="pbf-thinking-dots"><span /><span /><span /></div>
        Finding where this belongs…
      </div>
    </div>
  )

  /* §8.5 — changing the execution type immediately changes the parameter set. */
  const setRowExecType = (row: ComposerRule, t: ExecutionType) => {
    if (row.execType === t) return
    row.execType = t
    row.params = inferParams(row.sentence, t)
    row.positions = inferPositions(row.sentence, t)
    const pb = row.destPbId ? st.playbooks.find((p) => p.id === row.destPbId) : null
    row.questions = buildQuestions(row.sentence, t, row.params, pb ? pb.profile : null)
    row.answeredQuestionIds = []
    announce(`Used for set to ${t}. Details updated.`)
    render()
  }

  const answerRowQuestion = (row: ComposerRule, q: RuleQuestion, option: string) => {
    if (q.kind === "param" && q.paramKey) {
      row.params[q.paramKey] = option
    } else if (q.kind === "profile-expand" && q.profileField && option.startsWith("Add")) {
      const pb = row.destPbId ? st.playbooks.find((p) => p.id === row.destPbId) : null
      if (pb) {
        ;(pb.profile as unknown as Record<string, string>)[q.profileField] = q.profileValue as string
        logChange(pb, `Profile changed — ${PROFILE_FIELD_LABEL[q.profileField as ProfileField]} now includes ${q.profileValue}.`)
        toast("Playbook profile updated")
      }
    }
    row.answeredQuestionIds.push(q.id)
    render()
  }

  const RuleRow = ({ row }: { row: ComposerRule }) => {
    const destPb = row.destPbId ? st.playbooks.find((p) => p.id === row.destPbId) : null
    const recommendedPb = recommend(st.playbooks, row.sentence).candidates[0]?.pb
    const destLabel = destPb && recommendedPb && destPb.id === recommendedPb.id ? "Matching Playbook" : "Selected Playbook"
    const openQuestion = row.questions.find((q) => !row.answeredQuestionIds.includes(q.id)) || null
    const profileFit = destPb ? matchRuleToProfile(row, destPb.profile) : null
    const offProfile = !!(profileFit && !profileFit.eligible && destPb)

    let replaceNote: ReactNode = null
    if (row.replaceCandidateId) {
      const owner = st.playbooks.find((p) => p.blocks.some((b) => b.id === row.replaceCandidateId))
      const old = owner?.blocks.find((b) => b.id === row.replaceCandidateId)
      if (old && isInstruction(old)) {
        const isReplacing = row.replaceMode === "replace"
        replaceNote = (
          <div className={`pbf-rr-replace-note ${isReplacing ? "is-replacing" : "is-optional"}`}>
            <span className="pbf-rr-replace-kicker">{isReplacing ? "Will replace an existing rule" : "Similar existing rule found"}</span>
            <p>{isReplacing ? "This rule will replace:" : "Instead of adding a duplicate, replace:"} <em>“{old.raw}”</em></p>
            <button type="button" className="pbf-rr-replace-link"
              onClick={() => { row.replaceMode = row.replaceMode === "replace" ? "add" : "replace"; render() }}>
              {isReplacing ? "Keep both rules instead" : "Replace this rule"}
            </button>
          </div>
        )
      }
    }

    /* Exactly one "attention" item at a time — question first, then a
       profile warning, then a replace note. Never stacked together. */
    const attention: "question" | "warning" | "replace" | null =
      openQuestion ? "question" : offProfile ? "warning" : replaceNote ? "replace" : null

    return (
      <div className={`pbf-rule-row ${row.expanded ? "is-expanded" : ""} ${row.expanded && row.pickerOpen ? "picker-open" : ""}`}>
        <button type="button" className="pbf-rr-chevron" aria-expanded={row.expanded} aria-label={`${row.expanded ? "Collapse" : "Expand"} this rule`}
          onClick={() => { row.expanded = !row.expanded; render() }}><IconChevronRight /></button>
        <div className="pbf-rr-body">
          <LiveInput className="pbf-rr-sentence" value={row.sentence} ariaLabel="Rule sentence"
            onCommit={(v) => { row.sentence = v.trim() || row.sentence; render() }} />

          {/* Levels 1 + 2 — one lighter, secondary row beneath the sentence.
              Clicking the tag reopens the pill row only when it's wrong. */}
          <RuleMetaRow execType={row.execType} params={row.params} profile={destPb ? destPb.profile : null}
            tagExpanded={row.execEditing} showSuggested={row.execType === row.suggestedExec}
            onTagClick={() => { row.execEditing = !row.execEditing; render() }} />
          {row.execEditing && (
            <ExecutionPills value={row.execType} suggested={row.suggestedExec}
              onChange={(t) => { row.execEditing = false; setRowExecType(row, t) }} />
          )}

          {/* Level 3 — one essential question at a time */}
          {attention === "question" && openQuestion && (
            <RuleQuestionBlock question={openQuestion}
              onAnswer={(o) => answerRowQuestion(row, openQuestion, o)}
              onSkip={() => { row.answeredQuestionIds.push(openQuestion.id); render() }} />
          )}
          {attention === "warning" && destPb && (
            <div className="pbf-profile-warning">
              <IconWarnTriangle />
              <div>
                <strong>This rule may be outside this Playbook's profile.</strong>
                <p>{destPb.name} is designed for {destPb.profile.documentType || destPb.profile.legalDomain} work, while this rule appears to apply to {row.params.documentType || "another document type"}.</p>
                <p className="pbf-pw-actions-hint">Keep it here, choose a compatible Playbook below, or create a new one.</p>
              </div>
            </div>
          )}
          {attention === "replace" && replaceNote}

          <button type="button" className="pbf-rule-meta-toggle" aria-expanded={row.expanded}
            onClick={() => { row.expanded = !row.expanded; render() }}>
            <span className="pbf-rt-chevron"><IconChevronRight /></span>
            Advanced options
          </button>

          {row.expanded && (
            <div className="pbf-rule-meta-expand">
              {RuleDetailsGrid({
                execType: row.execType, controlType: row.controlType, params: row.params,
                requirementLevel: row.requirementLevel, severity: row.severity, reason: row.reason,
                suggestedAction: row.suggestedAction, replacementWording: "",
                onParam: (k, v) => { row.params[k] = v; render() },
                onRequirementLevel: (v) => { row.requirementLevel = v; render() },
                onSeverity: (v) => { row.severity = v; render() },
              })}
            </div>
          )}

          {st.composer.multiDest && (
                <>
                  <div className={`pbf-rr-dest-card ${destPb ? "has-playbook" : "needs-playbook"}`}>
                    <button type="button" className="pbf-rr-dest-main" aria-expanded={row.pickerOpen}
                      onClick={() => { row.pickerOpen = !row.pickerOpen; render() }}>
                      <span className="pbf-rr-dest-mark">PB</span>
                      <span className="pbf-rr-dest-copy">
                        <span className="pbf-rr-dest-label">{destPb ? destLabel : "Playbook destination"}</span>
                        <span className="pbf-rr-dest-name">{destPb ? destPb.name : "Choose a Playbook"}</span>
                        <span className="pbf-rr-dest-meta">{destPb ? `${ruleCount(destPb)} rules${row.destSection ? ` · ${row.destSection}` : ""}` : "Select where this rule should be added"}</span>
                      </span>
                      <span className="pbf-rr-dest-action">{row.pickerOpen ? "Hide" : destPb ? "Change" : "Choose"}</span>
                    </button>
                    {destPb && (
                      <button type="button" className="pbf-rr-dest-current-preview" aria-label={`Preview ${destPb.name}`} title="Preview this Playbook"
                        onClick={() => openPreviewForPlaybook(destPb)}><IconEye /></button>
                    )}
                  </div>
                  {row.pickerOpen && (
                    <div className="pbf-rr-dest-picker">
                      <div className="pbf-dest-strip-search pbf-rr-dest-search">
                        <IconSearch />
                        <label htmlFor={`rrDestSearch_${row.id}`}>Search Playbooks</label>
                        <input id={`rrDestSearch_${row.id}`} className="pbf-rr-dest-search-input" type="text" autoComplete="off"
                          value={row.pickerQuery} placeholder="Search by name or topic…"
                          onChange={(e) => { row.pickerQuery = e.target.value; render() }} />
                        <button type="button" className="pbf-rr-dest-close" aria-label="Close Playbook selector" title="Close"
                          onClick={() => { row.pickerOpen = false; render() }}><IconClose /></button>
                      </div>
                      {DestStripCards({ query: row.pickerQuery, forRow: row })}
                    </div>
                  )}
                </>
          )}
        </div>
        <button type="button" className="pbf-rr-remove" aria-label="Remove this rule"
          onClick={() => { row.removed = true; recomputeMultiDest(); evaluateComposerStage(); render() }}><IconClose /></button>
      </div>
    )
  }

  const OverallDestStage = () => {
    if (st.composer.overallPickerOpen) {
      return (
        <div className="pbf-dest-stage">
          <div className="pbf-dest-strip-block">
            <div className="pbf-dest-strip-search">
              <IconSearch />
              <label htmlFor="destStageSearch">Find another Playbook</label>
              <input id="destStageSearch" type="text" placeholder="Search by name or topic…" autoComplete="off" autoFocus
                value={overallQuery} onChange={(e) => setOverallQuery(e.target.value)} />
            </div>
            {DestStripCards({ query: overallQuery, forRow: null })}
          </div>
        </div>
      )
    }
    const rows = activeRules()
    const pb = rows[0]?.destPbId ? st.playbooks.find((p) => p.id === rows[0].destPbId) : null
    return (
      <div className="pbf-dest-stage">
        {pb ? (
          <div className="pbf-destination-hero">
            <button type="button" className="pbf-dh-preview-btn" aria-label={`Preview ${pb.name}`} title="Preview this Playbook"
              onClick={(e) => { e.stopPropagation(); openPreviewForPlaybook(pb) }}>i</button>
            <span className="pbf-dh-ribbon">Profile match</span>
            <div className="pbf-dh-icon"><IconRules /></div>
            <div className="pbf-dh-name">{pb.name}{rows[0].destSection ? <span className="pbf-dh-section">→ {rows[0].destSection}</span> : null}</div>
            <p className="pbf-dcc-profile">{profileLine(pb.profile)}</p>
            <p className="pbf-dh-why">
              Playbooks matching {rows.length === 1 ? "this rule" : "these rules"} — matched on legal domain, document type and jurisdiction.
              {rows[0].matchedTags.length ? ` ${whyText({ matchedTags: rows[0].matchedTags })}` : ""} You decide where they belong.
            </p>
          </div>
        ) : <div className="pbf-dest-stage-empty">No Playbook selected yet — use Change destination below.</div>}
      </div>
    )
  }

  const [overallQuery, setOverallQuery] = useState("")
  const [nmPickerOpen, setNmPickerOpen] = useState(false)
  const [nmQuery, setNmQuery] = useState("")

  const ComposerReviewStage = () => {
    const rows = activeRules()
    let countLabel: string
    if (rows.length === 1) countLabel = "1 rule found — review what LawVriksh will add."
    else if (st.composer.multiDest) {
      const pbIds = new Set(rows.map((r) => r.destPbId).filter(Boolean))
      countLabel = `${rows.length} rules found across ${pbIds.size} Playbooks — review what LawVriksh will add.`
    } else countLabel = `${rows.length} rules found — review what LawVriksh will add.`

    return (
      <div className="pbf-cpg-stage pbf-stage-review">
        {ComposerRawRecap()}
        {!st.composer.multiDest && OverallDestStage()}
        <p className="pbf-rules-supporting-text">{countLabel}</p>
        <div className="pbf-rules-list">{rows.map((row) => <Fragment key={row.id}>{RuleRow({ row })}</Fragment>)}</div>
        <div className="pbf-composer-actions">
          {!st.composer.multiDest && (
            <button className="pbf-hbtn" type="button"
              onClick={() => { st.composer.overallPickerOpen = !st.composer.overallPickerOpen; render() }}>
              {st.composer.overallPickerOpen ? "Hide options" : "Change destination"}
            </button>
          )}
          <button className="pbf-hbtn pbf-hbtn-primary" type="button" aria-label="Add all valid rules to their matching Playbooks" onClick={composerAddAllRules}>Add to Playbooks</button>
          <button className="pbf-hbtn" type="button" aria-label="Create a new Playbook with these rules" onClick={composerProposeProfile}>Create New Playbook</button>
        </div>
      </div>
    )
  }

  /* §3A — "Suggested Playbook profile". One compact confirmation; only the
     fields LawVriksh could not infer actually require an answer. */
  const ComposerProfileStage = () => {
    const draft = st.composer.profileDraft
    if (!draft) return null
    const rows = activeRules()
    const missing = missingProfileFields(draft.profile)
    const setField = (f: ProfileField, v: string) => {
      ;(draft.profile as unknown as Record<string, string>)[f] = v
      draft.name = uniqueName(suggestProfileName(draft.profile, rows.map((r) => ({ raw: r.sentence, execType: r.execType, params: r.params }))))
      render()
    }

    return (
      <div className="pbf-cpg-stage pbf-stage-review">
        {ComposerRawRecap()}
        <div className="pbf-profile-card">
          <span className="pbf-pc-kicker">Suggested Playbook profile</span>
          <LiveInput className="pbf-pc-name" value={draft.name} ariaLabel="Playbook name"
            onCommit={(v) => { draft.name = v.trim() || draft.name; render() }} />
          <p className="pbf-pc-line">
            {(["purpose", "legalDomain", "documentType", "jurisdiction", "scope"] as ProfileField[]).map((f, i) => (
              <Fragment key={f}>
                {i > 0 && <span className="pbf-pc-sep"> · </span>}
                <ValueToken options={PROFILE_FIELD_OPTIONS[f]} placeholder={`select ${PROFILE_FIELD_LABEL[f].toLowerCase()}`}
                  value={draft.profile[f] as string | null} onCommit={(v) => setField(f, v)} />
              </Fragment>
            ))}
          </p>
          <div className="pbf-pc-system">
            <span>Owner: {draft.profile.owner}</span><span>Version: Draft v1.0</span><span>Status: Draft</span>
          </div>
          <p className="pbf-pc-derived">Inferred from your instruction, {rows.length} reviewed rule{rows.length === 1 ? "" : "s"} and their execution types.</p>
        </div>

        {missing.map((f) => (
          <div className="pbf-rule-question is-profile" key={f}>
            <p className="pbf-rq-text">{PROFILE_QUESTION[f]}</p>
            <div className="pbf-rq-options">
              {PROFILE_QUESTION_OPTIONS[f].map((o) => (
                <button key={o} type="button" className="pbf-rq-opt" onClick={() => setField(f, o)}>{o}</button>
                ))}
            </div>
          </div>
        ))}

        <div className="pbf-composer-actions">
          <button className="pbf-hbtn" type="button" onClick={() => { st.composer.stage = "review"; render() }}>Back to rules</button>
          <button className="pbf-hbtn pbf-hbtn-primary" type="button" disabled={missing.length > 0} onClick={composerCreatePlaybookWithRules}>
            {missing.length ? `${missing.length} field${missing.length === 1 ? "" : "s"} still needed` : "Create draft Playbook"}
          </button>
        </div>
      </div>
    )
  }

  const ComposerNoMatchStage = () => {
    const s = st.composer.suggested
    const nmProfile = st.composer.profileDraft
    return (
      <div className="pbf-cpg-stage pbf-stage-review">
        {ComposerRawRecap()}
        <p className="pbf-nomatch-note">No existing Playbook matches this rule.</p>
        {/* §9B — LawVriksh proposes a broad profile derived from the rules. */}
        {nmProfile && (
          <div className="pbf-profile-card">
            <span className="pbf-pc-kicker">Suggested Playbook profile</span>
            <span className="pbf-pc-name-static">{nmProfile.name}</span>
            <p className="pbf-pc-line">
              {(["purpose", "legalDomain", "documentType", "jurisdiction", "scope"] as ProfileField[]).map((f, i) => (
                <Fragment key={f}>
                  {i > 0 && <span className="pbf-pc-sep"> · </span>}
                  <ValueToken options={PROFILE_FIELD_OPTIONS[f]} placeholder={`select ${PROFILE_FIELD_LABEL[f].toLowerCase()}`}
                    value={nmProfile.profile[f] as string | null}
                    onCommit={(v) => { (nmProfile.profile as unknown as Record<string, string>)[f] = v; render() }} />
                </Fragment>
              ))}
            </p>
            <div className="pbf-pc-system"><span>Owner: {nmProfile.profile.owner}</span><span>Version: Draft v1.0</span><span>Status: Draft</span></div>
          </div>
        )}
        <div className="pbf-suggest-card">
          <div className="pbf-suggest-row"><span className="pbf-sr-label">Description</span><span className="pbf-sr-val">Instructions extracted from: “{st.composer.raw}”</span></div>
          <div className="pbf-suggest-row"><span className="pbf-sr-label">Case type</span><span className="pbf-sr-val">{s?.applyTo}</span></div>
          <div className="pbf-suggest-row"><span className="pbf-sr-label">Hearing stage</span><span className="pbf-sr-val">{s?.applyWhen}</span></div>
          <div className="pbf-suggest-row"><span className="pbf-sr-label">Initial section</span><span className="pbf-sr-val">{s?.section || "General"}</span></div>
        </div>
        {nmPickerOpen && (
          <div className="pbf-dest-stage">
            <div className="pbf-dest-strip-block">
              <div className="pbf-dest-strip-search">
                <IconSearch />
                <label htmlFor="destStageNMSearch">Find another Playbook</label>
                <input id="destStageNMSearch" type="text" placeholder="Search by name or topic…" autoComplete="off" autoFocus
                  value={nmQuery} onChange={(e) => setNmQuery(e.target.value)} />
              </div>
              {DestStripCards({ query: nmQuery, forRow: null })}
            </div>
          </div>
        )}
        <div className="pbf-composer-actions">
          <button className="pbf-hbtn" type="button" onClick={() => setNmPickerOpen((v) => !v)}>
            {nmPickerOpen ? "Hide options" : "Choose an existing Playbook instead"}
          </button>
          <button className="pbf-hbtn pbf-hbtn-primary" type="button" onClick={composerCreateFromSuggestion}>Create draft Playbook</button>
        </div>
      </div>
    )
  }

  const ComposerView = () => (
    <main className="pbf-view pbf-composer-view" aria-labelledby="composerHeading">
      <button className="pbf-back-btn pbf-composer-back" type="button" aria-label="Cancel and return to Playbooks" onClick={goHome}><IconArrowLeft /></button>
      <div className="pbf-composer-page">
        <div className="pbf-composer-center">
          {st.composer.stage === "input" && <ComposerInputStage initialRaw={st.composer.raw} onSubmit={composerSubmitRaw} onAttach={() => setImportOpen(true)} />}
          {st.composer.stage === "thinking" && ComposerThinkingStage()}
          {st.composer.stage === "review" && ComposerReviewStage()}
          {st.composer.stage === "profile" && ComposerProfileStage()}
          {st.composer.stage === "nomatch" && ComposerNoMatchStage()}
        </div>
      </div>
    </main>
  )

  /* ====================================================================== */
  /* EDITOR                                                                  */
  /* ====================================================================== */

  const dragSrcId = useRef<string | null>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)

  const onDrop = (targetId: string) => {
    setDragOverId(null)
    const pb = currentPlaybook()
    const src = dragSrcId.current
    if (!pb || !src || src === targetId) return
    const srcIdx = pb.blocks.findIndex((b) => b.id === src)
    const tgtIdx = pb.blocks.findIndex((b) => b.id === targetId)
    if (srcIdx === -1 || tgtIdx === -1) return
    const [moved] = pb.blocks.splice(srcIdx, 1)
    pb.blocks.splice(tgtIdx, 0, moved)
    dragSrcId.current = null
    render()
    flashSaving()
  }

  const DragHandle = ({ id }: { id: string }) => (
    <div className="pbf-drag-handle" draggable title="Drag to reorder"
      onDragStart={(e) => { dragSrcId.current = id; e.dataTransfer.effectAllowed = "move" }}
      onDragEnd={() => { dragSrcId.current = null; setDragOverId(null) }}>
      <IconDots />
    </div>
  )

  /* §8.5 — the editor mirrors the composer: switching the execution type
     swaps the whole parameter set for that rule. */
  const setBlockExecType = (block: InstructionBlock, t: ExecutionType) => {
    if (block.execType === t) return
    const pb = currentPlaybook()
    block.execType = t
    block.params = inferParams(block.raw, t)
    block.positions = inferPositions(block.raw, t)
    block.questions = buildQuestions(block.raw, t, block.params, pb ? pb.profile : null)
    block.answeredQuestionIds = []
    block.execConfirmed = true
    block.lastModifiedDaysAgo = 0
    if (pb) logChange(pb, `Used for changed to ${t} — “${block.raw.slice(0, 48)}…”`)
    flashSaving()
    render()
  }

  const answerBlockQuestion = (block: InstructionBlock, q: RuleQuestion, option: string) => {
    const pb = currentPlaybook()
    if (q.kind === "param" && q.paramKey) {
      block.params[q.paramKey] = option
    } else if (q.kind === "profile-expand" && q.profileField && option.startsWith("Add") && pb) {
      ;(pb.profile as unknown as Record<string, string>)[q.profileField] = q.profileValue as string
      logChange(pb, `Profile changed — ${PROFILE_FIELD_LABEL[q.profileField as ProfileField]} now includes ${q.profileValue}.`)
      toast("Playbook profile updated")
    }
    block.answeredQuestionIds.push(q.id)
    flashSaving()
    render()
  }

  const RuleCard = ({ block }: { block: InstructionBlock }) => {
    const isReview = block.state === "review"
    const expanded = !!block._metaExpanded
    const pbNow = currentPlaybook()
    const openQuestion = block.questions.find((q) => !block.answeredQuestionIds.includes(q.id)) || null
    const fit = pbNow ? matchRuleToProfile(block, pbNow.profile) : null
    const offProfile = !!(fit && !fit.eligible && pbNow && !isReview)

    /* Exactly one "attention" item at a time — never a question, a profile
       warning and a replace note stacked together. */
    const attention: "question" | "warning" | null = openQuestion ? "question" : offProfile ? "warning" : null

    /* One control removes the rule, whatever its lifecycle — archived if it
       was ever published (so history is kept), otherwise deleted outright. */
    const removeThisBlock = () => {
      const pbHere = currentPlaybook()
      if (!pbHere) return
      if (block.lifecycle === "active") {
        archiveBlock(pbHere, block.id); render(); flashSaving(); toast("Rule archived — kept in history")
      } else {
        deleteBlock(block.id)
      }
    }

    return (
      <div className="pbf-rule-card">
        <button type="button" className="pbf-rule-delete-btn" title="Remove this rule" aria-label="Remove this rule"
          onClick={removeThisBlock}><IconTrash size={17} stroke={1.8} /></button>
        {block.conflict && (
          <div className="pbf-rule-conflict-banner"><IconWarnTriangle />{block.conflict.note}</div>
        )}
        <div className="pbf-rule-instruction">
          {block.protectedRule && <IconLock />}
          <LiveInput className="pbf-rule-instruction-input" value={block.raw} ariaLabel="Rule text" multiline
            onCommit={(v) => {
              if (!v.trim()) return
              block.raw = v.trim(); block.lastModifiedDaysAgo = 0
              if (isReview) { const pbHere = currentPlaybook(); if (pbHere) autoStructure(block, pbHere) }
              flashSaving(); render()
            }} />
        </div>

        {/* Levels 1 + 2 — one lighter, secondary row beneath the rule
            statement. The tag stays changeable; clicking it reopens the
            pill row without turning the rule back into a form. */}
        <RuleMetaRow execType={block.execType} params={block.params} profile={pbNow ? pbNow.profile : null}
          tagExpanded={!!block._execEditing} showSuggested={isReview || !block.execConfirmed}
          onTagClick={() => { block._execEditing = !block._execEditing; render() }} />
        {(isReview || !block.execConfirmed || block._execEditing) && (
          <ExecutionPills value={block.execType} suggested={block.execType}
            onChange={(t) => { block._execEditing = false; setBlockExecType(block, t) }} />
        )}

        {/* Level 3 — one essential question, only when the rule cannot work
            safely without an answer. */}
        {attention === "question" && openQuestion && (
          <RuleQuestionBlock question={openQuestion}
            onAnswer={(o) => answerBlockQuestion(block, openQuestion, o)}
            onSkip={() => { block.answeredQuestionIds.push(openQuestion.id); render() }} />
        )}
        {attention === "warning" && pbNow && (
          <div className="pbf-profile-warning">
            <IconWarnTriangle />
            <div>
              <strong>This rule may be outside this Playbook's profile.</strong>
              <p>This Playbook is designed for {pbNow.profile.documentType || pbNow.profile.legalDomain} work, while this rule appears to apply to {block.params.documentType || "a different context"}.</p>
              <div className="pbf-pw-actions">
                <button type="button" className="pbf-bc-btn" onClick={() => {
                  ;(pbNow.profile as unknown as Record<string, string>).documentType = block.params.documentType as string
                  logChange(pbNow, `Profile changed — document type now ${block.params.documentType}.`)
                  toast("Playbook profile expanded to include this document type")
                  flashSaving(); render()
                }}>Keep here &amp; expand profile</button>
                <button type="button" className="pbf-bc-btn" onClick={() => { setCompatibleFor(block.id); }}>Show compatible Playbooks</button>
              </div>
            </div>
          </div>
        )}

        {isReview && <p className="pbf-rr-hint">LawVriksh filled these in from your instruction — click Advanced options for the full structure before accepting.</p>}

        {!isReview && (
          <>
            <button className="pbf-rule-meta-toggle" type="button" aria-expanded={expanded}
              onClick={() => { block._metaExpanded = !block._metaExpanded; render() }}>
              <span className="pbf-rt-chevron"><IconChevronRight /></span>
              Advanced options
            </button>
            {expanded && (
              <div className="pbf-rule-meta-expand">
                {RuleDetailsGrid({
                  execType: block.execType, controlType: block.controlType, params: block.params,
                  requirementLevel: block.importance || "Advisory", severity: block.severity, reason: block.reason,
                  suggestedAction: block.suggestedAction, replacementWording: block.replacementWording,
                  onParam: (k, v) => { block.params[k] = v; flashSaving(); render() },
                  onRequirementLevel: (v) => { block.importance = v; flashSaving(); render() },
                  onSeverity: (v) => { block.severity = v; flashSaving(); render() },
                })}
                <div className="pbf-rule-meta-extra">
                  <span>{originLabel(block.origin)}</span>
                  <span>{block.publishedVersion ? `From v${block.publishedVersion}` : "Not yet published"}</span>
                  <span>Last modified {relativeDate(block.lastModifiedDaysAgo || 0)}</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    )
  }

  const BlockView = ({ block, index }: { block: PlaybookBlock; index: number }) => {
    const highlighted = !!st.highlightBlockIds?.includes(block.id)

    if (block.type === "heading") {
      return (
        <div className={`pbf-block-heading ${dragOverId === block.id ? "drag-over" : ""}`} data-block={block.id}
          onDragOver={(e) => { e.preventDefault(); setDragOverId(block.id) }}
          onDragLeave={() => setDragOverId(null)}
          onDrop={(e) => { e.preventDefault(); onDrop(block.id) }}>
          <LiveInput value={block.text} placeholder="Section heading"
            onCommit={(v) => { block.text = v; flashSaving(); render() }} />
          <div className="pbf-block-line" />
          <button className="pbf-del-heading" type="button" title="Remove heading" onClick={() => deleteHeading(block.id)}><IconClose /></button>
        </div>
      )
    }

    return (
      <div className={`pbf-block state-${block.state} ${highlighted ? "pbf-block-highlight" : ""} ${dragOverId === block.id ? "drag-over" : ""}`}
        data-block={block.id} tabIndex={highlighted ? -1 : undefined}
        onDragOver={(e) => { e.preventDefault(); setDragOverId(block.id) }}
        onDragLeave={() => setDragOverId(null)}
        onDrop={(e) => { e.preventDefault(); onDrop(block.id) }}>
        <button type="button" className="pbf-insert-rule-btn" title="Insert a rule here" aria-label="Insert a rule here"
          onClick={() => insertEmptyBefore(block.id)}><IconPlus /></button>
        <div className="pbf-block-row">
          {DragHandle({ id: block.id })}
          <div className="pbf-block-main">
            {block.state === "empty" && <EmptyBlockRow block={block} index={index} onSubmit={submitRaw} />}
            {block.state === "thinking" && (
              <>
                <div className="pbf-raw-recap"><span className="pbf-quote-mark">“</span>{block.raw}<span className="pbf-quote-mark">”</span></div>
                <div className="pbf-thinking-row">
                  <div className="pbf-thinking-dots"><span /><span /><span /></div>
                  Structuring your instruction…
                </div>
              </>
            )}
            {(block.state === "review" || block.state === "confirmed") && RuleCard({ block })}
          </div>
        </div>
      </div>
    )
  }

  const EditorView = () => {
    const pb = currentPlaybook()
    if (!pb) return null
    const flagged = pb.blocks.filter((b): b is InstructionBlock => isInstruction(b) && b.state === "confirmed" && (!!b.conflict || b.applyTo === "Select manually"))
    const hasRules = ruleCount(pb) > 0

    const requestPublish = () => {
      if (!hasRules) return
      if (missingProfileFields(pb.profile).length) { setCheckpointOpen(true); return }
      setReviewOpen(true)
    }

    /* Replaces the old "Save" action — every edit already saves itself, so
       the primary header button instead opens a fresh rule at the bottom
       of the Playbook and scrolls the lawyer straight to it. */
    const addRuleAtEnd = () => {
      ensureTrailingEmptyBlock(pb)
      render()
      window.setTimeout(() => {
        const rows = canvasRef.current?.querySelectorAll<HTMLElement>("[data-block]")
        const last = rows && rows.length ? rows[rows.length - 1] : null
        last?.scrollIntoView({ behavior: "smooth", block: "center" })
        last?.querySelector<HTMLInputElement>('input[data-role="raw-input"]')?.focus()
      }, 40)
    }

    const addHeading = () => {
      const h = makeHeading("New section")
      const trailing = pb.blocks[pb.blocks.length - 1]
      if (trailing && isInstruction(trailing) && trailing.state === "empty") {
        pb.blocks.splice(pb.blocks.length - 1, 0, h)
      } else {
        pb.blocks.push(h)
        ensureTrailingEmptyBlock(pb)
      }
      render()
      window.setTimeout(() => {
        const el = canvasRef.current?.querySelector<HTMLInputElement>(`[data-block="${h.id}"] input`)
        if (el) { el.focus(); el.select() }
      }, 20)
    }

    const insertTemplate = (idx: number) => {
      const t = TEMPLATES[idx]
      const cover = playbookCoverage(pb)
      const newBlock = makeConfirmedBlock(
        t.text, cover.applyTo, cover.applyWhen, cover.court, t.importance, t.usedBy.slice(),
        { legislation: cover.legislation, lifecycle: "proposed", origin: "template", lastModifiedDaysAgo: 0 },
      )
      const trailing = pb.blocks[pb.blocks.length - 1]
      if (trailing && isInstruction(trailing) && trailing.state === "empty") {
        pb.blocks.splice(pb.blocks.length - 1, 0, newBlock)
      } else {
        pb.blocks.push(newBlock)
        ensureTrailingEmptyBlock(pb)
      }
      pb.editedDaysAgo = 0
      // Focus + select the first [placeholder] once React has committed the
      // new block (the templates panel unmounts in the same commit, so a bare
      // timeout would race the focus away).
      pendingTemplateFocus.current = newBlock.id
      render()
      flashSaving()
      announce(`${t.label} template inserted as a proposed rule. Complete the placeholders.`)
    }

    const addAllImported = () => {
      const trailing = pb.blocks.pop()
      st.importedQueue.forEach((item) => pb.blocks.push(makeEmptyBlock(item.text)))
      pb.blocks.push(trailing || makeEmptyBlock())
      st.importedQueue = []
      render()
      flashSaving()
      toast("Imported instructions added — review each below")
    }

    const addImported = (id: string) => {
      const item = st.importedQueue.find((i) => i.id === id)
      if (!item) return
      const nb = makeEmptyBlock(item.text)
      const trailing = pb.blocks[pb.blocks.length - 1]
      if (trailing && isInstruction(trailing) && trailing.state === "empty") {
        pb.blocks.splice(pb.blocks.length - 1, 0, nb)
      } else {
        pb.blocks.push(nb)
        ensureTrailingEmptyBlock(pb)
      }
      st.importedQueue = st.importedQueue.filter((i) => i.id !== id)
      render()
      flashSaving()
    }

    return (
      <main className="pbf-view pbf-editor">
        <header className="pbf-editor-header">
          <div className="pbf-eh-row1">
            <button className="pbf-back-btn" type="button" title="Back to Playbooks" onClick={goHome}><IconArrowLeft /></button>
            <div className="pbf-editor-title-wrap">
              <input ref={editorNameRef} className="pbf-editor-title-input" type="text" spellCheck={false}
                value={pb.name} onChange={(e) => { pb.name = e.target.value; render() }} onBlur={flashSaving} />
              <span className={`pbf-status-pill ${pb.status}`}>{pb.status === "active" ? "Active" : "Draft"}</span>
            </div>
            <div className={`pbf-save-indicator ${saving ? "saving" : ""}`}>
              <IconCheck />
              <span>{saving ? "Saving…" : "All changes saved"}</span>
            </div>
            <div className="pbf-header-actions">
              <button className="pbf-hbtn" type="button" onClick={() => setImportOpen(true)}>Import Rules</button>
              <button className="pbf-hbtn pbf-hbtn-secondary" type="button" onClick={addRuleAtEnd}><IconPlus />Add rule</button>
              <button className="pbf-hbtn pbf-hbtn-primary" type="button" disabled={!hasRules} title={hasRules ? "Review and publish Playbook" : "Add a rule before publishing"} onClick={requestPublish}>Publish</button>
            </div>
          </div>

          {/* §3A — the profile lives compactly under the Playbook name. Safe
              fields edit inline; structural ones go through Edit profile. */}
          <div className="pbf-profile-strip">
            <span className="pbf-ps-chip pbf-ps-safe">
              <ValueToken options={PROFILE_FIELD_OPTIONS.purpose} placeholder="add a purpose"
                value={pb.profile.purpose} onCommit={(val) => { pb.profile.purpose = val; logChange(pb, `Profile changed — purpose set to ${val}.`); flashSaving(); render() }} />
            </span>
            <button type="button" className="pbf-ps-chip pbf-ps-structural" onClick={() => setProfileEditOpen(true)}
              title="Legal domain, document type, jurisdiction and scope are structural — edit them together">
              {profileLine(pb.profile)}
            </button>
            {pb.profile.provisional && !pb.profile.confirmed && ruleCount(pb) > 0 && (
              <span className="pbf-ps-provisional">Provisional</span>
            )}
            <button type="button" className="pbf-ps-edit" onClick={() => setProfileEditOpen(true)}>Edit profile</button>
          </div>
        </header>

        <div className="pbf-editor-body">
          <section className="pbf-canvas-wrap">
            <div className="pbf-canvas-toolbar">
              <span>Instructions</span>
              <button type="button" className="pbf-ghost-btn" onClick={addHeading}><IconPlus />Add heading</button>
            </div>
            <div className="pbf-canvas" ref={canvasRef}>
              {/* §3A step 5–6 — the profile appears only once real content
                  exists, as one compact confirmation, never a setup form. */}
              {pb.profile.provisional && !pb.profile.confirmed && ruleCount(pb) > 0 && (
                <div className="pbf-inline-profile-card">
                  <span className="pbf-pc-kicker">Suggested Playbook profile</span>
                  <p className="pbf-pc-line">
                    {(["purpose", "legalDomain", "documentType", "jurisdiction", "scope"] as ProfileField[]).map((f, i) => (
                      <Fragment key={f}>
                        {i > 0 && <span className="pbf-pc-sep"> · </span>}
                        <ValueToken options={PROFILE_FIELD_OPTIONS[f]} placeholder={`select ${PROFILE_FIELD_LABEL[f].toLowerCase()}`}
                          value={pb.profile[f] as string | null}
                          onCommit={(val) => { (pb.profile as unknown as Record<string, string>)[f] = val; flashSaving(); render() }} />
                      </Fragment>
                    ))}
                  </p>
                  <p className="pbf-pc-derived">Inferred from the {ruleCount(pb)} rule{ruleCount(pb) === 1 ? "" : "s"} you have added so far. Correct anything that looks wrong.</p>
                  <div className="pbf-pc-actions">
                    <button type="button" className="pbf-hbtn pbf-hbtn-primary"
                      disabled={missingProfileFields(pb.profile).length > 0}
                      onClick={() => { pb.profile.confirmed = true; pb.profile.provisional = false; logChange(pb, "Profile confirmed."); flashSaving(); render(); toast("Playbook profile confirmed") }}>
                      {missingProfileFields(pb.profile).length ? `${missingProfileFields(pb.profile).length} field${missingProfileFields(pb.profile).length === 1 ? "" : "s"} still needed` : "Looks right"}
                    </button>
                    <button type="button" className="pbf-hbtn" onClick={() => setProfileEditOpen(true)}>Edit profile</button>
                  </div>
                </div>
              )}
              {!!flagged.length && (
                <div className="pbf-review-instructions-section">
                  <div className="pbf-ris-head">
                    <span className="pbf-ris-title">Review Instructions</span>
                    <span className="pbf-ris-count">{flagged.length} need{flagged.length === 1 ? "s" : ""} attention</span>
                  </div>
                  <div className="pbf-ris-list">
                    {flagged.map((b) => (
                      <button type="button" className="pbf-ris-row" key={b.id}
                        onClick={() => { st.highlightBlockIds = [b.id]; render() }}>
                        <span className="pbf-ris-icon">{REVIEW_ICONS.warn}</span>
                        <span className="pbf-ris-text">{b.raw}</span>
                        <span className="pbf-ris-view">View →</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {pb.blocks.map((b, i) => <Fragment key={b.id}>{BlockView({ block: b, index: i })}</Fragment>)}
            </div>
          </section>

          {(ruleCount(pb) === 0 || st.importedQueue.length > 0) && (
            <aside className={`pbf-side-panel ${st.panelCollapsed ? "collapsed" : ""}`}>
              <button className="pbf-panel-toggle" type="button" title="Collapse panel"
                onClick={() => { st.panelCollapsed = !st.panelCollapsed; render() }}><IconChevronLeft /></button>
              <div className="pbf-panel-inner">
                {ruleCount(pb) === 0 && (
                  <div className="pbf-panel-section">
                    <h3>Suggested templates</h3>
                    <p className="pbf-panel-hint">Rule-writing skeletons. Each one inserts a single proposed rule, scoped to this Playbook — fill in the placeholders, then Review &amp; Publish to activate it.</p>
                    <div className="pbf-template-list">
                      {TEMPLATES.map((t, i) => (
                        <button className={`pbf-template-card tc-${t.color}`} key={t.label} onClick={() => insertTemplate(i)}>
                          <span className="pbf-tc-icon">{TEMPLATE_ICONS[t.icon]}</span>
                          <span className="pbf-tc-body">
                            <span className="pbf-tc-label">{t.label}</span>
                            <span className="pbf-tc-text">{t.text}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {st.importedQueue.length > 0 && (
                  <div className="pbf-panel-section">
                    <div className="pbf-panel-section-head">
                      <h3>Imported rules awaiting review</h3>
                      <span className="pbf-count-badge">{st.importedQueue.length}</span>
                    </div>
                    <div className="pbf-imported-list">
                      <button className="pbf-ii-btn pbf-ii-add pbf-imported-addall" onClick={addAllImported}>Add all {st.importedQueue.length} to Playbook</button>
                      {st.importedQueue.map((item) => (
                        <div className="pbf-imported-item" key={item.id}>
                          <div className="pbf-ii-text">{item.text}</div>
                          <div className="pbf-ii-actions">
                            <button className="pbf-ii-btn" onClick={() => { st.importedQueue = st.importedQueue.filter((i) => i.id !== item.id); render() }}>Discard</button>
                            <button className="pbf-ii-btn pbf-ii-add" onClick={() => addImported(item.id)}>Add</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      </main>
    )
  }

  /* ====================================================================== */
  /* MODALS                                                                  */
  /* ====================================================================== */

  const ReviewModal = () => {
    const pb = currentPlaybook()
    if (!pb) return null
    const r = computeReview(pb, st.importedQueue.length)
    const items = [
      { cls: "warn", show: r.incomplete.length > 0, icon: "warn" as const, title: `${r.incomplete.length} instruction${r.incomplete.length === 1 ? "" : "s"} incomplete`, desc: "Still being written or waiting on a clarification answer.", ids: r.incomplete },
      { cls: "err", show: r.conflicts.length > 0, icon: "warn" as const, title: `${r.conflicts.length} possible conflict${r.conflicts.length === 1 ? "" : "s"}`, desc: "A rule overlaps with another instruction — worth a second look.", ids: r.conflicts },
      { cls: "warn", show: r.missingApplicability.length > 0, icon: "warn" as const, title: `${r.missingApplicability.length} missing applicability info`, desc: "Case type was set to “Select manually” but never chosen.", ids: r.missingApplicability },
      { cls: "warn", show: r.openQuestions.length > 0, icon: "warn" as const, title: `${r.openQuestions.length} rule${r.openQuestions.length === 1 ? "" : "s"} with an unanswered question`, desc: "LawVriksh could not infer an essential parameter — answer it inside the rule block.", ids: r.openQuestions },
      { cls: "warn", show: r.offProfile.length > 0, icon: "warn" as const, title: `${r.offProfile.length} rule${r.offProfile.length === 1 ? "" : "s"} outside this Playbook's profile`, desc: `This Playbook covers ${profileLine(pb.profile)}.`, ids: r.offProfile },
      { cls: "info", show: r.unconfirmedImports > 0, icon: "info" as const, title: `${r.unconfirmedImports} imported instruction${r.unconfirmedImports === 1 ? "" : "s"} not yet confirmed`, desc: "Sitting in the side panel — review and add them to the Playbook.", ids: [] as string[] },
    ].filter((i) => i.show)

    return (
      <div className="pbf-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setReviewOpen(false) }}>
        <div className="pbf-modal pbf-review-modal">
          <div className="pbf-modal-head-row">
            <h2>Review Playbook</h2>
            <button className="pbf-icon-close" type="button" onClick={() => setReviewOpen(false)}><IconClose /></button>
          </div>
          {!!items.length && <p className="pbf-review-intro">Fix the flagged items below before this Playbook is used by Hearing Prep and Compliance.</p>}
          <div className="pbf-review-list">
            {items.length ? items.map((i) => (
              <button type="button" className={`pbf-review-item ${i.cls}`} key={i.title}
                onClick={() => { setReviewOpen(false); if (i.ids.length) { st.highlightBlockIds = i.ids; render() } }}>
                <div className="pbf-ri-icon">{REVIEW_ICONS[i.icon]}</div>
                <div className="pbf-ri-body">
                  <div className="pbf-ri-title">{i.title}</div>
                  <div className="pbf-ri-desc">{i.desc}</div>
                </div>
              </button>
            )) : (
              <div className="pbf-review-item ok" style={{ cursor: "default" }}>
                <div className="pbf-ri-icon">{REVIEW_ICONS.check}</div>
                <div className="pbf-ri-body"><div className="pbf-ri-title">This Playbook is ready to publish.</div></div>
              </div>
            )}
          </div>
          {items.length ? (
            <div className="pbf-modal-actions">
              <button className="pbf-hbtn pbf-hbtn-primary" type="button" onClick={() => setReviewOpen(false)}>Continue editing</button>
            </div>
          ) : (
            <>
              <div className="pbf-impact-block">
                <span className="pbf-review-block-label">Expected impact if published</span>
                <ul className="pbf-impact-list">{computeImpact(pb, r.proposed).map((b) => <li key={b}>{b}</li>)}</ul>
              </div>
              <div className="pbf-modal-actions">
                <button className="pbf-hbtn" type="button" onClick={() => setReviewOpen(false)}>Continue editing</button>
                <button className="pbf-hbtn pbf-hbtn-primary" type="button" onClick={() => {
                  publishPlaybook(pb)
                  setReviewOpen(false)
                  render()
                  toast(`Playbook published — now Active v${pb.activeVersion}`)
                }}>Publish</button>
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  /* §3A — the profile checkpoint. Natural-language questions, asked only for
     information that is missing, conflicting or too uncertain. */
  const ProfileCheckpointModal = () => {
    const pb = currentPlaybook()
    if (!pb) return null
    const missing = missingProfileFields(pb.profile)
    const setField = (f: ProfileField, v: string) => {
      ;(pb.profile as unknown as Record<string, string>)[f] = v
      logChange(pb, `Profile changed — ${PROFILE_FIELD_LABEL[f].toLowerCase()} set to ${v}.`)
      flashSaving()
      render()
    }
    return (
      <div className="pbf-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setCheckpointOpen(false) }}>
        <div className="pbf-modal pbf-checkpoint-modal">
          <div className="pbf-modal-head-row">
            <h2>Before reviewing this Playbook</h2>
            <button className="pbf-icon-close" type="button" onClick={() => setCheckpointOpen(false)}><IconClose /></button>
          </div>
          <p className="pbf-review-intro">
            You can keep editing an incomplete draft, but Review Playbook and Publish need the Playbook's identity settled first.
          </p>
          {missing.length ? missing.map((f) => (
            <div className="pbf-rule-question is-profile" key={f}>
              <p className="pbf-rq-text">{PROFILE_QUESTION[f]}</p>
              <div className="pbf-rq-options">
                {PROFILE_QUESTION_OPTIONS[f].map((o) => (
                  <button key={o} type="button" className="pbf-rq-opt" onClick={() => setField(f, o)}>{o}</button>
                  ))}
              </div>
            </div>
          )) : (
            <div className="pbf-review-item ok" style={{ cursor: "default" }}>
              <div className="pbf-ri-icon">{REVIEW_ICONS.check}</div>
              <div className="pbf-ri-body"><div className="pbf-ri-title">Profile complete — {profileLine(pb.profile)}</div></div>
            </div>
          )}
          <div className="pbf-modal-actions">
            <button className="pbf-hbtn" type="button" onClick={() => setCheckpointOpen(false)}>Continue editing</button>
            <button className="pbf-hbtn pbf-hbtn-primary" type="button" disabled={missing.length > 0}
              onClick={() => { setCheckpointOpen(false); setReviewOpen(true) }}>
              {missing.length ? `${missing.length} answer${missing.length === 1 ? "" : "s"} needed` : "Continue to review"}
            </button>
          </div>
        </div>
      </div>
    )
  }

  /* §3B — structural edits go through an explicit action and an impact check.
     Nothing becomes active until the draft is published. */
  const ProfileEditModal = () => {
    const pb = currentPlaybook()
    if (!pb) return null
    const next: PlaybookProfile = { ...pb.profile }
    return <ProfileEditBody pb={pb} initial={next} onClose={() => setProfileEditOpen(false)}
      onApply={(applied) => {
        const changed = STRUCTURAL_PROFILE_FIELDS.filter((f) => applied[f] !== pb.profile[f])
        Object.assign(pb.profile, applied)
        changed.forEach((f) => logChange(pb, `Profile changed — ${PROFILE_FIELD_LABEL[f].toLowerCase()} set to ${applied[f]}.`))
        pb.profile.provisional = false
        setProfileEditOpen(false)
        flashSaving()
        render()
        toast(changed.length ? "Draft profile updated — active version is unchanged until you publish" : "No profile changes")
      }}
      onCreateNew={(applied) => {
        const fresh: PlaybookRecord = {
          id: uid("pb"), name: uniqueName(`${applied.documentType || "New"} Playbook`), description: "",
          status: "draft", scope: "mine", editedDaysAgo: 0, activeVersion: 0, history: [],
          profile: { ...applied, provisional: false, confirmed: true }, changeLog: [], tags: [],
          blocks: [makeEmptyBlock()],
        }
        st.playbooks.unshift(fresh)
        setProfileEditOpen(false)
        openEditor(fresh.id)
        toast("New Playbook created instead — the original profile is untouched")
      }} />
  }

  /* §9A — compatible Playbooks for a rule that sits outside this profile. */
  const CompatiblePlaybooksModal = () => {
    const pb = currentPlaybook()
    if (!pb || !compatibleFor) return null
    const block = pb.blocks.find((b) => b.id === compatibleFor)
    if (!block || !isInstruction(block)) return null
    const compatible = st.playbooks.filter((p) => p.id !== pb.id && matchRuleToProfile(block, p.profile).eligible)

    const moveTo = (target: PlaybookRecord) => {
      addInstructionToPlaybook(target, null, block.raw, block.applyTo, block.applyWhen, {
        court: block.court, legislation: block.legislation, origin: "typed",
        execType: block.execType, params: block.params, positions: block.positions,
        severity: block.severity, reason: block.reason, suggestedAction: block.suggestedAction,
      })
      setCompatibleFor(null)
      render()
      toast(`Rule also added to ${target.name}`)
    }

    return (
      <div className="pbf-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setCompatibleFor(null) }}>
        <div className="pbf-modal pbf-compatible-modal">
          <div className="pbf-modal-head-row">
            <h2>Compatible Playbooks</h2>
            <button className="pbf-icon-close" type="button" onClick={() => setCompatibleFor(null)}><IconClose /></button>
          </div>
          <p className="pbf-review-intro">Matched on legal domain, document type and jurisdiction — not on execution type, since one Playbook may hold several.</p>
          <div className="pbf-compat-list">
            {compatible.length ? compatible.map((p) => (
              <div className="pbf-compat-item" key={p.id}>
                <div className="pbf-compat-info">
                  <div className="pbf-compat-name">{p.name}</div>
                  <div className="pbf-compat-meta">{profileLine(p.profile)} · {ruleCount(p)} rules · {p.status === "active" ? `v${p.activeVersion}` : "Draft"}</div>
                </div>
                <button className="pbf-ii-btn pbf-ii-add" type="button" onClick={() => moveTo(p)}>Add here</button>
              </div>
            )) : <p className="pbf-panel-empty">No other Playbook profile matches this rule. Keep it here and expand the profile, or create a new Playbook.</p>}
          </div>
          <div className="pbf-modal-actions">
            <button className="pbf-hbtn" type="button" onClick={() => setCompatibleFor(null)}>Keep in current Playbook</button>
          </div>
        </div>
      </div>
    )
  }

  /* §12 — change history is still recorded (see logChange call sites) even
     though the surfacing button was removed from the header per feedback. */

  const PreviewModal = () => {
    if (!previewFor) return null
    const { pb, title } = previewFor
    const confirmedBlocks: { group: string | null; block: InstructionBlock }[] = []
    let currentGroup: string | null = null
    pb.blocks.forEach((b) => {
      if (b.type === "heading") { currentGroup = b.text || "Untitled section"; return }
      if (isInstruction(b) && b.state === "confirmed") confirmedBlocks.push({ group: currentGroup, block: b })
    })

    let lastGroup: string | null = "__none__"
    return (
      <div className="pbf-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setPreviewFor(null) }}>
        <div className="pbf-modal pbf-preview-modal">
          <div className="pbf-modal-head-row">
            <h2>{title}</h2>
            <button className="pbf-icon-close" type="button" onClick={() => setPreviewFor(null)}><IconClose /></button>
          </div>
          <div className="pbf-preview-body">
            {confirmedBlocks.length ? confirmedBlocks.map(({ group, block }) => {
              const showLabel = group !== lastGroup
              lastGroup = group
              return (
                <div key={block.id}>
                  {showLabel && <div className="pbf-pv-group-label">{group || "Ungrouped"}</div>}
                  <div className="pbf-pv-item">
                    {block.raw}
                    <div className="pbf-pv-tags">
                      <span className="pbf-pv-tag">{block.applyTo || "Any"}</span>
                      <span className="pbf-pv-tag">{block.applyWhen || "Any"}</span>
                      <span className="pbf-pv-tag">{block.importance || "Advisory only"}</span>
                    </div>
                  </div>
                </div>
              )
            }) : <p className="pbf-pv-empty">No confirmed instructions yet. Accept a rule in the editor to see it here.</p>}
          </div>
        </div>
      </div>
    )
  }

  const SopReviewOverlay = () => {
    const items = st.sopReviewItems || []
    return (
      <div className="pbf-composer-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSopReview() }}>
        <button className="pbf-composer-dismiss" type="button" title="Close" onClick={closeSopReview}><IconClose /></button>
        <div className="pbf-composer-panel pbf-sop-review-panel">
          <h2 className="pbf-composer-title">{items.length} instruction{items.length === 1 ? "" : "s"} extracted — review before adding</h2>
          <p className="pbf-review-intro">Each line has been matched to a Playbook. Add individually, or add everything LawVriksh is confident about.</p>
          <div className="pbf-sop-review-list">
            {items.map((item) => {
              const rec = recommend(st.playbooks, item.text)
              const dest = rec.candidates[0]
              item._rec = dest ? { pbId: dest.pb.id, section: rec.section } : null
              return (
                <div className={`pbf-sop-review-item ${item.added ? "added" : ""}`} key={item.id}>
                  <div className="pbf-sri-text">{item.text}</div>
                  <div className="pbf-sri-foot">
                    {dest ? (
                      <button type="button" className="pbf-sri-dest pbf-sri-dest-review" title={`Review ${dest.pb.name}`} onClick={() => openPreviewForPlaybook(dest.pb)}>
                        <span>→ {dest.pb.name}{rec.section ? ` / ${rec.section}` : ""}</span>
                        <IconEye />
                      </button>
                    ) : <span className="pbf-sri-dest no-match">No confident match — review manually</span>}
                    <div className="pbf-sri-actions">
                      <button className="pbf-ii-btn" onClick={() => { st.sopReviewItems = st.sopReviewItems.filter((i) => i.id !== item.id); render() }}>Discard</button>
                      <button className="pbf-ii-btn pbf-ii-add" disabled={!dest} onClick={() => {
                        if (!item._rec || item.added) return
                        const pb = st.playbooks.find((p) => p.id === item._rec!.pbId)
                        if (!pb) return
                        addInstructionToPlaybook(pb, item._rec.section, item.text, guessApplyTo(item.text.toLowerCase()), guessApplyWhen(item.text.toLowerCase()))
                        item.added = true
                        render()
                      }}>{item.added ? "Added" : "Add"}</button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          <div className="pbf-composer-actions">
            <button className="pbf-hbtn" type="button" onClick={closeSopReview}>Done</button>
            <button className="pbf-hbtn pbf-hbtn-primary" type="button" onClick={() => {
              let count = 0
              st.sopReviewItems.forEach((item) => {
                if (item.added || !item._rec) return
                const pb = st.playbooks.find((p) => p.id === item._rec!.pbId)
                if (!pb) return
                addInstructionToPlaybook(pb, item._rec.section, item.text, guessApplyTo(item.text.toLowerCase()), guessApplyWhen(item.text.toLowerCase()))
                item.added = true
                count++
              })
              render()
              toast(count ? `${count} instructions added to their recommended drafts` : "Nothing left to add")
            }}>Add all recommended</button>
          </div>
        </div>
      </div>
    )
  }

  /* ====================================================================== */

  const rq = st.reviewQueue

  return (
    <div className="playbook-feature">
      <div className="pbf-grain" />

      {st.view === "home" && HomeView()}
      {st.view === "composer" && ComposerView()}
      {st.view === "editor" && EditorView()}

      {createOpen && <CreateModal onCancel={() => { st.createModalFromComposerRaw = null; setCreateOpen(false) }} onCreate={confirmCreate} />}
      {importOpen && <ImportModal onClose={() => setImportOpen(false)} onExtracted={handleExtractedBatch} onToast={toast} />}
      {reviewOpen && ReviewModal()}
      {checkpointOpen && ProfileCheckpointModal()}
      {profileEditOpen && ProfileEditModal()}
      {compatibleFor && CompatiblePlaybooksModal()}
      {previewFor && PreviewModal()}
      {sopOpen && SopReviewOverlay()}

      {rq.items.length >= 2 && (
        <div className="pbf-review-queue-widget">
          <span className="pbf-rqw-label">Reviewing rule {rq.index + 1} of {rq.items.length}</span>
          <div className="pbf-rqw-actions">
            <button className="pbf-rqw-btn" type="button" disabled={rq.index <= 0} onClick={() => goToReviewQueueItem(rq.index - 1)}>← Previous</button>
            <button className="pbf-rqw-btn" type="button" disabled={rq.index >= rq.items.length - 1} onClick={() => goToReviewQueueItem(rq.index + 1)}>Next →</button>
            <button className="pbf-rqw-close" type="button" aria-label="Dismiss review" onClick={dismissReviewQueue}><IconClose /></button>
          </div>
        </div>
      )}

      {toastMsg && <div className="pbf-toast" key={toastMsg}>{toastMsg}</div>}
      <div className="pbf-sr-only" role="status" aria-live="polite">{live}</div>
    </div>
  )
}
