import {
  FREE_TOOL_CALCULATOR_NOTE,
  FREE_TOOL_TEMPLATE_NOTE,
} from "@/lib/freeTools";

/**
 * Bilingual honesty note shown on the free-tools hub and every free tool:
 * ready-made rotating templates (or plain arithmetic), not live AI.
 */
export default function FreeToolHonestyNote({
  variant = "template",
}: {
  variant?: "template" | "calculator";
}) {
  const note =
    variant === "calculator"
      ? FREE_TOOL_CALCULATOR_NOTE
      : FREE_TOOL_TEMPLATE_NOTE;
  return (
    <div className="mt-4 rounded-2xl border border-line bg-white/5 px-4 py-3 text-xs leading-relaxed text-muted">
      <p>{note.en}</p>
      <p lang="vi" className="mt-1.5">
        {note.vi}
      </p>
    </div>
  );
}
