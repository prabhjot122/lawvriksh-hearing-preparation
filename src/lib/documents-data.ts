export type ReviewStatus = "Ready" | "Processing" | "Needs attention" | "Failed"
export type FactsStatus = "Facts extracted" | "Needs review" | "Extraction pending" | "No facts"
export type LinkedDraft = "Writ Petition" | "Hearing Prep" | "Multiple drafts" | "Not linked"
export type DocTypeCategory = "Court Order" | "Affidavit" | "Pleading" | "Annexure" | "Research Note" | "Evidence" | "Other"

export type FolderId =
  | "all"
  | "inbox"
  | "court-orders"
  | "client-documents"
  | "pleadings"
  | "evidence"
  | "annexures"
  | "research-authorities"

export type Folder = { id: FolderId; name: string; count: number }

export const folders: Folder[] = [
  { id: "all", name: "All documents", count: 13 },
  { id: "inbox", name: "Inbox / Uncategorized", count: 2 },
  { id: "court-orders", name: "Court Orders", count: 3 },
  { id: "client-documents", name: "Client Documents", count: 2 },
  { id: "pleadings", name: "Pleadings", count: 4 },
  { id: "evidence", name: "Evidence", count: 1 },
  { id: "annexures", name: "Annexures", count: 1 },
  { id: "research-authorities", name: "Research & Authorities", count: 2 },
]

export type DocAction = "view-facts" | "extract-facts" | "retry"

export type MatterDocumentRow = {
  id: string
  name: string
  meta: string
  folder: Exclude<FolderId, "all">
  folderLabel: string
  type: string
  typeCategory: DocTypeCategory
  reviewStatus: ReviewStatus
  facts: FactsStatus
  linkedDraft: LinkedDraft
  size: string
  updated: string
  updatedSort: number
  matterName: string
  recentlyUploaded?: boolean
  ocrIssue?: boolean
  docAction?: DocAction
}

export const matterDocumentRows: MatterDocumentRow[] = [
  {
    id: "vakalatnama",
    name: "Vakalatnama.pdf",
    meta: "3 pages · PDF",
    folder: "pleadings",
    folderLabel: "Pleadings",
    type: "Vakalatnama",
    typeCategory: "Pleading",
    reviewStatus: "Ready",
    facts: "Facts extracted",
    linkedDraft: "Writ Petition",
    size: "482 KB",
    updated: "Today, 10:42 AM",
    updatedSort: 130,
    matterName: "Arora v. Meridian Estates Pvt. Ltd.",
    recentlyUploaded: true,
    docAction: "view-facts",
  },
  {
    id: "memo-of-parties",
    name: "Memo of Parties.pdf",
    meta: "4 pages · PDF",
    folder: "pleadings",
    folderLabel: "Pleadings",
    type: "Memo",
    typeCategory: "Pleading",
    reviewStatus: "Ready",
    facts: "Facts extracted",
    linkedDraft: "Writ Petition",
    size: "610 KB",
    updated: "Today, 9:18 AM",
    updatedSort: 129,
    matterName: "Arora v. Meridian Estates Pvt. Ltd.",
    recentlyUploaded: true,
    docAction: "view-facts",
  },
  {
    id: "index-of-documents",
    name: "Index of Documents.pdf",
    meta: "5 pages · PDF",
    folder: "pleadings",
    folderLabel: "Pleadings",
    type: "Index",
    typeCategory: "Pleading",
    reviewStatus: "Processing",
    facts: "Extraction pending",
    linkedDraft: "Writ Petition",
    size: "740 KB",
    updated: "Yesterday",
    updatedSort: 128,
    matterName: "Sharma v. Union of India",
    recentlyUploaded: true,
  },
  {
    id: "affidavit-of-service",
    name: "Affidavit of Service.pdf",
    meta: "6 pages · PDF",
    folder: "court-orders",
    folderLabel: "Court Orders",
    type: "Affidavit",
    typeCategory: "Affidavit",
    reviewStatus: "Ready",
    facts: "No facts",
    linkedDraft: "Not linked",
    size: "1.1 MB",
    updated: "1 August 2026",
    updatedSort: 120,
    matterName: "Sharma v. Union of India",
    docAction: "extract-facts",
  },
  {
    id: "annexure-a",
    name: "Annexure A — Supporting Record.pdf",
    meta: "12 pages · PDF",
    folder: "evidence",
    folderLabel: "Evidence",
    type: "Supporting record",
    typeCategory: "Evidence",
    reviewStatus: "Needs attention",
    facts: "Needs review",
    linkedDraft: "Not linked",
    size: "3.4 MB",
    updated: "1 August 2026",
    updatedSort: 119,
    matterName: "Mehta Industries — Contract Review",
    ocrIssue: true,
    docAction: "retry",
  },
  {
    id: "order-21-july",
    name: "Order dated 21 July 2026.pdf",
    meta: "8 pages · PDF",
    folder: "court-orders",
    folderLabel: "Court Orders",
    type: "Court Order",
    typeCategory: "Court Order",
    reviewStatus: "Ready",
    facts: "Facts extracted",
    linkedDraft: "Hearing Prep",
    size: "1.8 MB",
    updated: "30 July 2026",
    updatedSort: 110,
    matterName: "Kaur Estate Matter",
    docAction: "view-facts",
  },
  {
    id: "written-statement",
    name: "Written Statement.pdf",
    meta: "9 pages · PDF",
    folder: "pleadings",
    folderLabel: "Pleadings",
    type: "Pleading",
    typeCategory: "Pleading",
    reviewStatus: "Ready",
    facts: "Facts extracted",
    linkedDraft: "Not linked",
    size: "2.0 MB",
    updated: "28 July 2026",
    updatedSort: 108,
    matterName: "Arora v. Meridian Estates Pvt. Ltd.",
    docAction: "view-facts",
  },
  {
    id: "interim-order-15-july",
    name: "Interim Order dated 15 July 2026.pdf",
    meta: "4 pages · PDF",
    folder: "court-orders",
    folderLabel: "Court Orders",
    type: "Court Order",
    typeCategory: "Court Order",
    reviewStatus: "Ready",
    facts: "Facts extracted",
    linkedDraft: "Hearing Prep",
    size: "690 KB",
    updated: "15 July 2026",
    updatedSort: 95,
    matterName: "Sharma v. Union of India",
    docAction: "view-facts",
  },
  {
    id: "client-authorization-letter",
    name: "Client Authorization Letter.pdf",
    meta: "1 page · PDF",
    folder: "client-documents",
    folderLabel: "Client Documents",
    type: "Other",
    typeCategory: "Other",
    reviewStatus: "Ready",
    facts: "No facts",
    linkedDraft: "Not linked",
    size: "128 KB",
    updated: "27 July 2026",
    updatedSort: 107,
    matterName: "Bansal Family Trust — Succession",
    docAction: "extract-facts",
  },
  {
    id: "annexure-b-property-tax",
    name: "Annexure B — Property Tax Receipt.pdf",
    meta: "2 pages · PDF",
    folder: "annexures",
    folderLabel: "Annexures",
    type: "Annexure",
    typeCategory: "Annexure",
    reviewStatus: "Ready",
    facts: "Facts extracted",
    linkedDraft: "Not linked",
    size: "356 KB",
    updated: "26 July 2026",
    updatedSort: 106,
    matterName: "Mehta Industries — Contract Review",
    docAction: "view-facts",
  },
  {
    id: "limitation-act-extract",
    name: "Limitation Act, 1963 — Extract.pdf",
    meta: "3 pages · PDF",
    folder: "research-authorities",
    folderLabel: "Research & Authorities",
    type: "Research Note",
    typeCategory: "Research Note",
    reviewStatus: "Ready",
    facts: "Facts extracted",
    linkedDraft: "Not linked",
    size: "512 KB",
    updated: "22 July 2026",
    updatedSort: 102,
    matterName: "Kaur Estate Matter",
    docAction: "view-facts",
  },
  {
    id: "rajesh-kumar-judgment",
    name: "Rajesh Kumar v. State — Judgment.pdf",
    meta: "14 pages · PDF",
    folder: "research-authorities",
    folderLabel: "Research & Authorities",
    type: "Research Note",
    typeCategory: "Research Note",
    reviewStatus: "Ready",
    facts: "No facts",
    linkedDraft: "Not linked",
    size: "4.2 MB",
    updated: "20 July 2026",
    updatedSort: 100,
    matterName: "Bansal Family Trust — Succession",
    docAction: "extract-facts",
  },
  {
    id: "scanned-correspondence",
    name: "Scanned Correspondence.pdf",
    meta: "7 pages · PDF",
    folder: "inbox",
    folderLabel: "Inbox / Uncategorized",
    type: "Other",
    typeCategory: "Other",
    reviewStatus: "Processing",
    facts: "Extraction pending",
    linkedDraft: "Not linked",
    size: "5.6 MB",
    updated: "12 July 2026",
    updatedSort: 92,
    matterName: "Arora v. Meridian Estates Pvt. Ltd.",
  },
]

export type SmartFilterId = "needs-attention" | "ocr-issues" | "recently-uploaded" | "linked-to-draft" | "not-linked-to-draft"

export const smartFilters: { id: SmartFilterId; label: string; count: number }[] = [
  { id: "needs-attention", label: "Needs attention", count: matterDocumentRows.filter((d) => d.reviewStatus === "Needs attention").length },
  { id: "ocr-issues", label: "OCR issues", count: matterDocumentRows.filter((d) => d.ocrIssue).length },
  { id: "recently-uploaded", label: "Recently uploaded", count: matterDocumentRows.filter((d) => d.recentlyUploaded).length },
  { id: "linked-to-draft", label: "Linked to draft", count: matterDocumentRows.filter((d) => d.linkedDraft !== "Not linked").length },
  { id: "not-linked-to-draft", label: "Not linked to draft", count: matterDocumentRows.filter((d) => d.linkedDraft === "Not linked").length },
]

export const documentTypeCategories: DocTypeCategory[] = ["Court Order", "Affidavit", "Pleading", "Annexure", "Research Note", "Evidence", "Other"]
export const reviewStatusOptions: ReviewStatus[] = ["Needs attention", "Processing", "Ready", "Failed"]
export const factsStatusOptions: FactsStatus[] = ["Facts extracted", "Needs review", "No facts", "Extraction pending"]

export type LibrarySourceId = "unassigned" | "reusable" | "starred" | "research-authorities" | "other-matters" | "recently-used"

export type LibrarySource = { id: LibrarySourceId; name: string; count: number }

export const librarySources: LibrarySource[] = [
  { id: "unassigned", name: "Unassigned uploads", count: 3 },
  { id: "reusable", name: "Reusable documents", count: 18 },
  { id: "starred", name: "Starred", count: 6 },
  { id: "research-authorities", name: "Research & Authorities", count: 11 },
  { id: "other-matters", name: "From other matters", count: 42 },
  { id: "recently-used", name: "Recently used", count: 9 },
]

export type LibraryDocumentRow = {
  id: string
  name: string
  meta: string
  source: LibrarySourceId
  sourceLabel: string
  type: string
  status: ReviewStatus
  location: string
  size: string
  updated: string
  docAction?: DocAction
}

export const libraryDocumentRows: LibraryDocumentRow[] = [
  { id: "lib-arbitration-clause-primer", name: "Arbitration Clause Primer.pdf", meta: "6 pages · PDF", source: "reusable", sourceLabel: "Reusable documents", type: "Research Note", status: "Ready", location: "Chamber library", size: "612 KB", updated: "3 days ago", docAction: "view-facts" },
  { id: "lib-limitation-act-1963", name: "Limitation Act, 1963 (Bare Act).pdf", meta: "48 pages · PDF", source: "research-authorities", sourceLabel: "Research & Authorities", type: "Statute", status: "Ready", location: "Chamber library", size: "2.1 MB", updated: "1 week ago", docAction: "view-facts" },
  { id: "lib-model-vakalatnama", name: "Model Vakalatnama (Delhi HC).pdf", meta: "1 page · PDF", source: "starred", sourceLabel: "Starred", type: "Vakalatnama", status: "Ready", location: "Chamber library", size: "96 KB", updated: "2 weeks ago", docAction: "extract-facts" },
  { id: "lib-sharma-affidavit", name: "Affidavit of Assets.pdf", meta: "5 pages · PDF", source: "other-matters", sourceLabel: "From other matters", type: "Affidavit", status: "Ready", location: "Sharma v. Union of India", size: "480 KB", updated: "5 days ago", docAction: "view-facts" },
  { id: "lib-unassigned-scan-01", name: "Scan_20260728_0091.pdf", meta: "2 pages · PDF", source: "unassigned", sourceLabel: "Unassigned uploads", type: "Other", status: "Processing", location: "Unassigned", size: "1.4 MB", updated: "6 days ago" },
  { id: "lib-unassigned-scan-02", name: "Scan_20260726_0084.pdf", meta: "3 pages · PDF", source: "unassigned", sourceLabel: "Unassigned uploads", type: "Other", status: "Ready", location: "Unassigned", size: "980 KB", updated: "8 days ago", docAction: "extract-facts" },
  { id: "lib-precedent-injunction", name: "Precedent — Interim Injunction Order.pdf", meta: "9 pages · PDF", source: "recently-used", sourceLabel: "Recently used", type: "Court Order", status: "Ready", location: "Kaur Estate Matter", size: "1.6 MB", updated: "Yesterday", docAction: "view-facts" },
  { id: "lib-costs-schedule", name: "Standard Costs Schedule.pdf", meta: "2 pages · PDF", source: "reusable", sourceLabel: "Reusable documents", type: "Other", status: "Ready", location: "Chamber library", size: "210 KB", updated: "1 month ago", docAction: "extract-facts" },
]
