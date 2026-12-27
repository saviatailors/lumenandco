import { supabase } from "@/lib/supabase-client";
import { sendLeadAutomationEmails } from "@/lib/email.functions";

export interface InboundLeadPayload {
  name: string;
  email: string;
  phone?: string;
  company?: string;
  website?: string;
  budget?: string;
  goal?: string;
  message?: string;
}

/**
 * Saves a website enquiry to the database, where the CRM shows it, and emails
 * both sides. Throws if it couldn't be saved, so the visitor is told.
 */
export async function captureInboundLead(payload: InboundLeadPayload): Promise<void> {
  const { error } = await supabase.from("leads").insert({
    name: payload.name.trim(),
    email: payload.email.trim(),
    phone: payload.phone?.trim() || null,
    company: payload.company?.trim() || null,
    website: payload.website?.trim() || null,
    budget: payload.budget || null,
    goal: payload.goal || null,
    message: payload.message?.trim() || null,
    source: "website",
  });

  // The team still gets the email if saving failed, so the enquiry isn't lost.
  try {
    await sendLeadAutomationEmails({ data: payload });
  } catch (err) {
    console.warn("[LeadCapture] The emails couldn't be sent:", err);
  }

  if (error) throw new Error(`Lead could not be saved: ${error.message}`);
}
