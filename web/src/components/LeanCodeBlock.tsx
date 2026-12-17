import { useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

interface LeanCodeBlockProps {
  code: string;
  filePath: string;
  startLineOffset?: number;
  highlightStart?: number | null;
  highlightEnd?: number | null;
  maxHeightClass?: string;
}

export function LeanCodeBlock({
  code,
  filePath,
  startLineOffset = 1,
  highlightStart = null,
  highlightEnd = null,
  maxHeightClass = "max-h-[560px]",
}: LeanCodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const highlightRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [highlightStart, filePath]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const lines = code.split("\n");

  return (
    <div className="overflow-hidden rounded-lg border border-[#1E293B] bg-[#0F172A] text-slate-100 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 px-3 py-2">
        <span className="truncate font-mono text-xs text-slate-300">{filePath}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-emerald-400" />
              <span>Copiado</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copiar</span>
            </>
          )}
        </button>
      </div>

      <div className={`overflow-auto py-2 font-mono text-xs leading-5 ${maxHeightClass}`}>
        {lines.map((line, idx) => {
          const lineNum = startLineOffset + idx;
          const isHighlighted =
            highlightStart !== null &&
            highlightEnd !== null &&
            lineNum >= highlightStart &&
            lineNum <= highlightEnd;
          const isFirstHighlighted = highlightStart !== null && lineNum === highlightStart;

          const trimmed = line.trim();
          const isComment =
            trimmed.startsWith("--") ||
            trimmed.startsWith("/-") ||
            trimmed.endsWith("-/");
          const isDecl =
            /^(theorem|def|inductive|structure|abbrev|namespace|end|import|open)\b/.test(
              trimmed,
            );

          return (
            <div
              key={lineNum}
              ref={isFirstHighlighted ? highlightRef : null}
              className={`flex px-3 ${
                isHighlighted
                  ? "border-l-2 border-amber-400 bg-amber-400/15"
                  : "border-l-2 border-transparent hover:bg-slate-800/40"
              }`}
            >
              <span className="mr-4 w-9 shrink-0 select-none text-right text-slate-500">
                {lineNum}
              </span>
              <span
                className={`whitespace-pre ${
                  isComment
                    ? "text-emerald-300/80"
                    : isDecl
                      ? "text-sky-300"
                      : "text-slate-100"
                }`}
              >
                {line.length > 0 ? line : " "}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
