import { filterDirectConversation as filterEntries } from "@t3tools/client-runtime/direct-conversation";

import type { TimelineEntry } from "../../session-logic";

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

export function filterDirectConversation(
  entries: ReadonlyArray<TimelineEntry>,
): ReadonlyArray<TimelineEntry> {
  return filterEntries(
    entries,
    (entry) => (entry.kind === "message" ? entry.message : null),
    entryRunId,
  );
}
