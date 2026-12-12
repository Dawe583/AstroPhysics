import { useId, useLayoutEffect, useRef, useState } from "react";
import { Eye, EyeSlash } from "@/lib/icons";
import { useI18n } from "@/lib/i18n/store";
import type { Note } from "@/lib/types";

import MarkdownPreview from "./MarkdownPreview";

interface WritingFieldProps {
  label: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  kind: "note" | "edit" | "diary";
  fallback?: Note;
}

/** All changes stay in the route's draft until the existing save action runs. */
export function WritingField({ label, placeholder, value, onChange, kind, fallback }: WritingFieldProps) {
  const { t, language } = useI18n();
  const en = language === "en";
  const id = useId();
  const field = useRef<HTMLTextAreaElement>(null);
  const selection = useRef<[number, number] | null>(null);
  const [preview, setPreview] = useState(false);
  const inlineLabel = en ? "Insert inline formula" : "Vložit vzorec do řádku";
  const blockLabel = en ? "Insert display formula" : "Vložit samostatný vzorec (blok)";
  const previewLabel = kind === "diary" ? (en ? "Preview entry" : "Náhled záznamu")
    : kind === "edit" ? (en ? "Preview edits" : "Náhled úprav") : t("Náhled Markdown");
  const caption = fallback
    ? (en ? "First match: " : "První výsledek: ") + fallback.title
    : (en ? "Draft preview" : "Náhled konceptu");

  // Wait for React to commit the controlled value before restoring the selected TeX.
  useLayoutEffect(() => {
    if (!selection.current || !field.current) return;
    field.current.focus();
    field.current.setSelectionRange(...selection.current);
    selection.current = null;
  }, [value]);

  const insert = (display: boolean) => {
    if (!field.current) return;
    const { selectionStart: start, selectionEnd: end } = field.current;
    const raw = value.slice(start, end) || "x";
    const block = display || raw.includes("\n");
    const before = value.slice(0, start);
    const after = value.slice(end);
    const left = block ? (before && !before.endsWith("\n") ? "\n" : "") + "\\[\n" : "\\(";
    const right = block ? "\n\\]" + (after && !after.startsWith("\n") ? "\n" : "") : "\\)";
    selection.current = [start + left.length, start + left.length + raw.length];
    onChange(before + left + raw + right + after);
  };

  return (
    <div className="writing-field">
      <label htmlFor={id}>{label}</label>
      <textarea id={id} ref={field} rows={5} value={value} placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)} className="nm-input writing-source" />
      <div className="writing-bar" role="group" aria-label={en ? "LaTeX and preview" : "LaTeX a náhled"}>
        <button type="button" className="nm-btn" aria-label={inlineLabel} title={inlineLabel} onClick={() => insert(false)}>
          <span aria-hidden="true">ƒx</span> {en ? "Inline" : "Vzorec"}
        </button>
        <button type="button" className="nm-btn" aria-label={blockLabel} title={blockLabel} onClick={() => insert(true)}>
          <span aria-hidden="true">∑</span> {en ? "Display" : "Blok"}
        </button>
        <button type="button" className="nm-btn" aria-expanded={preview} aria-controls={id + "-preview"}
          onClick={() => setPreview(!preview)}>
          {preview ? <EyeSlash size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
          {preview ? t("Skrýt náhled") : previewLabel}
        </button>
      </div>
      <section id={id + "-preview"} className="writing-proof" aria-label={caption} hidden={!preview}>
        {preview && (
          <>
            <p className="writing-caption">{caption}</p>
            {fallback || value.trim()
              ? <MarkdownPreview source={fallback?.content ?? value} />
              : <p>{en ? "Start writing to preview text and equations." : "Začni psát a tady uvidíš text i vzorce."}</p>}
          </>
        )}
      </section>
    </div>
  );
}
