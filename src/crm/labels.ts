// The words shown for each value the database allows, in the order people
// work through them.

export const LEAD_STAGES = {
  new: "New",
  contacted: "Contacted",
  qualified: "Qualified",
  proposal_sent: "Proposal sent",
  negotiating: "Negotiating",
  won: "Won",
  lost: "Lost",
} as const;

export const LEAD_SOURCES = {
  website: "Website",
  referral: "Referral",
  inbound: "Contacted us",
  instagram_dm: "Instagram",
  cold_outreach: "Outreach",
  ads: "Ads",
  other: "Other",
} as const;

export const CLIENT_STATUSES = {
  prospect: "Prospect",
  onboarding: "Onboarding",
  active: "Active",
  paused: "Paused",
  churned: "Left",
} as const;

export const CONTRACT_STATUSES = {
  draft: "Draft",
  active: "Active",
  pending_renewal: "Renewal due",
  expired: "Expired",
  cancelled: "Cancelled",
} as const;

export const BILLING_CYCLES = {
  monthly: "Monthly",
  quarterly: "Quarterly",
  annual: "Yearly",
  one_off: "One-off",
} as const;

export const TASK_STATUSES = {
  todo: "To do",
  in_progress: "In progress",
  internal_review: "Our review",
  client_approval: "With client",
  changes_requested: "Changes asked",
  approved: "Approved",
  published: "Published",
  done: "Done",
} as const;

export const FINISHED_TASKS: string[] = ["approved", "published", "done"];

export const TASK_TYPES = {
  post: "Post",
  reel: "Reel",
  ad_creative: "Ad creative",
  blog: "Blog",
  report: "Report",
  design: "Design",
  video: "Video",
  other: "Other",
} as const;

export const PRIORITIES = { "1": "Urgent", "2": "Normal", "3": "Low" } as const;

export const INVOICE_STATUSES = {
  draft: "Draft",
  sent: "Sent",
  partially_paid: "Part paid",
  overdue: "Overdue",
  paid: "Paid",
  void: "Void",
} as const;

export const PAYMENT_METHODS = {
  bank_transfer: "Bank transfer",
  upi: "UPI",
  card: "Card",
  cash: "Cash",
  cheque: "Cheque",
  other: "Other",
} as const;

export const EXPENSE_TYPES = {
  ad_spend: "Ad spend",
  freelancer: "Freelancer",
  tools: "Tools",
  production: "Production",
  travel: "Travel",
  other: "Other",
} as const;

export const CONTACT_CHANNELS = {
  note: "Note",
  call: "Call",
  whatsapp: "WhatsApp",
  email: "Email",
  meeting: "Meeting",
} as const;

export const TEAM_ROLES = { owner: "Owner", admin: "Admin", staff: "Staff" } as const;

export const label = (labels: Record<string, string>, value: string) => labels[value] ?? value;
