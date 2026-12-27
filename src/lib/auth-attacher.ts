// Sends the signed-in person's Supabase token with every server function call,
// so the server can check who is asking.
import { createMiddleware } from "@tanstack/react-start";
import { supabase } from "./supabase-client";

export const attachAuth = createMiddleware({ type: "function" }).client(async ({ next }) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
});
