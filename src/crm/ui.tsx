import {
  useEffect,
  useId,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
} from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const inputClass =
  "w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#c8370f] focus:outline-none focus:ring-2 focus:ring-[#ef4d23]/25 disabled:bg-neutral-100 disabled:text-neutral-500";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  look?: "primary" | "plain" | "quiet" | "danger";
};

const LOOKS = {
  primary: "bg-[#c8370f] text-white hover:bg-[#a92e0c]",
  plain: "border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50",
  quiet: "text-neutral-700 hover:bg-neutral-100",
  danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
};

export function Button({ look = "plain", className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={cn(buttonClass(look), className)} {...props} />;
}

export const buttonClass = (look: keyof typeof LOOKS = "plain") =>
  cn(
    "inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ef4d23]/50 disabled:cursor-not-allowed disabled:opacity-50",
    LOOKS[look],
  );

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: (id: string) => ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-neutral-700">
        {label}
      </label>
      {children(id)}
      {hint && <p className="mt-1 text-xs text-neutral-500">{hint}</p>}
    </div>
  );
}

export function Select({
  options,
  placeholder,
  className,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  options: Record<string, string>;
  placeholder?: string;
}) {
  return (
    <select className={cn(inputClass, "cursor-pointer pr-8", className)} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {Object.entries(options).map(([value, text]) => (
        <option key={value} value={value}>
          {text}
        </option>
      ))}
    </select>
  );
}

/** Saves when you leave the field, and only if you changed something. */
export function AutoSaveInput({
  value,
  onSave,
  multiline,
  className,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "onBlur"> & {
  value: string;
  onSave: (value: string) => void;
  multiline?: boolean;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  const save = () => {
    if (draft.trim() !== value) onSave(draft.trim());
  };
  if (multiline) {
    return (
      <textarea
        id={props.id}
        placeholder={props.placeholder}
        rows={3}
        className={cn(inputClass, className)}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={save}
      />
    );
  }
  return (
    <input
      {...props}
      className={cn(inputClass, className)}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={save}
    />
  );
}

const TONES = {
  grey: "bg-neutral-100 text-neutral-700",
  orange: "bg-orange-100 text-orange-900",
  blue: "bg-sky-100 text-sky-900",
  green: "bg-emerald-100 text-emerald-900",
  red: "bg-red-100 text-red-800",
};
export type Tone = keyof typeof TONES;

export function Pill({ tone = "grey", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium",
        TONES[tone],
      )}
    >
      {children}
    </span>
  );
}

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">{title}</h1>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </header>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl border border-neutral-200 bg-white", className)}>{children}</div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-4 py-10 text-center text-sm text-neutral-600">{children}</p>;
}

export function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="border-t border-neutral-200 py-5 first:border-t-0">
      <div className="mb-3 flex min-h-9 items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-neutral-900">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Shows a list once it has loaded, or why it couldn't. */
export function Loaded<T>({
  query,
  children,
}: {
  query: { data: T | undefined; error: Error | null; refetch: () => unknown };
  children: (data: T) => ReactNode;
}) {
  if (query.data !== undefined) return <>{children(query.data)}</>;
  if (query.error) {
    return (
      <Card className="p-6 text-sm text-neutral-700">
        <p className="mb-3">This couldn't be loaded: {query.error.message}</p>
        <Button onClick={() => query.refetch()}>Try again</Button>
      </Card>
    );
  }
  return (
    <p role="status" className="py-10 text-center text-sm text-neutral-600">
      Loading…
    </p>
  );
}

export function Panel({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full overflow-y-auto bg-white p-5 text-neutral-900 sm:max-w-xl sm:p-6">
        <SheetTitle className="pr-8 text-xl">{title}</SheetTitle>
        <SheetDescription className="mt-1 text-neutral-600">{subtitle}</SheetDescription>
        {children}
      </SheetContent>
    </Sheet>
  );
}

export function FormDialog({
  title,
  description,
  submit,
  busy,
  onSubmit,
  onClose,
  children,
  wide,
}: {
  title: string;
  description?: string;
  submit: string;
  busy: boolean;
  onSubmit: () => void;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className={cn(
          "max-h-[92dvh] overflow-y-auto rounded-xl bg-white text-neutral-900",
          wide && "max-w-2xl",
        )}
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className={description ? "text-neutral-600" : "sr-only"}>
          {description ?? title}
        </DialogDescription>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit();
          }}
        >
          {children}
          <div className="flex justify-end gap-2 pt-2">
            <Button onClick={onClose}>Cancel</Button>
            <Button type="submit" look="primary" disabled={busy}>
              {busy ? "Saving…" : submit}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Asks once more, in place, before something that can't be undone. */
export function ConfirmButton({
  children,
  question,
  onConfirm,
}: {
  children: ReactNode;
  question: string;
  onConfirm: () => void;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <Button look="danger" onClick={() => setAsking(true)}>
        {children}
      </Button>
    );
  }
  return (
    <span className="inline-flex flex-wrap items-center gap-2 text-sm">
      {question}
      <Button
        look="danger"
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        Yes
      </Button>
      <Button onClick={() => setAsking(false)}>No</Button>
    </span>
  );
}
