/* ==========================================================================
   LawVriksh Playbooks — data + engine, ported faithfully from the original
   dummy frontend (D:\Landing-page\playbook\app.js). Pure client-side,
   in-memory state, no backend. Everything is simulated.
   ========================================================================== */

import {
  buildQuestions,
  emptyPositions,
  inferControlType,
  inferParams,
  inferPositions,
  inferReason,
  inferSeverity,
  inferSuggestedAction,
  guessExecutionType,
  makeProfile,
  matchRuleToProfile,
  type ExecutionType,
  type PlaybookProfile,
  type RuleParams,
  type RulePositions,
  type RuleQuestion,
} from "./playbook-execution"

let uidCounter = 1
export function uid(prefix: string) {
  return `${prefix}_${uidCounter++}_${Math.random().toString(36).slice(2, 7)}`
}

export function relativeDate(daysAgo: number): string {
  if (daysAgo === 0) return "Today"
  if (daysAgo === 1) return "Yesterday"
  if (daysAgo < 7) return `${daysAgo} days ago`
  if (daysAgo < 14) return "1 week ago"
  if (daysAgo < 30) return `${Math.floor(daysAgo / 7)} weeks ago`
  const months = Math.floor(daysAgo / 30)
  return `${months} month${months > 1 ? "s" : ""} ago`
}

export function originLabel(origin: string): string {
  return ({
    seed: "Existing rule",
    typed: "Typed directly",
    imported: "Imported from a checklist",
    sop: "Imported from an SOP",
    template: "Started from a template",
    chamber: "From Chamber Library",
  } as Record<string, string>)[origin] || "Existing rule"
}

/* ---------------------------------------------------------------------- */
/* Types                                                                   */
/* ---------------------------------------------------------------------- */

export type BlockState = "empty" | "thinking" | "review" | "confirmed"
export type Lifecycle = "active" | "proposed" | "superseded" | "archived"
export type Origin = "seed" | "typed" | "imported" | "sop" | "template" | "chamber"
export type PlaybookStatus = "active" | "draft"
export type PlaybookScope = "mine" | "chamber"

export type HeadingBlock = { id: string; type: "heading"; text: string }

export type InstructionBlock = {
  id: string
  type: "instruction"
  state: BlockState
  raw: string
  applyTo: string | null
  applyWhen: string | null
  court: string
  legislation: string
  importance: string | null
  usedBy: string[]
  lifecycle: Lifecycle
  origin: Origin
  protectedRule: boolean
  conflict: { note: string } | null
  replaces: string | null
  supersededBy: string | null
  lastModifiedDaysAgo: number
  publishedVersion: number | null
  _metaExpanded?: boolean
  _execEditing?: boolean

  /* --- unified Playbook + Compliance structure (§4, §8.3–8.5) --- */
  /** Level 1: where LawVriksh runs this rule. */
  execType: ExecutionType
  /** Level 2: the execution-type-specific parameter bag. */
  params: RuleParams
  /** §5 — only used by execution types that define a legal position. */
  positions: RulePositions
  controlType: string
  severity: string
  reason: string
  suggestedAction: string
  replacementWording: string
  /** Level 3: asked one at a time, inside the rule block. */
  questions: RuleQuestion[]
  answeredQuestionIds: string[]
  /** true once the lawyer has (implicitly or explicitly) confirmed the type. */
  execConfirmed: boolean
}

export type PlaybookBlock = HeadingBlock | InstructionBlock

export type PlaybookRecord = {
  id: string
  name: string
  description: string
  status: PlaybookStatus
  scope: PlaybookScope
  editedDaysAgo: number
  activeVersion: number
  history: InstructionBlock[]
  tags: string[]
  blocks: PlaybookBlock[]
  /* §2 — the Playbook's own identity. Inferred, never a setup form. */
  profile: PlaybookProfile
  /** §12 — change history entries, newest first. */
  changeLog: ChangeEntry[]
}

export type ChangeEntry = { id: string; text: string; version: string; when: string; who: string }

export function logChange(pb: PlaybookRecord, text: string) {
  pb.changeLog.unshift({
    id: uid("chg"),
    text,
    version: `Draft v${pb.activeVersion + 1}`,
    when: "Just now",
    who: pb.profile.owner,
  })
}

export function isInstruction(b: PlaybookBlock): b is InstructionBlock {
  return b.type === "instruction"
}

/* ---------------------------------------------------------------------- */
/* Seed data                                                               */
/* ---------------------------------------------------------------------- */

type ConfirmedOpts = {
  legislation?: string
  lifecycle?: Lifecycle
  origin?: Origin
  protectedRule?: boolean
  conflict?: { note: string } | null
  replaces?: string | null
  supersededBy?: string | null
  lastModifiedDaysAgo?: number
  publishedVersion?: number | null
  execType?: ExecutionType
  params?: RuleParams
  positions?: Partial<RulePositions>
  severity?: string
  reason?: string
  suggestedAction?: string
  replacementWording?: string
  execConfirmed?: boolean
}

/** Derive the whole execution-side structure for a sentence in one call. */
export function deriveExecution(raw: string, opts: ConfirmedOpts = {}) {
  const execType = opts.execType || guessExecutionType(raw)
  const params = { ...inferParams(raw, execType), ...(opts.params || {}) }
  return {
    execType,
    params,
    positions: { ...inferPositions(raw, execType), ...(opts.positions || {}) },
    controlType: inferControlType(raw, execType),
    severity: opts.severity || inferSeverity(raw, execType),
    reason: opts.reason || inferReason(raw, execType, params),
    suggestedAction: opts.suggestedAction || inferSuggestedAction(raw, execType),
    replacementWording: opts.replacementWording || "",
  }
}

export function makeConfirmedBlock(
  raw: string,
  applyTo: string | null,
  applyWhen: string | null,
  court: string,
  importance: string,
  usedBy: string[],
  opts: ConfirmedOpts = {},
): InstructionBlock {
  const exec = deriveExecution(raw, opts)
  return {
    id: uid("blk"),
    type: "instruction",
    state: "confirmed",
    raw,
    applyTo,
    applyWhen,
    court: court || "Any",
    importance,
    usedBy,
    legislation: opts.legislation || "—",
    lifecycle: opts.lifecycle || "active",
    origin: opts.origin || "seed",
    protectedRule: !!opts.protectedRule,
    conflict: opts.conflict || null,
    replaces: opts.replaces || null,
    supersededBy: opts.supersededBy || null,
    lastModifiedDaysAgo: opts.lastModifiedDaysAgo != null ? opts.lastModifiedDaysAgo : 0,
    publishedVersion: opts.publishedVersion != null ? opts.publishedVersion : null,
    ...exec,
    questions: [],
    answeredQuestionIds: [],
    execConfirmed: opts.execConfirmed !== false,
  }
}

export function makeHeading(text: string): HeadingBlock {
  return { id: uid("blk"), type: "heading", text }
}

export function makeEmptyBlock(prefill?: string): InstructionBlock {
  return {
    id: uid("blk"),
    type: "instruction",
    state: "empty",
    raw: prefill || "",
    applyTo: null,
    applyWhen: null,
    court: "Any",
    legislation: "—",
    importance: null,
    usedBy: [],
    lifecycle: "active",
    origin: "typed",
    protectedRule: false,
    conflict: null,
    replaces: null,
    supersededBy: null,
    lastModifiedDaysAgo: 0,
    publishedVersion: null,
    execType: "Document Review",
    params: {},
    positions: emptyPositions(),
    controlType: "Advisory",
    severity: "Low",
    reason: "",
    suggestedAction: "",
    replacementWording: "",
    questions: [],
    answeredQuestionIds: [],
    execConfirmed: false,
  }
}

export function createSeedPlaybooks(): PlaybookRecord[] {
  return [
    /* ------------------------------------------------------------------
       §7 — one Playbook carrying five different execution types. This is
       the reference record for the whole unified model.
       ------------------------------------------------------------------ */
    {
      id: uid("pb"),
      name: "NDA Review Playbook",
      description: "Review and standardise NDA terms before signature.",
      status: "active",
      scope: "mine",
      editedDaysAgo: 3,
      activeVersion: 3,
      history: [],
      changeLog: [
        { id: uid("chg"), text: "Confidentiality duration changed from three years to two years.", version: "v1.3", when: "3 days ago", who: "Prabhjot Jaswal" },
        { id: uid("chg"), text: "Playbook published as Active v1.3.", version: "v1.3", when: "3 days ago", who: "Prabhjot Jaswal" },
        { id: uid("chg"), text: "Profile changed — jurisdiction set to India.", version: "v1.2", when: "2 weeks ago", who: "Prabhjot Jaswal" },
      ],
      profile: makeProfile({
        purpose: "Contract review", legalDomain: "Corporate / Commercial",
        documentType: "NDA", jurisdiction: "India", scope: "Personal",
      }),
      tags: ["nda", "confidentiality", "contract", "clause", "indemnity", "arbitration", "corporate", "non-disclosure"],
      blocks: [
        makeHeading("Clause positions"),
        makeConfirmedBlock(
          "The confidentiality period should not exceed three years.",
          "Any", "Any", "Any", "Advocate review required", ["Compliance"],
          {
            execType: "Document Review", lastModifiedDaysAgo: 3, publishedVersion: 3,
            params: { documentType: "NDA", clauseType: "Confidentiality duration", side: "Recipient", jurisdiction: "India", missingClause: "Flag as missing clause" },
            severity: "High",
            replacementWording: "…shall remain confidential for a period of two (2) years from the date of disclosure.",
          }),
        makeConfirmedBlock(
          "Flag unlimited liability in any NDA.",
          "Any", "Any", "Any", "Mandatory check", ["Compliance"],
          {
            execType: "Document Review", protectedRule: true, lastModifiedDaysAgo: 20, publishedVersion: 2,
            params: { documentType: "NDA", clauseType: "Limitation of liability", side: "Recipient", jurisdiction: "India" },
            severity: "Critical",
          }),
        makeHeading("Drafting standards"),
        makeConfirmedBlock(
          "Insert an arbitration clause with Bhopal as the seat.",
          "Any", "Any", "Any", "Mandatory check", ["Compliance"],
          {
            execType: "Drafting", lastModifiedDaysAgo: 3, publishedVersion: 3,
            params: { documentType: "NDA", clauseType: "Arbitration", side: "Any side", wordingMode: "Required wording", requiredElement: "Bhopal seat", insertAt: "Dispute resolution section", jurisdiction: "Madhya Pradesh" },
            severity: "High",
          }),
        makeHeading("Checks before signature"),
        makeConfirmedBlock(
          "Verify the legal names and registration numbers of all companies.",
          "Any", "Any", "Any", "Mandatory check", ["Compliance"],
          {
            execType: "Fact Verification", lastModifiedDaysAgo: 12, publishedVersion: 3,
            params: { factType: "Company name and registration number", requiredSource: "Incorporation document", verifyCondition: "Values must match across relevant documents", mismatchAction: "Send to Fact Verification", missingFact: "Flag as missing", corroboration: "Not required" },
            severity: "High",
          }),
        makeConfirmedBlock(
          "Obtain board authorisation before executing the agreement.",
          "Any", "Any", "Any", "Mandatory check", ["Compliance"],
          {
            execType: "Matter Management", lastModifiedDaysAgo: 12, publishedVersion: 3,
            params: { trigger: "Before execution", requiredAction: "obtain board authorisation", deadline: "Before execution", priority: "High", matterType: "Corporate transaction", completionEvidence: "Board resolution" },
            severity: "High",
          }),
      ],
    },
    {
      id: uid("pb"),
      name: "Civil Evidence Stage Practices",
      description: "Instructions that should apply while preparing civil matters for evidence hearings.",
      status: "active",
      scope: "mine",
      editedDaysAgo: 2,
      activeVersion: 3,
      history: [],
      changeLog: [{ id: uid("chg"), text: "Playbook published as Active v3.", version: "v3", when: "2 days ago", who: "Prabhjot Jaswal" }],
      profile: makeProfile({
        purpose: "Hearing preparation", legalDomain: "Civil / Property",
        documentType: "Any document", jurisdiction: "India", scope: "Personal",
      }),
      tags: ["civil", "evidence", "evidence stage", "document", "documents", "district court", "sale deed", "property"],
      blocks: [
        makeConfirmedBlock(
          "Whenever a civil matter reaches the evidence stage, verify that the original documents are available.",
          "Civil matters", "Evidence stage", "Any", "Mandatory check",
          ["Hearing Prep", "Compliance"],
          { legislation: "CPC", protectedRule: true, lastModifiedDaysAgo: 40, publishedVersion: 2, execType: "Hearing Preparation" }),
        makeConfirmedBlock(
          "Require the certified copy of the sale deed when the matter involves a property dispute.",
          "Civil matters", "Evidence stage", "Any", "Advocate review required",
          ["Compliance"],
          { legislation: "CPC", lastModifiedDaysAgo: 12, publishedVersion: 3, execType: "Hearing Preparation" }),
        makeHeading("Review instructions"),
        makeConfirmedBlock(
          "Always check that the previous court order has been reviewed before an argument hearing.",
          "Any", "Arguments", "Any", "Advocate review required",
          ["Hearing Prep", "Compliance"],
          {
            lastModifiedDaysAgo: 12, publishedVersion: 3, execType: "Hearing Preparation",
            conflict: { note: "Overlaps with a similar order-review rule in Arguments Hearing Checklist — worth aligning the wording." },
          }),
        makeConfirmedBlock(
          "Flag if witness list has not been updated within 3 days of the evidence date.",
          "Civil matters", "Evidence stage", "Any", "Advisory only",
          ["Hearing Prep"],
          { lastModifiedDaysAgo: 2, publishedVersion: 3, execType: "Hearing Preparation" }),
      ],
    },
    {
      id: uid("pb"),
      name: "Arguments Hearing Checklist",
      description: "Common-sense checks to run through before any final arguments hearing.",
      status: "draft",
      scope: "mine",
      editedDaysAgo: 1,
      activeVersion: 0,
      history: [],
      changeLog: [],
      /* Jurisdiction was never resolved — Review Playbook asks for it. */
      profile: makeProfile({
        purpose: "Hearing preparation", legalDomain: "Civil / Property",
        documentType: "Any document", jurisdiction: null, scope: "Personal", confirmed: false,
      }),
      tags: ["arguments", "argument", "final hearing", "written submissions", "paper-book", "paper book"],
      blocks: [
        makeConfirmedBlock(
          "Confirm that written submissions have been filed at least 2 days before final arguments.",
          "Any", "Arguments", "Any", "Mandatory check",
          ["Compliance"],
          { lifecycle: "proposed", origin: "seed", lastModifiedDaysAgo: 1, execType: "Hearing Preparation" }),
        makeConfirmedBlock(
          "Remind the team to carry the compiled paper-book to every arguments hearing.",
          "Any", "Arguments", "Any", "Advisory only",
          ["Hearing Prep"],
          { lifecycle: "proposed", origin: "seed", lastModifiedDaysAgo: 1, execType: "Hearing Preparation" }),
      ],
    },
    {
      id: uid("pb"),
      name: "Cheque Bounce (S.138 NI Act) SOP",
      description: "Standard operating instructions for cheque dishonour matters, from notice to trial.",
      status: "active",
      scope: "chamber",
      editedDaysAgo: 8,
      activeVersion: 2,
      history: [],
      changeLog: [{ id: uid("chg"), text: "Playbook published as Active v2.", version: "v2", when: "1 week ago", who: "Prabhjot Jaswal" }],
      profile: makeProfile({
        purpose: "Litigation practice", legalDomain: "Criminal",
        documentType: "Any document", jurisdiction: "Madhya Pradesh", scope: "Chamber",
      }),
      tags: ["cheque bounce", "cheque", "s.138", "138", "ni act", "notice", "criminal", "magistrate court", "complaint"],
      blocks: [
        makeHeading("Deadlines"),
        makeConfirmedBlock(
          "Ensure the legal demand notice is sent within 30 days of the cheque return memo.",
          "Criminal matters", "Every hearing", "Magistrate Court", "Mandatory check",
          ["Compliance"],
          { legislation: "NI Act", protectedRule: true, lastModifiedDaysAgo: 8, publishedVersion: 2 }),
        makeConfirmedBlock(
          "File the complaint within 30 days of the expiry of the notice period if payment is not received.",
          "Criminal matters", "Every hearing", "Magistrate Court", "Mandatory check",
          ["Compliance"],
          { legislation: "NI Act", lastModifiedDaysAgo: 8, publishedVersion: 2 }),
        makeHeading("Common mistakes"),
        makeConfirmedBlock(
          "Flag if the complainant's authorisation letter is missing for a company complainant.",
          "Criminal matters", "Evidence stage", "Magistrate Court", "Advisory only",
          ["Hearing Prep"],
          { legislation: "NI Act", lastModifiedDaysAgo: 8, publishedVersion: 2 }),
      ],
    },
    {
      id: uid("pb"),
      name: "Bail Application Practices",
      description: "",
      status: "draft",
      scope: "mine",
      editedDaysAgo: 21,
      activeVersion: 0,
      history: [],
      changeLog: [],
      /* Deliberately thin: purpose, document type and jurisdiction were never
         inferred, so Review Playbook must run the profile checkpoint first. */
      profile: { purpose: null, legalDomain: "Criminal", documentType: null, jurisdiction: null, scope: "Personal", owner: "Prabhjot Jaswal", provisional: true, confirmed: false },
      tags: ["bail", "criminal", "sessions court", "fir", "remand"],
      blocks: [
        makeConfirmedBlock(
          "Check that the FIR copy and remand order are attached before filing a bail application.",
          "Criminal matters", "Every hearing", "Sessions Court", "Mandatory check",
          ["Compliance"],
          { lifecycle: "proposed", origin: "seed", lastModifiedDaysAgo: 21 }),
      ],
    },
    {
      id: uid("pb"),
      name: "Consumer Forum Filing Standards",
      description: "Chamber-wide filing conventions for consumer protection complaints.",
      status: "active",
      scope: "chamber",
      editedDaysAgo: 5,
      activeVersion: 1,
      history: [],
      changeLog: [{ id: uid("chg"), text: "Playbook published as Active v1.", version: "v1", when: "5 days ago", who: "Prabhjot Jaswal" }],
      profile: makeProfile({
        purpose: "Compliance monitoring", legalDomain: "Consumer",
        documentType: "General contract review", jurisdiction: "India", scope: "Chamber",
      }),
      tags: ["consumer", "consumer forum", "complaint", "deficiency", "service"],
      blocks: [
        makeConfirmedBlock(
          "Require proof of purchase or the service agreement before drafting a consumer complaint.",
          "Civil matters", "Every hearing", "Consumer Forum", "Mandatory check",
          ["Compliance"],
          { legislation: "Consumer Protection Act", lastModifiedDaysAgo: 5, publishedVersion: 1 }),
        makeConfirmedBlock(
          "Remind the team to compute the limitation period from the date of deficiency, not the date of purchase.",
          "Civil matters", "Every hearing", "Consumer Forum", "Advisory only",
          ["Hearing Prep"],
          { legislation: "Consumer Protection Act", lastModifiedDaysAgo: 5, publishedVersion: 1 }),
      ],
    },
  ]
}

/* Rule-writing skeletons — not pre-approved legal conclusions.
   One template creates exactly one proposed atomic rule. */
export type TemplateIcon = "doc" | "clock" | "review" | "checklist" | "warn" | "bulb"
export type TemplateColor = "blue" | "amber" | "orange" | "red" | "green"
export type PlaybookTemplate = {
  label: string
  icon: TemplateIcon
  color: TemplateColor
  text: string
  importance: string
  usedBy: string[]
}

export const TEMPLATES: PlaybookTemplate[] = [
  { label: "Required document", icon: "doc", color: "blue",
    text: "Ensure [document] is available as [original/certified copy] for [matter type] during [stage].",
    importance: "Mandatory check", usedBy: ["Hearing Prep", "Compliance"] },
  { label: "Deadline", icon: "clock", color: "amber",
    text: "Complete [action] at least [number] days before [stage/hearing].",
    importance: "Mandatory check", usedBy: ["Compliance"] },
  { label: "Advocate review", icon: "review", color: "orange",
    text: "An advocate must review [order/document] before [stage].",
    importance: "Advocate review required", usedBy: ["Hearing Prep", "Compliance"] },
  { label: "Content check", icon: "checklist", color: "green",
    text: "Confirm that [document] contains [required information].",
    importance: "Mandatory check", usedBy: ["Compliance"] },
  { label: "Common mistake", icon: "warn", color: "red",
    text: "Warn when [known preparation problem] is detected.",
    importance: "Advisory only", usedBy: ["Hearing Prep"] },
  { label: "Advisory instruction", icon: "bulb", color: "green",
    text: "Consider [preparation action] when [situation] applies.",
    importance: "Advisory only", usedBy: ["Hearing Prep"] },
]

export const EXTRACTED_FROM_UPLOAD = [
  "Verify vakalatnama is filed for every new party before the first hearing.",
  "Check that court fees have been paid and the receipt is scanned into the file.",
  "Confirm the cause list has been checked the evening before each hearing.",
  "Ensure affidavits are notarised before submission.",
  "Flag if the opposing counsel has not been served the latest application.",
  "Require the index and pagination to be updated before filing any bundle.",
  "Remind the team to collect certified copies within 7 days of an order.",
  "Check that limitation has been calculated correctly before filing an appeal.",
  "Ensure client has signed the authorisation for e-filing.",
  "Verify that annexures referenced in the petition are actually attached.",
  "Flag if a stay application is pending without a listed date.",
  "Confirm translation is attached for any vernacular document relied upon.",
]

export const CHAMBER_PLAYBOOKS = [
  { name: "Consumer Forum Filing Standards", count: 9 },
  { name: "Arbitration Reference Practices", count: 14 },
  { name: "Writ Petition Drafting Norms", count: 6 },
]

/* ---------------------------------------------------------------------- */
/* Derived helpers                                                         */
/* ---------------------------------------------------------------------- */

export function ruleCount(pb: PlaybookRecord): number {
  return pb.blocks.filter((b) => isInstruction(b) && b.state === "confirmed").length
}

export function matchesSearch(pb: PlaybookRecord, q: string): boolean {
  if (!q) return true
  const query = q.toLowerCase()
  if (pb.name.toLowerCase().includes(query)) return true
  if (pb.description.toLowerCase().includes(query)) return true
  if (pb.tags.some((t) => t.toLowerCase().includes(query))) return true
  return pb.blocks.some((b) => isInstruction(b) && !!b.raw && b.raw.toLowerCase().includes(query))
}

export function ensureTrailingEmptyBlock(pb: PlaybookRecord) {
  const last = pb.blocks[pb.blocks.length - 1]
  if (!last || !isInstruction(last) || last.state !== "empty") {
    pb.blocks.push(makeEmptyBlock())
  }
}

/* The Playbook's own coverage — the applicability its existing rules already
   share. Used as the fallback whenever the sentence itself is not specific. */
export function playbookCoverage(pb: PlaybookRecord) {
  const rules = pb.blocks.filter((b): b is InstructionBlock => isInstruction(b) && b.state === "confirmed")
  const commonest = (key: "applyTo" | "applyWhen" | "court" | "legislation", ignore: string) => {
    const counts: Record<string, number> = {}
    rules.forEach((r) => {
      const v = r[key]
      if (!v || v === ignore) return
      counts[v] = (counts[v] || 0) + 1
    })
    const best = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0]
    return best || ignore
  }
  return {
    applyTo: commonest("applyTo", "Any"),
    applyWhen: commonest("applyWhen", "Any"),
    court: commonest("court", "Any"),
    legislation: commonest("legislation", "—"),
  }
}

/* Fill in every applicability parameter without asking — the sentence wins,
   the Playbook's coverage fills the gaps. Mirrors the home composer. */
export function autoStructure(block: InstructionBlock, pb: PlaybookRecord) {
  const rawLower = block.raw.toLowerCase()
  const cover = playbookCoverage(pb)

  /* §8.5 Level 1 + 2 — suggest the execution type first, then fill only the
     parameters that type actually uses. Level 3 questions come from whatever
     could not be inferred. */
  const exec = deriveExecution(block.raw)
  Object.assign(block, exec)
  block.execConfirmed = false
  block.questions = buildQuestions(block.raw, exec.execType, exec.params, pb.profile)
  block.answeredQuestionIds = []

  const guessed = {
    applyTo: guessApplyTo(rawLower),
    applyWhen: guessApplyWhen(rawLower),
    court: guessCourt(rawLower),
    legislation: guessLegislation(rawLower),
  }
  block.applyTo = guessed.applyTo === "Any" ? cover.applyTo : guessed.applyTo
  block.applyWhen = guessed.applyWhen === "Any" ? cover.applyWhen : guessed.applyWhen
  block.court = guessed.court === "Any" ? cover.court : guessed.court
  block.legislation = guessed.legislation === "—" ? cover.legislation : guessed.legislation

  const importances = ["Advocate review required", "Mandatory check", "Advisory only"]
  block.importance = importances[Math.floor(Math.random() * importances.length)]
  const usedByOptions = [["Hearing Prep", "Compliance"], ["Compliance"], ["Hearing Prep"]]
  block.usedBy = usedByOptions[Math.floor(Math.random() * usedByOptions.length)]
}

export function hasUnfilledPlaceholder(block: PlaybookBlock): boolean {
  return isInstruction(block) && block.state === "confirmed" && /\[[^\]]*\]/.test(block.raw || "")
}

export function computeReview(pb: PlaybookRecord, importedQueueLength: number) {
  const instr = pb.blocks.filter(isInstruction)
  const incomplete = instr
    .filter((b) => (["empty", "thinking", "review"].includes(b.state) && b.raw) || hasUnfilledPlaceholder(b))
    .map((b) => b.id)
  const conflicts = instr.filter((b) => b.state === "confirmed" && b.conflict).map((b) => b.id)
  const missingApplicability = instr.filter((b) => b.state === "confirmed" && b.applyTo === "Select manually").map((b) => b.id)
  const proposed = instr.filter((b) => b.state === "confirmed" && b.lifecycle === "proposed")
  /* §8.5 Level 3 — rules still holding an unanswered question. */
  const openQuestions = instr
    .filter((b) => b.state === "confirmed" && b.questions.some((q) => !b.answeredQuestionIds.includes(q.id)))
    .map((b) => b.id)
  /* §8.4 — rules whose parameters do not fit this Playbook's profile. */
  const offProfile = instr
    .filter((b) => b.state === "confirmed" && !matchRuleToProfile(b, pb.profile).eligible)
    .map((b) => b.id)
  return {
    incomplete, conflicts, missingApplicability,
    unconfirmedImports: importedQueueLength, proposed, openQuestions, offProfile,
  }
}

/** §9 — the shape the matching engine needs from a rule. */
export function ruleSources(pb: PlaybookRecord) {
  return pb.blocks
    .filter((b): b is InstructionBlock => isInstruction(b) && b.state === "confirmed")
    .map((b) => ({ raw: b.raw, execType: b.execType, params: b.params }))
}

export function executionBreakdown(pb: PlaybookRecord): { type: string; count: number }[] {
  const counts = new Map<string, number>()
  pb.blocks.forEach((b) => {
    if (!isInstruction(b) || b.state !== "confirmed") return
    counts.set(b.execType, (counts.get(b.execType) || 0) + 1)
  })
  return [...counts.entries()].map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count)
}

export function hashNum(str: string, min: number, max: number): number {
  let h = 0
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0
  return min + (h % (max - min + 1))
}

export function computeImpact(pb: PlaybookRecord, proposed: InstructionBlock[]): string[] {
  const replaced = proposed.filter((b) => b.replaces)
  const matterTypes = [...new Set(proposed.map((b) => b.applyTo).filter((t): t is string => !!t && t !== "Any"))]
  const hearings = hashNum(pb.id + "h", 6, 22)
  const matters = hashNum(pb.id + "m", 1, 6)
  const bullets = [`${proposed.length} new rule${proposed.length === 1 ? "" : "s"} will become active.`]
  if (replaced.length) bullets.push(`${replaced.length} existing rule${replaced.length === 1 ? "" : "s"} will be replaced.`)
  if (matterTypes.length) bullets.push(`${matterTypes.join(" and ")} matters will be affected.`)
  bullets.push(`${hearings} upcoming hearings may use the updated rules.`)
  bullets.push(`${matters} matter${matters === 1 ? "" : "s"} may receive additional preparation requirements.`)
  bullets.push(`Existing assessments remain unchanged until the new version is published and reapplied.`)
  return bullets
}

export function getVersionInfo(pb: PlaybookRecord) {
  const hasPending = pb.blocks.some((b) => isInstruction(b) && b.lifecycle === "proposed")
  return {
    activeLabel: pb.activeVersion > 0 ? `Active version: v${pb.activeVersion}` : "Not yet published",
    draftLabel: pb.activeVersion === 0 ? "Editing: Draft v1.0" : `Editing: Draft v${pb.activeVersion + 1}`,
    hasPending,
  }
}

export function findReplaceCandidate(pb: PlaybookRecord, sentence: string): InstructionBlock | null {
  const words = sentence.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 4)
  let best: InstructionBlock | null = null
  let bestScore = 0
  pb.blocks.forEach((b) => {
    if (!isInstruction(b) || b.lifecycle !== "active") return
    const braw = b.raw.toLowerCase()
    let score = 0
    words.forEach((w) => { if (braw.includes(w)) score++ })
    if (score > bestScore) { bestScore = score; best = b }
  })
  return bestScore >= 3 ? best : null
}

export function archiveBlock(pb: PlaybookRecord, blockId: string) {
  const idx = pb.blocks.findIndex((b) => b.id === blockId)
  if (idx === -1) return
  const block = pb.blocks[idx]
  if (!isInstruction(block)) return
  block.lifecycle = "archived"
  pb.history.unshift(block)
  pb.blocks.splice(idx, 1)
  ensureTrailingEmptyBlock(pb)
}

export function publishPlaybook(pb: PlaybookRecord) {
  const nextVersion = pb.activeVersion + 1
  pb.blocks.forEach((b) => {
    if (!isInstruction(b) || b.lifecycle !== "proposed") return
    if (b.replaces) {
      const oldIdx = pb.blocks.findIndex((x) => x.id === b.replaces)
      if (oldIdx !== -1) {
        const old = pb.blocks[oldIdx]
        if (isInstruction(old)) {
          old.lifecycle = "superseded"
          old.supersededBy = b.id
          pb.history.unshift(old)
        }
      }
    }
    b.lifecycle = "active"
    b.publishedVersion = nextVersion
  })
  pb.blocks = pb.blocks.filter((b) => !isInstruction(b) || b.lifecycle !== "superseded")
  pb.activeVersion = nextVersion
  pb.status = "active"
  /* §3B — draft profile changes only become active on publish. */
  pb.profile.provisional = false
  pb.profile.confirmed = true
  pb.changeLog.unshift({
    id: uid("chg"), text: `Playbook published as Active v${nextVersion}.`,
    version: `v${nextVersion}`, when: "Just now", who: pb.profile.owner,
  })
}

export function addInstructionToPlaybook(
  pb: PlaybookRecord,
  section: string | null,
  raw: string,
  applyTo: string | null,
  applyWhen: string | null,
  opts: {
    court?: string; legislation?: string; origin?: Origin; replaces?: string | null
    execType?: ExecutionType; params?: RuleParams; positions?: Partial<RulePositions>
    severity?: string; reason?: string; suggestedAction?: string
    questions?: RuleQuestion[]; answeredQuestionIds?: string[]; importance?: string
  } = {},
): InstructionBlock {
  const importances = ["Advocate review required", "Mandatory check", "Advisory only"]
  const importance = opts.importance || importances[Math.floor(Math.random() * importances.length)]
  const usedByOptions = [["Hearing Prep", "Compliance"], ["Compliance"], ["Hearing Prep"]]
  const usedBy = usedByOptions[Math.floor(Math.random() * usedByOptions.length)]
  const block = makeConfirmedBlock(raw, applyTo, applyWhen, opts.court || "Any", importance, usedBy, {
    legislation: opts.legislation || "—",
    lifecycle: "proposed",
    origin: opts.origin || "typed",
    replaces: opts.replaces || null,
    lastModifiedDaysAgo: 0,
    execType: opts.execType,
    params: opts.params,
    positions: opts.positions,
    severity: opts.severity,
    reason: opts.reason,
    suggestedAction: opts.suggestedAction,
  })
  block.questions = opts.questions || []
  block.answeredQuestionIds = opts.answeredQuestionIds || []
  if (opts.replaces) {
    const oldBlock = pb.blocks.find((b) => b.id === opts.replaces)
    if (oldBlock) block.conflict = null // an intentional replace is not a conflict
  }

  if (section) {
    let headingIdx = pb.blocks.findIndex((b) => b.type === "heading" && b.text === section)
    if (headingIdx === -1) {
      pb.blocks.unshift(makeHeading(section))
      headingIdx = 0
    }
    let insertAt = headingIdx + 1
    while (insertAt < pb.blocks.length && isInstruction(pb.blocks[insertAt])) insertAt++
    pb.blocks.splice(insertAt, 0, block)
  } else {
    const trailing = pb.blocks[pb.blocks.length - 1]
    if (trailing && isInstruction(trailing) && trailing.state === "empty") {
      pb.blocks.splice(pb.blocks.length - 1, 0, block)
    } else {
      pb.blocks.push(block)
    }
  }
  ensureTrailingEmptyBlock(pb)
  pb.editedDaysAgo = 0
  logChange(pb, `Rule added — “${raw.length > 60 ? raw.slice(0, 60) + "…" : raw}”`)
  return block
}

/* ---------------------------------------------------------------------- */
/* Recommendation engine (dummy keyword match — not real NLP)              */
/* ---------------------------------------------------------------------- */

const SECTION_KEYWORDS = [
  { section: "Required documents", words: ["document", "copy", "proof", "attach", "vakalatnama", "receipt", "annexure"] },
  { section: "Deadlines", words: ["day", "days", "notice", "deadline", "limitation", "within", "expiry", "30 days"] },
  { section: "Review instructions", words: ["review", "previous order", "check that", "confirm"] },
  { section: "Common mistakes", words: ["flag", "mistake", "missing", "forgot"] },
]

export function guessSection(rawLower: string): string | null {
  for (const s of SECTION_KEYWORDS) {
    if (s.words.some((w) => rawLower.includes(w))) return s.section
  }
  return null
}

export type ScoredMatch = { pb: PlaybookRecord; score: number; matchedTags: string[] }

export function scorePlaybook(pb: PlaybookRecord, rawLower: string): ScoredMatch {
  let score = 0
  const matchedTags: string[] = []
  pb.tags.forEach((t) => {
    if (rawLower.includes(t)) { score += 2; matchedTags.push(t) }
  })
  const words = rawLower.split(/[^a-z0-9.]+/).filter((w) => w.length > 4)
  pb.blocks.filter((b) => isInstruction(b) && b.state === "confirmed").forEach((b) => {
    const braw = (b as InstructionBlock).raw.toLowerCase()
    words.forEach((w) => { if (braw.includes(w)) score += 1 })
  })
  return { pb, score, matchedTags }
}

export function whyText(match: { matchedTags: string[] }): string {
  if (match.matchedTags.length) {
    const tags = match.matchedTags.slice(0, 2).join(" and ")
    return `This Playbook already contains rules involving ${tags}.`
  }
  return `This Playbook already contains related instructions.`
}

export type Recommendation = { confidence: "none" | "low" | "medium" | "high"; candidates: ScoredMatch[]; section: string | null }

export function recommend(playbooks: PlaybookRecord[], rawText: string): Recommendation {
  const rawLower = rawText.toLowerCase()
  const scored = playbooks
    .map((pb) => scorePlaybook(pb, rawLower))
    .filter((m) => m.score > 0)
    .sort((a, b) => b.score - a.score)

  const section = guessSection(rawLower)

  if (!scored.length) return { confidence: "none", candidates: [], section }
  if (scored.length === 1 && scored[0].score < 4) return { confidence: "low", candidates: scored.slice(0, 1), section }
  if (scored.length === 1 || (scored[0].score - (scored[1]?.score || 0) >= 3)) {
    return { confidence: "high", candidates: scored.slice(0, 1), section }
  }
  return { confidence: "medium", candidates: scored.slice(0, 3), section }
}

export function hasWord(rawLower: string, word: string): boolean {
  return new RegExp(`\\b${word}\\b`).test(rawLower)
}
export function guessApplyTo(rawLower: string): string {
  if (rawLower.includes("civil") || rawLower.includes("evidence") || rawLower.includes("consumer") || rawLower.includes("property")) return "Civil matters"
  if (rawLower.includes("criminal") || hasWord(rawLower, "bail") || rawLower.includes("cheque") || hasWord(rawLower, "fir")) return "Criminal matters"
  return "Any"
}
export function guessApplyWhen(rawLower: string): string {
  if (rawLower.includes("evidence")) return "Evidence stage"
  if (rawLower.includes("argument")) return "Arguments"
  if (rawLower.includes("bail")) return "Every hearing"
  return "Any"
}
export function guessCourt(rawLower: string): string {
  if (rawLower.includes("magistrate")) return "Magistrate Court"
  if (rawLower.includes("sessions")) return "Sessions Court"
  if (rawLower.includes("consumer")) return "Consumer Forum"
  if (rawLower.includes("district")) return "District Court"
  if (rawLower.includes("high court")) return "High Court"
  return "Any"
}
export function guessLegislation(rawLower: string): string {
  if (rawLower.includes("cheque") || rawLower.includes("138") || rawLower.includes("ni act")) return "NI Act"
  if (rawLower.includes("consumer")) return "Consumer Protection Act"
  if (rawLower.includes("crpc") || hasWord(rawLower, "bail") || hasWord(rawLower, "fir")) return "CrPC"
  if (rawLower.includes("evidence") || hasWord(rawLower, "witness")) return "Evidence Act"
  if (rawLower.includes("limitation")) return "Limitation Act"
  if (rawLower.includes("civil") || rawLower.includes("property") || rawLower.includes("sale deed")) return "CPC"
  return "—"
}

/* ---------------------------------------------------------------------- */
/* Inline token options                                                    */
/* ---------------------------------------------------------------------- */

const APPLY_TO_TOKEN_OPTIONS = ["Civil matters", "Criminal matters", "Any"]
const HEARING_STAGE_TOKEN_OPTIONS = ["Evidence stage", "Arguments", "Every hearing", "Interim/Miscellaneous", "Final hearing"]
const COURT_TOKEN_OPTIONS = ["Any", "District Court", "Magistrate Court", "Sessions Court", "Consumer Forum", "High Court"]
const LEGISLATION_TOKEN_OPTIONS = ["—", "CPC", "CrPC", "NI Act", "Evidence Act", "Consumer Protection Act", "Limitation Act"]

export type TokenKey =
  | "matterType" | "applyTo"
  | "hearingStage" | "applyWhen"
  | "courtForum" | "court"
  | "codeLegislation" | "legislation"

export const TOKEN_OPTIONS_BY_KEY: Record<TokenKey, string[]> = {
  matterType: APPLY_TO_TOKEN_OPTIONS, applyTo: APPLY_TO_TOKEN_OPTIONS,
  hearingStage: HEARING_STAGE_TOKEN_OPTIONS, applyWhen: HEARING_STAGE_TOKEN_OPTIONS,
  courtForum: COURT_TOKEN_OPTIONS, court: COURT_TOKEN_OPTIONS,
  codeLegislation: LEGISLATION_TOKEN_OPTIONS, legislation: LEGISLATION_TOKEN_OPTIONS,
}

const TOKEN_PLACEHOLDER: Record<TokenKey, string> = {
  matterType: "select matter type", applyTo: "select matter type",
  hearingStage: "select hearing stage", applyWhen: "select hearing stage",
  courtForum: "select court/forum", court: "select court/forum",
  codeLegislation: "select code/legislation", legislation: "select code/legislation",
}

const TOKEN_ANY_NOUN: Partial<Record<TokenKey, string>> = {
  matterType: "Any matter", applyTo: "Any matter",
  hearingStage: "Any stage", applyWhen: "Any stage",
  courtForum: "Any court", court: "Any court",
}

export function tokenDisplayText(key: TokenKey, value: string | null | undefined): { text: string; empty: boolean } {
  if (value === null || value === undefined || value === "") return { text: TOKEN_PLACEHOLDER[key] || "select value", empty: true }
  if (value === "Any") return { text: TOKEN_ANY_NOUN[key] || "Any", empty: false }
  if (value === "—") return { text: "no specific code", empty: false }
  return { text: value, empty: false }
}

/* Naive sentence splitter — turns one dictated instruction into N atomic rules. */
export function splitIntoRules(raw: string): string[] {
  const text = raw.trim()
  let parts = text.split(/\s*;\s*/).flatMap((seg) =>
    seg.split(/(?<=[a-z0-9])\.\s+(?=[A-Z])/)
  ).flatMap((seg) => {
    // only split on " and " when both halves read like independent clauses
    const bits = seg.split(/\s+and\s+(?=[a-z][^,]{15,})/i)
    return bits.length > 1 ? bits : [seg]
  }).map((s) => s.trim()).filter(Boolean)

  parts = parts.slice(0, 5).map((s) => {
    let out = s.replace(/[,;]+$/, "").trim()
    out = out.charAt(0).toUpperCase() + out.slice(1)
    if (!/[.!?]$/.test(out)) out += "."
    return out
  })
  return parts.length ? parts : [text]
}

/* Demo fillers, chosen so a short instruction still produces rules with three
   different execution types — the composer is where that difference shows. */
export const RULE_FILLERS = [
  () => "Verify the legal names and registration numbers of all parties.",
  () => "Escalate indemnity obligations above 10 lakh before execution.",
]

/* ---------------------------------------------------------------------- */
/* Sidebar projection (used by the app's global sidebar)                   */
/* ---------------------------------------------------------------------- */

export type SidebarPlaybook = { id: string; title: string; meta: string; needsAttention?: string }

export function getConflictNote(pb: PlaybookRecord): string | undefined {
  const flagged = pb.blocks.find((b): b is InstructionBlock => isInstruction(b) && !!b.conflict)
  return flagged?.conflict?.note
}

export function toSidebarShape(pb: PlaybookRecord): SidebarPlaybook {
  const count = ruleCount(pb)
  return {
    id: pb.id,
    title: pb.name,
    meta: `${count} rule${count === 1 ? "" : "s"} · ${pb.profile.documentType || pb.profile.legalDomain || (pb.scope === "mine" ? "Personal" : "Chamber")}`,
    needsAttention: getConflictNote(pb),
  }
}

/* One shared in-memory store so the Playbooks page and the global sidebar
   read the same records — edits in the editor show up in the sidebar. */
let sharedPlaybooks: PlaybookRecord[] | null = null
export function getPlaybookStore(): PlaybookRecord[] {
  if (!sharedPlaybooks) sharedPlaybooks = createSeedPlaybooks()
  return sharedPlaybooks
}

export function getRecentPlaybooksForSidebar(count = 4): SidebarPlaybook[] {
  return getPlaybookStore().filter((pb) => pb.scope === "mine").slice()
    .sort((a, b) => a.editedDaysAgo - b.editedDaysAgo).slice(0, count).map(toSidebarShape)
}
export function getPersonalPlaybooksForSidebar(): SidebarPlaybook[] {
  return getPlaybookStore().filter((pb) => pb.scope === "mine").map(toSidebarShape)
}
export function getChamberPlaybooksForSidebar(): SidebarPlaybook[] {
  return getPlaybookStore().filter((pb) => pb.scope === "chamber").map(toSidebarShape)
}
export function getAttentionPlaybooksForSidebar(): SidebarPlaybook[] {
  return getPlaybookStore().filter((pb) => pb.status === "draft" || getConflictNote(pb)).map((pb) => ({
    ...toSidebarShape(pb),
    needsAttention: getConflictNote(pb) || "Draft — not yet published",
  }))
}
