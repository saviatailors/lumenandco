import { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase-client";

export type Member = { id: string; email: string; name: string; role: "owner" | "admin" | "staff" };

export const isAdmin = (member: Member) => member.role !== "staff";

type State =
  | { status: "checking" | "signedOut" }
  | { status: "failed"; message: string }
  | { status: "denied"; email: string }
  | { status: "ready"; member: Member };

/**
 * Who is signed in, and whether they're on the team. This only decides what
 * to show: the database checks the same role again on every read and write.
 */
export function useTeamSession() {
  const [state, setState] = useState<State>({ status: "checking" });
  const [attempt, setAttempt] = useState(0);
  const queryClient = useQueryClient();

  useEffect(() => {
    let current = 0;
    const check = async (user: { id: string; email?: string } | undefined) => {
      const mine = ++current;
      if (!user) {
        queryClient.removeQueries({ queryKey: ["crm"] });
        setState({ status: "signedOut" });
        return;
      }
      const { data, error } = await supabase
        .from("profiles")
        .select("id, email, full_name, role, is_active")
        .eq("id", user.id)
        .maybeSingle();
      if (mine !== current) return;
      if (error) {
        setState({ status: "failed", message: error.message });
      } else if (data?.is_active && ["owner", "admin", "staff"].includes(data.role)) {
        setState({
          status: "ready",
          member: {
            id: data.id,
            email: data.email,
            name: data.full_name || data.email,
            role: data.role as Member["role"],
          },
        });
      } else {
        setState({ status: "denied", email: user.email ?? "" });
      }
    };

    // Fires once straight away with the saved session, if there is one.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED") return;
      // Supabase holds a lock during this callback, so query after it returns.
      setTimeout(() => void check(session?.user), 0);
    });
    return () => {
      current = -1;
      data.subscription.unsubscribe();
    };
  }, [attempt, queryClient]);

  const signOut = useCallback(() => void supabase.auth.signOut({ scope: "local" }), []);
  const retry = useCallback(() => {
    setState({ status: "checking" });
    setAttempt((n) => n + 1);
  }, []);

  return { state, signOut, retry };
}
