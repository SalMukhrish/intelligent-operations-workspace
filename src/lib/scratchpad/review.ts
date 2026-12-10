export type ReviewCandidateKind =
  | "Task"
  | "Quick Todo"
  | "Note"
  | "Decision"
  | "Link"
  | "Follow-up";

export type ReviewCandidate = {
  kind: ReviewCandidateKind;
  text: string;
};

export type ScratchpadReview = {
  summary: string;
  candidates: ReviewCandidate[];
  risks: string[];
  nextSteps: string[];
};

function classifyLine(line: string): ReviewCandidateKind {
  const value = line.trim();
  if (/https?:\/\//i.test(value)) return "Link";
  if (/^(decide|decision|we will|agreed)\b/i.test(value)) return "Decision";
  if (/^(follow[- ]?up|check later|revisit)\b/i.test(value)) return "Follow-up";
  if (
    /^(task|implement|build|fix|deliver)\b/i.test(value) ||
    value.length > 80
  ) {
    return "Task";
  }
  if (/^(todo|call|email|send|buy|pay)\b/i.test(value) || value.length < 48) {
    return "Quick Todo";
  }
  return "Note";
}

export function buildScratchpadReview(content: string): ScratchpadReview {
  const notes = content.trim();
  const lines = notes
    .split(/\n+/)
    .map((line) => line.replace(/^[-*•]\s+/, "").trim())
    .filter((line) => line.length >= 2)
    .slice(0, 12);

  const candidates = lines.map((text) => ({
    kind: classifyLine(text),
    text: text.slice(0, 200),
  }));

  const risks: string[] = [];
  if (!notes) risks.push("No content to review.");
  if (candidates.some((row) => row.kind === "Decision")) {
    risks.push("Confirm decision wording before recording it as context.");
  }

  const nextSteps = candidates.slice(0, 4).map((row) => {
    if (row.kind === "Task") return `Create a task from “${row.text}”.`;
    if (row.kind === "Quick Todo")
      return `Add a same-day item for “${row.text}”.`;
    if (row.kind === "Note") return `Save “${row.text}” as a local note.`;
    return `Review “${row.text}” before routing it.`;
  });

  return {
    summary: notes
      ? `Classified ${candidates.length} candidate line${candidates.length === 1 ? "" : "s"} from the current scratchpad surface.`
      : "The current surface is empty.",
    candidates,
    risks,
    nextSteps,
  };
}
