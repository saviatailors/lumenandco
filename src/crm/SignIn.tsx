import { useEffect, useState, type ReactNode } from "react";
import { useServerFn } from "@tanstack/react-start";
import { cn } from "@/lib/utils";
import { supabase } from "@/lib/supabase-client";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase-config";
import { sendSignInCode } from "@/lib/sign-in.functions";
import { Button, Field, inputClass } from "./ui";

export function SignInFrame({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-neutral-100 p-4 text-neutral-900">
      <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-6">
        <img src="/lumen-and-co-logo.png" alt="Lumen & Co" className="mb-6 h-9 w-auto" />
        <h1 className="mb-4 text-xl font-semibold tracking-tight">{title}</h1>
        {children}
      </div>
    </main>
  );
}

/** Google sign-in appears by itself once it's switched on in Supabase. */
function useGoogleEnabled() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => {
    fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_PUBLISHABLE_KEY } })
      .then((res) => res.json())
      .then((settings) => setEnabled(settings?.external?.google === true))
      .catch(() => {});
  }, []);
  return enabled;
}

export default function SignIn({ title, path }: { title: string; path: "/sahit/" | "/client/" }) {
  const sendCode = useServerFn(sendSignInCode);
  const googleEnabled = useGoogleEnabled();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const attempt = async (work: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await work();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const requestCode = () =>
    attempt(async () => {
      await sendCode({ data: { email } });
      setSent(true);
    });

  const checkCode = () =>
    attempt(async () => {
      const { error: wrong } = await supabase.auth.verifyOtp({
        email: email.trim().toLowerCase(),
        token: code.replace(/\s/g, ""),
        type: "email",
      });
      if (wrong) {
        throw new Error(
          wrong.status === 429
            ? "Too many tries. Please wait a few minutes."
            : "That code is wrong or has expired.",
        );
      }
    });

  const withGoogle = () =>
    attempt(async () => {
      const { error: failed } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}${path}` },
      });
      if (failed) throw failed;
    });

  return (
    <SignInFrame title={sent ? "Enter your code" : title}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          void (sent ? checkCode() : requestCode());
        }}
      >
        {sent ? (
          <>
            <p className="text-sm text-neutral-600">
              If {email} has access, a code is on its way. It can take a minute, so check spam too.
            </p>
            <Field label="Code">
              {(id) => (
                <input
                  id={id}
                  key="code"
                  className={cn(inputClass, "text-lg tracking-widest")}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  autoFocus
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              )}
            </Field>
          </>
        ) : (
          <Field label="Email">
            {(id) => (
              <input
                id={id}
                className={inputClass}
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            )}
          </Field>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
        <Button type="submit" look="primary" className="w-full" disabled={busy}>
          {busy ? "One moment…" : sent ? "Sign in" : "Email me a code"}
        </Button>
        {sent ? (
          <Button
            look="quiet"
            className="w-full"
            onClick={() => {
              setSent(false);
              setCode("");
              setError("");
            }}
          >
            Use another email or resend
          </Button>
        ) : (
          googleEnabled && (
            <Button className="w-full" disabled={busy} onClick={withGoogle}>
              Continue with Google
            </Button>
          )
        )}
      </form>
    </SignInFrame>
  );
}
