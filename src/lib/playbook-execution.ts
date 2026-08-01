/* ==========================================================================
   Execution types, per-type rule parameters and Playbook profiles.

   Implements the "Finalized Proposal: Unified Playbook + Compliance" logic:
     §4/§8.3  — common rule fields + execution type as the first decision
     §8.4     — execution-specific parameter sets
     §8.5     — progressive disclosure (L1 execution type, L2 essentials,
                L3 one question at a time)
     §2/§3A/§3B — Playbook profile: inference, checkpoint, controlled edits
     §9/§9A/§9B — deterministic profile matching

   Everything is simulated client-side. The "inference" is deterministic
   keyword matching, not NLP — it just has to behave believably.
   ========================================================================== */

/* ---------------------------------------------------------------------- */
/* Execution types                                                         */
/* ---------------------------------------------------------------------- */

export type ExecutionType =
  | "Document Review"
  | "Hearing Preparation"
  | "Drafting"
  | "Fact Verification"
  | "Matter Management"

export const EXECUTION_TYPES: ExecutionType[] = [
  "Document Review",
  "Hearing Preparation",
  "Drafting",
  "Fact Verification",
  "Matter Management",
]

/* Short "where does this run" blurb, shown under the pill row. */
export const EXECUTION_BLURB: Record<ExecutionType, string> = {
  "Document Review": "Applied while reviewing clauses in a document; produces compliance findings.",
  "Hearing Preparation": "Applied when preparing a matter for a listed hearing.",
  "Drafting": "Applied while LawVriksh writes or edits a draft.",
  "Fact Verification": "Applied when checking names, dates, numbers and entities.",
  "Matter Management": "Applied inside a matter as an operational requirement or task.",
}

export const EXECUTION_SLUG: Record<ExecutionType, string> = {
  "Document Review": "docreview",
  "Hearing Preparation": "hearing",
  "Drafting": "drafting",
  "Fact Verification": "facts",
  "Matter Management": "matter",
}

/* ---------------------------------------------------------------------- */
/* Option vocabularies                                                     */
/* ---------------------------------------------------------------------- */

export const DOCUMENT_TYPES = ["NDA", "Service agreement", "Employment agreement", "Share purchase agreement", "Lease deed", "General contract review", "Any document"]
export const CLAUSE_TYPES = ["Confidentiality", "Confidentiality duration", "Limitation of liability", "Indemnity", "Arbitration", "Termination", "Non-compete", "Governing law", "Payment terms"]
export const SIDES = ["Recipient", "Disclosing party", "Buyer", "Seller", "Employer", "Employee", "Plaintiff", "Defendant", "Any side"]
export const JURISDICTIONS = ["India", "Delhi", "Madhya Pradesh", "Maharashtra", "District Court", "High Court", "General / Not restricted"]
export const LEGAL_DOMAINS = ["Corporate / Commercial", "Civil / Property", "Criminal", "Employment / Labour", "Consumer", "Arbitration", "General"]
export const PURPOSES = ["Contract review", "Contract drafting", "Hearing preparation", "Litigation practice", "Compliance monitoring", "Matter management"]
export const SCOPES = ["Personal", "Chamber"]

export const MATTER_TYPES = ["Civil matters", "Criminal matters", "Corporate transaction", "Consumer matters", "Any matter"]
export const HEARING_STAGES = ["Evidence stage", "Arguments", "Final Arguments", "Every hearing", "Interim/Miscellaneous", "First hearing"]
export const COURT_FORUMS = ["District Court", "Magistrate Court", "Sessions Court", "Consumer Forum", "High Court", "Any court"]
export const PREPARATION_TYPES = ["Required document", "Review instruction", "Court-directed action", "Checklist item", "Common-mistake warning"]
export const REQUIREMENT_LEVELS = ["Mandatory", "Lawyer review required", "Advisory"]
export const CONTROL_TYPES = ["Content check", "Required document", "Deadline", "Review confirmation", "Task", "Warning", "Advisory"]
export const SEVERITIES = ["Critical", "High", "Medium", "Low", "Advisory"]

export const TRIGGERS = ["Before execution", "On filing", "On receipt of notice", "When a new party is added", "Before the next hearing", "On matter creation"]
export const MM_ACTIONS = ["Obtain board authorisation", "Collect signed authorisation", "File the complaint", "Serve the legal notice", "Update the witness list", "Collect certified copies"]
export const DEADLINES = ["Same day", "Within 3 days", "Within 7 days", "Within 30 days", "Before the next hearing", "Before execution"]
export const PRIORITIES = ["Critical", "High", "Medium", "Low"]

export const FACT_TYPES = ["Company name and registration number", "Party name", "Date", "Monetary amount", "Address", "Cheque number", "Court case number"]
export const SOURCE_TYPES = ["Incorporation document", "Government registry", "Any verified document", "Client-provided document", "Court record", "Bank record"]
export const VERIFY_CONDITIONS = ["Values must match across relevant documents", "Value must exist in the source", "Format must be valid", "Date must fall within limitation"]
export const MISMATCH_ACTIONS = ["Send to Fact Verification", "Flag for lawyer review", "Block the draft", "Raise a warning only"]

export const WORDING_MODES = ["Required wording", "Preferred wording", "Fallback wording", "Prohibited wording"]
export const INSERT_LOCATIONS = ["End of the agreement", "Dispute resolution section", "Definitions section", "Schedule", "Wherever the clause is missing"]

/* ---------------------------------------------------------------------- */
/* Per-execution-type parameter schema (§8.4 + §8.5 Level 2)               */
/* ---------------------------------------------------------------------- */

export type ParamSpec = {
  key: string
  label: string
  options: string[]
  /** free text instead of a fixed list */
  free?: boolean
  placeholder: string
  /** shown inline at Level 2 — everything else lives under Details */
  essential?: boolean
  /** Level 3 asks for this one when it could not be inferred */
  required?: boolean
}

type SummarySeg = { t: "text"; v: string } | { t: "param"; key: string }

export type ExecutionSchema = {
  /** the concise, clickable Level-2 summary line */
  summary: SummarySeg[]
  params: ParamSpec[]
  /** preferred / fallback / deviation / redline row applies to this type */
  positions: boolean
  positionLabel?: string
}

const P = (key: string, label: string, options: string[], placeholder: string, extra: Partial<ParamSpec> = {}): ParamSpec =>
  ({ key, label, options, placeholder, ...extra })

export const EXECUTION_SCHEMA: Record<ExecutionType, ExecutionSchema> = {
  "Document Review": {
    summary: [
      { t: "text", v: "For " }, { t: "param", key: "documentType" },
      { t: "text", v: ", review the " }, { t: "param", key: "clauseType" },
      { t: "text", v: " clause when representing " }, { t: "param", key: "side" },
      { t: "text", v: "." },
    ],
    positions: true,
    positionLabel: "Position",
    params: [
      P("documentType", "Document type", DOCUMENT_TYPES, "select document type", { essential: true }),
      P("clauseType", "Clause type", CLAUSE_TYPES, "select clause type", { essential: true, required: true }),
      P("side", "Represented side", SIDES, "select represented side", { essential: true }),
      P("jurisdiction", "Jurisdiction", JURISDICTIONS, "not restricted"),
      P("legislation", "Legislation", ["—", "Indian Contract Act", "Companies Act", "Arbitration Act", "IT Act"], "not relevant"),
      P("missingClause", "Missing-clause behaviour", ["Flag as missing clause", "Suggest inserting the clause", "Advisory note only", "Not applicable"], "select behaviour"),
    ],
  },

  "Drafting": {
    summary: [
      { t: "text", v: "When drafting " }, { t: "param", key: "documentType" },
      { t: "text", v: ", the " }, { t: "param", key: "clauseType" },
      { t: "text", v: " clause for " }, { t: "param", key: "side" },
      { t: "text", v: " uses " }, { t: "param", key: "wordingMode" },
      { t: "text", v: "." },
    ],
    positions: true,
    positionLabel: "Wording position",
    params: [
      P("documentType", "Document type", DOCUMENT_TYPES, "select document type", { essential: true }),
      P("clauseType", "Clause or section", CLAUSE_TYPES, "select clause or section", { essential: true, required: true }),
      P("side", "Represented side", SIDES, "select represented side", { essential: true }),
      P("wordingMode", "Wording requirement", WORDING_MODES, "select wording requirement", { essential: true }),
      P("requiredElement", "Required element", [], "e.g. Bhopal seat", { free: true, essential: true }),
      P("insertAt", "Insertion location", INSERT_LOCATIONS, "select location"),
      P("jurisdiction", "Jurisdiction", JURISDICTIONS, "not restricted"),
    ],
  },

  "Hearing Preparation": {
    summary: [
      { t: "text", v: "Before " }, { t: "param", key: "hearingStage" },
      { t: "text", v: " in " }, { t: "param", key: "matterType" },
      { t: "text", v: " at " }, { t: "param", key: "courtForum" },
      { t: "text", v: ", " }, { t: "param", key: "preparationItem" },
      { t: "text", v: " — " }, { t: "param", key: "requirementLevel" },
      { t: "text", v: "." },
    ],
    positions: false,
    params: [
      P("matterType", "Matter type", MATTER_TYPES, "select matter type", { essential: true }),
      P("hearingStage", "Hearing stage or purpose", HEARING_STAGES, "select hearing stage", { essential: true }),
      P("courtForum", "Court or forum", COURT_FORUMS, "any court", { essential: true }),
      P("preparationItem", "Required preparation item", [], "describe the preparation item", { free: true, essential: true, required: true }),
      P("requirementLevel", "Requirement level", REQUIREMENT_LEVELS, "select requirement level", { essential: true }),
      P("preparationType", "Preparation type", PREPARATION_TYPES, "select preparation type"),
      P("legislation", "Code or legislation", ["—", "CPC", "CrPC", "NI Act", "Evidence Act", "Consumer Protection Act", "Limitation Act"], "no specific code"),
      P("timing", "Timing", DEADLINES, "select timing"),
    ],
  },

  "Matter Management": {
    summary: [
      { t: "text", v: "On " }, { t: "param", key: "trigger" },
      { t: "text", v: ", " }, { t: "param", key: "requiredAction" },
      { t: "text", v: " — due " }, { t: "param", key: "deadline" },
      { t: "text", v: ", priority " }, { t: "param", key: "priority" },
      { t: "text", v: "." },
    ],
    positions: false,
    params: [
      P("trigger", "Trigger", TRIGGERS, "select trigger", { essential: true }),
      P("requiredAction", "Required action", MM_ACTIONS, "describe the required action", { free: true, essential: true, required: true }),
      P("deadline", "Deadline", DEADLINES, "select deadline", { essential: true }),
      P("priority", "Priority", PRIORITIES, "select priority", { essential: true }),
      P("matterType", "Matter type", MATTER_TYPES, "select matter type"),
      P("completionEvidence", "Completion evidence", [], "e.g. Board resolution", { free: true }),
      P("escalation", "Escalation condition", [], "e.g. Not done 2 days before execution", { free: true }),
    ],
  },

  "Fact Verification": {
    summary: [
      { t: "text", v: "Verify " }, { t: "param", key: "factType" },
      { t: "text", v: " against " }, { t: "param", key: "requiredSource" },
      { t: "text", v: "; " }, { t: "param", key: "verifyCondition" },
      { t: "text", v: ". On mismatch, " }, { t: "param", key: "mismatchAction" },
      { t: "text", v: "." },
    ],
    positions: false,
    params: [
      P("factType", "Fact or entity type", FACT_TYPES, "select fact type", { essential: true }),
      P("requiredSource", "Required source", SOURCE_TYPES, "select required source", { essential: true, required: true }),
      P("verifyCondition", "Verification condition", VERIFY_CONDITIONS, "select verification condition", { essential: true }),
      P("mismatchAction", "Mismatch action", MISMATCH_ACTIONS, "select mismatch action", { essential: true }),
      P("missingFact", "Missing-fact behaviour", ["Flag as missing", "Ask the client", "Advisory note only"], "select behaviour"),
      P("corroboration", "Corroboration", ["Not required", "One corroborating source", "Two corroborating sources"], "select corroboration"),
    ],
  },
}

export function essentialParams(type: ExecutionType): ParamSpec[] {
  return EXECUTION_SCHEMA[type].params.filter((p) => p.essential)
}
export function paramSpec(type: ExecutionType, key: string): ParamSpec | undefined {
  return EXECUTION_SCHEMA[type].params.find((p) => p.key === key)
}

export type RuleParams = Record<string, string | null>
export type RulePositions = { preferred: string; fallback: string; deviation: string; redline: string }

export function emptyPositions(): RulePositions {
  return { preferred: "", fallback: "", deviation: "", redline: "" }
}

/* ---------------------------------------------------------------------- */
/* Level 1 — suggest the execution type                                    */
/* ---------------------------------------------------------------------- */

/* Multi-word signals score 3, single words 2 — a phrase is stronger evidence
   than a stray keyword. Substrings are matched, so avoid short fragments that
   hide inside common words ("fir" lives inside "confirm"). */
const EXEC_SIGNALS: { type: ExecutionType; words: string[] }[] = [
  { type: "Fact Verification", words: ["verify", "verification", "registration number", "legal name", "party name", "cross-check", "reconcile", "must match", "same across"] },
  { type: "Drafting", words: ["draft an", "drafting", "insert", "clause with", "wording", "seat", "include a clause", "add a clause", "replacement language"] },
  { type: "Matter Management", words: ["escalate", "authorisation", "authorization", "board resolution", "assign", "obtain", "before execution", "approval", "10 lakh", "priority",
    "legal demand notice", "sent within", "file the complaint", "within 30 days", "deadline", "due date"] },
  { type: "Hearing Preparation", words: ["hearing", "argument", "evidence stage", "court", "cause list", "witness", "vakalatnama", "paper-book", "paper book", "previous order",
    "adjourn", "listed", "bail", "fir copy", "remand", "affidavit", "petition", "annexure", "certified copy", "pagination", "before filing", "stay application",
    "notarised", "court fee", "e-filing", "limitation", "appeal", "translation", "served"] },
  { type: "Document Review", words: ["nda", "clause", "confidentiality", "indemnity", "liability", "review the", "contract", "agreement", "redline", "flag", "non-compete", "termination"] },
]

export function guessExecutionType(raw: string): ExecutionType {
  const s = raw.toLowerCase()
  const scores = new Map<ExecutionType, number>()
  EXEC_SIGNALS.forEach(({ type, words }) => {
    let n = 0
    words.forEach((w) => { if (s.includes(w)) n += w.includes(" ") ? 3 : 2 })
    if (n) scores.set(type, (scores.get(type) || 0) + n)
  })
  if (!scores.size) return "Document Review"
  return [...scores.entries()].sort((a, b) => b[1] - a[1])[0][0]
}

/* ---------------------------------------------------------------------- */
/* Level 2 — infer the essential parameters                                */
/* ---------------------------------------------------------------------- */

const pick = (s: string, table: [string[], string][]): string | null => {
  for (const [needles, value] of table) {
    if (needles.some((n) => s.includes(n))) return value
  }
  return null
}

function inferDocumentType(s: string): string | null {
  return pick(s, [
    [["nda", "non-disclosure", "confidentiality agreement"], "NDA"],
    [["service agreement", "services agreement", "msa"], "Service agreement"],
    [["employment", "employee contract", "appointment letter"], "Employment agreement"],
    [["share purchase", "spa"], "Share purchase agreement"],
    [["lease", "rent deed"], "Lease deed"],
    [["contract", "agreement"], "General contract review"],
  ])
}

function inferClauseType(s: string): string | null {
  return pick(s, [
    [["confidentiality period", "confidentiality duration", "confidentiality term"], "Confidentiality duration"],
    [["confidential"], "Confidentiality"],
    [["limitation of liability", "unlimited liability", "liability cap", "liability"], "Limitation of liability"],
    [["indemnit"], "Indemnity"],
    [["arbitration", "seat of arbitration"], "Arbitration"],
    [["non-compete", "non compete"], "Non-compete"],
    [["terminat"], "Termination"],
    [["governing law", "jurisdiction clause"], "Governing law"],
    [["payment term", "invoice"], "Payment terms"],
  ])
}

function inferSide(s: string): string | null {
  return pick(s, [
    [["recipient", "receiving party"], "Recipient"],
    [["disclosing party", "discloser"], "Disclosing party"],
    [["buyer", "purchaser"], "Buyer"],
    [["seller", "vendor"], "Seller"],
    [["employer"], "Employer"],
    [["employee"], "Employee"],
    [["plaintiff", "complainant"], "Plaintiff"],
    [["defendant", "accused", "respondent"], "Defendant"],
  ])
}

export function inferJurisdiction(s: string): string | null {
  return pick(s, [
    [["madhya pradesh", "bhopal", "indore", "jabalpur"], "Madhya Pradesh"],
    [["delhi"], "Delhi"],
    [["maharashtra", "mumbai", "bombay"], "Maharashtra"],
    [["high court"], "High Court"],
    [["district court"], "District Court"],
    [["india", "indian"], "India"],
  ])
}

function inferMatterType(s: string): string | null {
  return pick(s, [
    [["civil", "property", "sale deed", "partition"], "Civil matters"],
    [["criminal", "bail", "cheque", "fir", "138"], "Criminal matters"],
    [["board", "execution of the agreement", "corporate", "transaction", "share"], "Corporate transaction"],
    [["consumer", "deficiency"], "Consumer matters"],
  ])
}

function inferHearingStage(s: string): string | null {
  return pick(s, [
    [["final argument"], "Final Arguments"],
    [["argument"], "Arguments"],
    [["evidence"], "Evidence stage"],
    [["first hearing", "new matter", "new party"], "First hearing"],
    [["interim", "miscellaneous", "stay application"], "Interim/Miscellaneous"],
    [["every hearing", "each hearing"], "Every hearing"],
  ])
}

function inferCourtForum(s: string): string | null {
  return pick(s, [
    [["magistrate"], "Magistrate Court"],
    [["sessions"], "Sessions Court"],
    [["consumer forum", "consumer"], "Consumer Forum"],
    [["high court"], "High Court"],
    [["district"], "District Court"],
  ])
}

function inferFactType(s: string): string | null {
  return pick(s, [
    [["registration number", "cin", "company name", "legal name"], "Company name and registration number"],
    [["party name", "name of the part", "names of all"], "Party name"],
    [["cheque number", "cheque no"], "Cheque number"],
    [["amount", "lakh", "crore", "value"], "Monetary amount"],
    [["address"], "Address"],
    [["date", "limitation"], "Date"],
  ])
}

/** Strip the leading verb so "Obtain board authorisation before X" reads well inline. */
function shortAction(raw: string): string {
  let t = raw.trim().replace(/[.]+$/, "")
  t = t.replace(/^(please\s+)?/i, "")
  return t.charAt(0).toLowerCase() + t.slice(1)
}

export function inferParams(raw: string, type: ExecutionType): RuleParams {
  const s = raw.toLowerCase()
  const out: RuleParams = {}
  EXECUTION_SCHEMA[type].params.forEach((p) => { out[p.key] = null })

  const set = (k: string, v: string | null) => { if (v && k in out) out[k] = v }

  switch (type) {
    case "Document Review":
      set("documentType", inferDocumentType(s))
      set("clauseType", inferClauseType(s))
      set("side", inferSide(s))
      set("jurisdiction", inferJurisdiction(s))
      set("missingClause", /missing|absent|does not exist|not present/.test(s) ? "Flag as missing clause" : "Advisory note only")
      break
    case "Drafting":
      set("documentType", inferDocumentType(s))
      set("clauseType", inferClauseType(s))
      set("side", inferSide(s) || "Any side")
      set("wordingMode", /must|shall|required|mandatory/.test(s) ? "Required wording" : "Preferred wording")
      set("requiredElement", /seat/.test(s) ? "Bhopal seat" : null)
      set("insertAt", /arbitration|dispute/.test(s) ? "Dispute resolution section" : "Wherever the clause is missing")
      set("jurisdiction", inferJurisdiction(s))
      break
    case "Hearing Preparation":
      set("matterType", inferMatterType(s))
      set("hearingStage", inferHearingStage(s))
      set("courtForum", inferCourtForum(s))
      set("preparationItem", shortAction(raw))
      set("requirementLevel", /must|ensure|require|mandatory/.test(s) ? "Mandatory" : /review|confirm|check/.test(s) ? "Lawyer review required" : "Advisory")
      set("preparationType", /document|copy|annexure|vakalatnama|receipt/.test(s) ? "Required document"
        : /review|previous order|confirm/.test(s) ? "Review instruction"
        : /flag|warn|mistake/.test(s) ? "Common-mistake warning" : "Checklist item")
      set("timing", /(\d+)\s*day/.test(s) ? `Within ${/(\d+)\s*day/.exec(s)![1]} days` : "Before the next hearing")
      break
    case "Matter Management":
      set("trigger", /before execut/.test(s) ? "Before execution"
        : /filing|file /.test(s) ? "On filing"
        : /notice/.test(s) ? "On receipt of notice"
        : /new party/.test(s) ? "When a new party is added" : null)
      set("requiredAction", shortAction(raw))
      set("deadline", /before execut/.test(s) ? "Before execution" : /(\d+)\s*day/.test(s) ? `Within ${/(\d+)\s*day/.exec(s)![1]} days` : null)
      set("priority", /escalat|critical|urgent|lakh|crore/.test(s) ? "High" : "Medium")
      set("matterType", inferMatterType(s))
      set("completionEvidence", /board/.test(s) ? "Board resolution" : null)
      set("escalation", /escalat/.test(s) ? shortAction(raw) : null)
      break
    case "Fact Verification":
      set("factType", inferFactType(s))
      set("requiredSource", /incorporat|registration|company/.test(s) ? "Incorporation document"
        : /court|order|decree/.test(s) ? "Court record"
        : /bank|cheque/.test(s) ? "Bank record" : null)
      set("verifyCondition", /match|same|consistent/.test(s) ? "Values must match across relevant documents" : "Value must exist in the source")
      set("mismatchAction", "Send to Fact Verification")
      set("missingFact", "Flag as missing")
      set("corroboration", "Not required")
      break
  }
  return out
}

/* Positions (§5) — only Document Review + Drafting define a legal position. */
export function inferPositions(raw: string, type: ExecutionType): RulePositions {
  if (!EXECUTION_SCHEMA[type].positions) return emptyPositions()
  const s = raw.toLowerCase()

  if (/confidential/.test(s)) {
    return { preferred: "Up to 2 years", fallback: "More than 2 and up to 3 years", deviation: "More than 3 and up to 5 years", redline: "Above 5 years or indefinite" }
  }
  if (/liability/.test(s)) {
    return { preferred: "Capped at contract value", fallback: "Capped at 2× contract value", deviation: "Capped at 3× contract value", redline: "Unlimited liability" }
  }
  if (/indemnit/.test(s)) {
    return { preferred: "Up to ₹5 lakh", fallback: "Up to ₹10 lakh", deviation: "Up to ₹25 lakh", redline: "Above ₹25 lakh or uncapped" }
  }
  if (/arbitration|seat/.test(s)) {
    return { preferred: "Bhopal seat, sole arbitrator", fallback: "Any Madhya Pradesh seat", deviation: "Any Indian seat", redline: "Foreign seat" }
  }
  return { preferred: "", fallback: "", deviation: "", redline: "" }
}

/* Response information (§4) — system-suggested, editable under Details. */
export function inferSeverity(raw: string, type: ExecutionType): string {
  const s = raw.toLowerCase()
  if (/redline|unlimited|never|must not|prohibit/.test(s)) return "Critical"
  if (/must|ensure|mandatory|within \d+ day|escalat|verify/.test(s)) return "High"
  if (/review|confirm|check/.test(s)) return "Medium"
  if (type === "Matter Management") return "High"
  return "Low"
}
export function inferControlType(raw: string, type: ExecutionType): string {
  const s = raw.toLowerCase()
  if (/within \d+ day|deadline|before .* hearing|limitation/.test(s)) return "Deadline"
  if (/document|copy|annexure|receipt|attach/.test(s)) return "Required document"
  if (/review|confirm/.test(s)) return "Review confirmation"
  if (/flag|warn/.test(s)) return "Warning"
  if (type === "Matter Management") return "Task"
  if (type === "Document Review" || type === "Fact Verification") return "Content check"
  return "Advisory"
}
export function inferReason(raw: string, type: ExecutionType, params: RuleParams): string {
  const s = raw.toLowerCase()
  if (/confidential/.test(s)) return "Excessively long confidentiality obligations create continuing commercial risk."
  if (/liability/.test(s)) return "Uncapped liability exposes the chamber's client to open-ended commercial risk."
  if (/indemnit/.test(s)) return "Large indemnity exposure needs a partner-level decision before it is accepted."
  if (/verify|registration|legal name/.test(s)) return "Incorrect party details are a common cause of enforcement failure."
  if (type === "Hearing Preparation") return `Hearings at the ${params.hearingStage || "listed"} stage fail most often when this item is missing.`
  if (type === "Drafting") return "Standardised wording keeps drafts consistent across the chamber."
  return "The chamber treats this as a standing requirement."
}
export function inferSuggestedAction(raw: string, type: ExecutionType): string {
  const s = raw.toLowerCase()
  switch (type) {
    case "Document Review": return /missing/.test(s) ? "Flag the missing clause and suggest insertion." : "Flag the clause and suggest replacement language."
    case "Drafting": return "Insert or rewrite the clause using the preferred wording."
    case "Fact Verification": return "Open Fact Verification and confirm the value against its source."
    case "Matter Management": return "Create the task in Matter Overview and assign an owner."
    case "Hearing Preparation": return "Add the item to the hearing preparation checklist."
  }
}

/* ---------------------------------------------------------------------- */
/* Level 3 — ask only for missing / ambiguous / conflicting values         */
/* ---------------------------------------------------------------------- */

export type RuleQuestion = {
  id: string
  kind: "param" | "profile-expand"
  question: string
  options: string[]
  /** which param the answer writes into (kind === "param") */
  paramKey?: string
  /** free-form note carried into the answer (kind === "profile-expand") */
  profileField?: string
  profileValue?: string
}

const MISSING_QUESTION: Record<string, string> = {
  documentType: "Which document type should this rule apply to?",
  clauseType: "Which clause does this rule check?",
  side: "Which represented side does this rule apply to?",
  matterType: "Which matter type should this rule apply to?",
  hearingStage: "At which hearing stage should this rule apply?",
  preparationItem: "What exactly must be prepared?",
  trigger: "What event should trigger this requirement?",
  requiredAction: "What action is required?",
  deadline: "By when must this be completed?",
  factType: "Which fact should be verified?",
  requiredSource: "Which source should be used to verify the company details?",
  verifyCondition: "How should the value be verified?",
  wordingMode: "Is the wording required, preferred, or merely a fallback?",
}

/**
 * §8.5 Level 3. One question at a time, only when a required value is missing,
 * two readings exist, or the suggestion conflicts with the Playbook profile.
 */
export function buildQuestions(
  _raw: string,
  type: ExecutionType,
  params: RuleParams,
  profile?: PlaybookProfile | null,
): RuleQuestion[] {
  const qs: RuleQuestion[] = []

  /* Only the single field a rule "cannot work safely without" is required
     per execution type (see EXECUTION_SCHEMA) — jurisdiction, represented
     side and every other axis are inferred and stored silently, editable
     only under Details. */
  EXECUTION_SCHEMA[type].params.forEach((p) => {
    if (!p.required || params[p.key]) return
    if (qs.some((q) => q.paramKey === p.key)) return
    qs.push({
      id: `q_${p.key}`,
      kind: "param",
      paramKey: p.key,
      question: MISSING_QUESTION[p.key] || `Which ${p.label.toLowerCase()} applies here?`,
      options: p.options.length ? [...p.options.slice(0, 3), "Select manually"] : ["Select manually"],
    })
  })

  /* Conflict with the Playbook profile (§8.5 last bullet + §9A). */
  if (profile && profile.documentType && params.documentType && params.documentType !== profile.documentType
      && params.documentType !== "Any document" && profile.documentType !== "Any document") {
    qs.push({
      id: "q_profile_doc",
      kind: "profile-expand",
      profileField: "documentType",
      profileValue: params.documentType as string,
      question: `This rule looks like it concerns ${params.documentType}, but this Playbook's profile covers ${profile.documentType}. Should the Playbook profile also be updated to include this document type?`,
      options: [`Add ${params.documentType} to the profile`, `Keep the profile as ${profile.documentType}`],
    })
  }

  return qs
}

/* ---------------------------------------------------------------------- */
/* Playbook profile (§2, §3, §3A, §3B)                                     */
/* ---------------------------------------------------------------------- */

export type PlaybookProfile = {
  purpose: string | null
  legalDomain: string | null
  documentType: string | null
  jurisdiction: string | null
  scope: string
  owner: string
  /** true once the profile has been inferred from real content */
  provisional: boolean
  /** true once the lawyer has seen and accepted the suggested profile */
  confirmed: boolean
}

export type ProfileField = "purpose" | "legalDomain" | "documentType" | "jurisdiction" | "scope"

export const SAFE_PROFILE_FIELDS: ProfileField[] = ["purpose"]
export const STRUCTURAL_PROFILE_FIELDS: ProfileField[] = ["legalDomain", "documentType", "jurisdiction", "scope"]

export const PROFILE_FIELD_LABEL: Record<ProfileField, string> = {
  purpose: "Purpose",
  legalDomain: "Legal domain",
  documentType: "Document type",
  jurisdiction: "Jurisdiction",
  scope: "Scope",
}

export const PROFILE_FIELD_OPTIONS: Record<ProfileField, string[]> = {
  purpose: PURPOSES,
  legalDomain: LEGAL_DOMAINS,
  documentType: DOCUMENT_TYPES,
  jurisdiction: JURISDICTIONS,
  scope: SCOPES,
}

/** The short answer set offered with a checkpoint question — deliberately
    narrower than the full option list, and always with a general escape. */
export const PROFILE_QUESTION_OPTIONS: Record<ProfileField, string[]> = {
  purpose: ["Contract review", "Contract drafting", "Hearing preparation", "Litigation practice", "Select manually"],
  legalDomain: ["Corporate / Commercial", "Civil / Property", "Criminal", "Employment / Labour", "General"],
  documentType: ["NDA", "Service agreement", "Employment agreement", "General contract review", "Any document"],
  jurisdiction: ["India", "Delhi", "Madhya Pradesh", "High Court", "General / Not restricted"],
  scope: ["Personal", "Chamber"],
}

/** §3A — natural-language checkpoint questions, asked only when needed. */
export const PROFILE_QUESTION: Record<ProfileField, string> = {
  purpose: "What is this Playbook mainly for?",
  legalDomain: "Which legal domain do these rules belong to?",
  documentType: "These rules appear to concern a specific document. Which document type should this Playbook cover?",
  jurisdiction: "Which jurisdiction should these rules apply to?",
  scope: "Who should be able to use this Playbook?",
}

export function emptyProfile(): PlaybookProfile {
  return { purpose: null, legalDomain: null, documentType: null, jurisdiction: null, scope: "Personal", owner: "Prabhjot Jaswal", provisional: true, confirmed: false }
}

export function makeProfile(p: Partial<PlaybookProfile>): PlaybookProfile {
  return { ...emptyProfile(), provisional: false, confirmed: true, ...p }
}

const DOMAIN_FROM_DOC: Record<string, string> = {
  "NDA": "Corporate / Commercial",
  "Service agreement": "Corporate / Commercial",
  "Share purchase agreement": "Corporate / Commercial",
  "Employment agreement": "Employment / Labour",
  "Lease deed": "Civil / Property",
  "General contract review": "Corporate / Commercial",
}

const PURPOSE_FROM_EXEC: Record<ExecutionType, string> = {
  "Document Review": "Contract review",
  "Drafting": "Contract drafting",
  "Hearing Preparation": "Hearing preparation",
  "Fact Verification": "Compliance monitoring",
  "Matter Management": "Matter management",
}

export type ProfileSource = { raw: string; execType: ExecutionType; params: RuleParams }

/**
 * §3A / §9B — infer a provisional profile from the original instruction plus
 * every reviewed rule. Fields that stay null become checkpoint questions.
 */
export function inferProfile(instruction: string, rules: ProfileSource[]): PlaybookProfile {
  const corpus = [instruction, ...rules.map((r) => r.raw)].join(" ").toLowerCase()

  const tally = <T extends string>(vals: (T | null | undefined)[]): T | null => {
    const counts = new Map<T, number>()
    vals.forEach((v) => { if (v) counts.set(v, (counts.get(v) || 0) + 1) })
    if (!counts.size) return null
    return [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0]
  }

  const documentType = tally(rules.map((r) => (r.params.documentType as string) || null)) || inferDocumentType(corpus)
  const jurisdiction = tally(rules.map((r) => (r.params.jurisdiction as string) || null)) || inferJurisdiction(corpus)
  const topExec = tally(rules.map((r) => r.execType))

  let legalDomain: string | null = documentType ? DOMAIN_FROM_DOC[documentType] || null : null
  if (!legalDomain) {
    legalDomain = pick(corpus, [
      [["criminal", "bail", "cheque", "fir", "138"], "Criminal"],
      [["consumer", "deficiency"], "Consumer"],
      [["employment", "employee"], "Employment / Labour"],
      [["arbitration"], "Arbitration"],
      [["civil", "property", "sale deed", "evidence stage"], "Civil / Property"],
      [["contract", "agreement", "nda", "clause"], "Corporate / Commercial"],
    ])
  }

  const purpose = topExec ? PURPOSE_FROM_EXEC[topExec] : null

  return {
    purpose,
    legalDomain,
    documentType,
    jurisdiction,
    scope: "Personal",
    owner: "Prabhjot Jaswal",
    provisional: true,
    confirmed: false,
  }
}

/** §3A — a suggested name derived from the same evidence. */
export function suggestProfileName(profile: PlaybookProfile, rules: ProfileSource[]): string {
  const doc = profile.documentType && profile.documentType !== "Any document" ? profile.documentType : null
  const topExec = rules[0]?.execType
  if (doc && profile.purpose === "Contract review") return `${doc} Review Playbook`
  if (doc && profile.purpose === "Contract drafting") return `${doc} Drafting Standards`
  if (doc) return `${doc} Playbook`
  if (topExec === "Hearing Preparation") return "Hearing Preparation Practices"
  if (profile.legalDomain && profile.legalDomain !== "General") return `${profile.legalDomain.split(" / ")[0]} Practices`
  return "New Playbook"
}

/** The compact strip shown under the Playbook name. */
export function profileLine(profile: PlaybookProfile): string {
  return [profile.legalDomain, profile.documentType, profile.jurisdiction, profile.scope]
    .map((v) => v || "—").join(" · ")
}

/** §3A — Review Playbook and Publish block until these are answered. */
export const ESSENTIAL_PROFILE_FIELDS: ProfileField[] = ["purpose", "legalDomain", "documentType", "jurisdiction"]

export function missingProfileFields(profile: PlaybookProfile): ProfileField[] {
  return ESSENTIAL_PROFILE_FIELDS.filter((f) => !profile[f])
}

/* ---------------------------------------------------------------------- */
/* §9 — deterministic profile matching                                     */
/* ---------------------------------------------------------------------- */

export type ProfileMatch = { eligible: boolean; reasons: string[] }

const GENERAL_DOCS = new Set(["Any document", "General contract review"])
const GENERAL_JURIS = new Set(["General / Not restricted"])

/* "India" contains its states and court tiers. A rule scoped to one of them
   inside an India-wide Playbook is a narrowing, not a conflict. */
const JURIS_CHILDREN: Record<string, string[]> = {
  India: ["Delhi", "Madhya Pradesh", "Maharashtra", "District Court", "High Court"],
}
function jurisdictionCompatible(ruleJ: string, profileJ: string): boolean {
  if (ruleJ === profileJ) return true
  if (GENERAL_JURIS.has(ruleJ) || GENERAL_JURIS.has(profileJ)) return true
  return (JURIS_CHILDREN[profileJ] || []).includes(ruleJ) || (JURIS_CHILDREN[ruleJ] || []).includes(profileJ)
}

export function matchRuleToProfile(
  rule: { execType: ExecutionType; params: RuleParams },
  profile: PlaybookProfile,
): ProfileMatch {
  const reasons: string[] = []
  let eligible = true

  const ruleDoc = rule.params.documentType as string | null
  if (ruleDoc && profile.documentType && !GENERAL_DOCS.has(ruleDoc) && !GENERAL_DOCS.has(profile.documentType)) {
    if (ruleDoc === profile.documentType) reasons.push(`Document type matches (${ruleDoc})`)
    else { eligible = false; reasons.push(`Document type differs — rule is about ${ruleDoc}, Playbook covers ${profile.documentType}`) }
  } else if (profile.documentType) {
    reasons.push(`Playbook covers ${profile.documentType}`)
  }

  const ruleJuris = rule.params.jurisdiction as string | null
  if (ruleJuris && profile.jurisdiction) {
    if (jurisdictionCompatible(ruleJuris, profile.jurisdiction)) reasons.push(`Jurisdiction fits (${ruleJuris})`)
    else { eligible = false; reasons.push(`Jurisdiction incompatible — ${ruleJuris} vs ${profile.jurisdiction}`) }
  }

  /* A rule's document type implies a legal domain. When that directly
     conflicts with a Playbook's own (non-General) domain, exclude it. */
  const ruleDomain = ruleDoc ? DOMAIN_FROM_DOC[ruleDoc] : null
  if (ruleDomain && profile.legalDomain && profile.legalDomain !== "General") {
    if (ruleDomain === profile.legalDomain) reasons.push(`Legal domain matches (${ruleDomain})`)
    else { eligible = false; reasons.push(`Legal domain conflicts — ${ruleDomain} vs ${profile.legalDomain}`) }
  } else if (profile.legalDomain) {
    reasons.push(`Legal domain: ${profile.legalDomain}`)
  }
  return { eligible, reasons }
}

/** §3B — how many existing rules a structural profile change would strand. */
export function countRulesOutside(
  rules: { execType: ExecutionType; params: RuleParams }[],
  nextProfile: PlaybookProfile,
): number {
  return rules.filter((r) => !matchRuleToProfile(r, nextProfile).eligible).length
}
