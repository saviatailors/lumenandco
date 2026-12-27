import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const RESEND_AFTER_MS = 60_000;

/**
 * Emails a one-time sign-in code to a team member.
 *
 * Supabase makes and checks the code; we only deliver it. The answer is the
 * same whether or not the address belongs to the team, so this can't be used
 * to find out who does.
 */
export const sendSignInCode = createServerFn({ method: "POST" })
  .validator((data: { email: string }) =>
    z.object({ email: z.string().trim().toLowerCase().email().max(254) }).parse(data),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("./supabase-admin");
    const { sendEmailMessage } = await import("./email.server");
    const db = supabaseAdmin();

    // Claims the right to send in one step, so repeated calls can't pile up.
    const cutoff = new Date(Date.now() - RESEND_AFTER_MS).toISOString();
    const { data: claimed, error: claimError } = await db
      .from("admin_users")
      .update({ login_code_sent_at: new Date().toISOString() })
      .eq("email", data.email)
      .lt("login_code_sent_at", cutoff)
      .select("email");
    if (claimError) {
      console.error("[Sign-in] Could not check the team list:", claimError.message);
      throw new Error("Sign-in isn't working right now. Please try again in a minute.");
    }
    if (!claimed.length) return { ok: true };

    try {
      const makeCode = async () => {
        const { data: link, error } = await db.auth.admin.generateLink({
          type: "magiclink",
          email: data.email,
        });
        if (error) throw error;
        return link;
      };
      let link = await makeCode();

      // Someone else could have registered this address with a password of
      // their own before its owner ever signed in. Make that password useless.
      // Changing it cancels the code, so make another.
      if (!link.user.email_confirmed_at) {
        const { error } = await db.auth.admin.updateUserById(link.user.id, {
          password: crypto.randomUUID() + crypto.randomUUID(),
        });
        if (error) throw error;
        link = await makeCode();
      }

      const code = link.properties.email_otp;
      await sendEmailMessage({
        to: data.email,
        subject: `${code} is your Lumen & Co sign-in code`,
        text: `Your Lumen & Co CRM sign-in code is ${code}.\n\nIt works once and expires soon. If you didn't ask for it, you can ignore this email.`,
        html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#171717">
  <p style="font-size:15px;margin:0 0 16px">Your Lumen &amp; Co CRM sign-in code:</p>
  <p style="font-size:32px;font-weight:700;letter-spacing:6px;margin:0 0 16px">${code}</p>
  <p style="font-size:13px;color:#525252;margin:0">It works once and expires soon. If you didn't ask for it, you can ignore this email.</p>
</div>`,
      });
    } catch (err) {
      console.error("[Sign-in] Could not send the code:", err);
      await db
        .from("admin_users")
        .update({ login_code_sent_at: new Date(0).toISOString() })
        .eq("email", data.email);
      throw new Error("We couldn't email your code. Please try again in a minute.");
    }
    return { ok: true };
  });
