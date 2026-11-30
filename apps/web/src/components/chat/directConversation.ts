import type { TimelineEntry } from "../../session-logic";
import type { ChatMessage } from "../../types";

function isDirectUserMessage(message: ChatMessage): boolean {
  return (
    (message.createdBy ?? "user") === "user" &&
    message.senderThreadId === undefined &&
    message.linkedSender === undefined &&
    message.scheduledTaskId === undefined &&
    message.idleCompaction === undefined
  );
}

function entryRunId(entry: TimelineEntry) {
  switch (entry.kind) {
    case "message":
      return entry.message.runId;
    case "proposed-plan":
      return entry.proposedPlan.runId;
    case "work":
      return entry.entry.runId ?? null;
    case "event":
      return entry.projectedItem.item.runId;
    default:
      return entry.runId;
  }
}

/**
 * Keeps what the user asked in this thread and the run each question started.
 * A run is dropped only when every user message in it came from an agent, a
 * schedule or the system, so a run with no visible user message stays shown.
 */
export function filterDirectConversation(
  entries: ReadonlyArray<TimelineEntry>,
): ReadonlyArray<TimelineEntry> {
  const directRuns = new Set<string>();
  const indirectRuns = new Set<string>();
  for (const entry of entries) {
    if (entry.kind !== "message" || entry.message.role !== "user") continue;
    const runId = entry.message.runId;
    if (runId === null) continue;
    (isDirectUserMessage(entry.message) ? directRuns : indirectRuns).add(runId);
  }
  const hiddenRuns = new Set([...indirectRuns].filter((runId) => !directRuns.has(runId)));
  if (indirectRuns.size === 0) return entries;
  return entries.filter((entry) => {
    if (entry.kind === "message" && entry.message.role === "user") {
      return isDirectUserMessage(entry.message);
    }
    const runId = entryRunId(entry);
    return runId === null || !hiddenRuns.has(runId);
  });
}
