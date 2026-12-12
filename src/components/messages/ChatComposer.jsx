import React from "react";
import { Loader2, Send } from "lucide-react";

/**
 * @param {{
 *   value: string,
 *   onChange: (value:string)=>void,
 *   onSubmit: (event: React.FormEvent<HTMLFormElement>)=>void|Promise<void>,
 *   sending: boolean,
 *   disabled?: boolean,
 *   disabledNote?: React.ReactNode,
 *   placeholder?: string,
 *   error?: React.ReactNode
 * }} props
 */
export default function ChatComposer({
  value,
  onChange,
  onSubmit,
  sending,
  disabled,
  disabledNote,
  placeholder,
  error,
}) {
  if (disabled) {
    return (
      <div className="border-t border-border bg-white/85 px-4 py-5 text-center text-[12px] leading-relaxed text-muted-foreground">
        {disabledNote}
      </div>
    );
  }

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      onSubmit(event);
    }
  };

  const handleChange = (event) => {
    onChange(event.target.value);
    const el = event.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  };

  return (
    <form onSubmit={onSubmit} className="border-t border-border bg-white/90">
      {error ? (
        <p className="px-4 pt-2 text-[11.5px] font-medium text-rose-700">{error}</p>
      ) : null}
      <div className="flex items-end gap-2 p-2.5 sm:p-3">
        <div className="min-w-0 flex-1 rounded-3xl border border-border bg-white px-4 py-2.5 transition focus-within:border-navy/30">
          <textarea
            rows={1}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            maxLength={3000}
            placeholder={placeholder}
            aria-label={placeholder}
            className="max-h-[120px] w-full resize-none bg-transparent text-[13.5px] leading-relaxed text-navy outline-none placeholder:text-muted-foreground"
          />
        </div>
        <button
          type="submit"
          disabled={sending || !value.trim()}
          aria-label="Send message"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-navy text-sand transition hover:bg-navy-800 disabled:opacity-40"
        >
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </div>
    </form>
  );
}