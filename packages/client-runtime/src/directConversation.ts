export interface DirectConversationMessage {
  readonly role: string;
  readonly runId: string | null | undefined;
  readonly createdBy?: string | undefined;
  readonly senderThreadId?: unknown;
  readonly linkedSender?: unknown;
  readonly scheduledTaskId?: unknown;
  readonly idleCompaction?: unknown;
}

function isDirectUserMessage(message: DirectConversationMessage): boolean {
  return (
    (message.createdBy ?? "user") === "user" &&
    message.senderThreadId === undefined &&
    message.linkedSender === undefined &&
    message.scheduledTaskId === undefined &&
    message.idleCompaction === undefined
  );
}

/**
 * Keeps what the user asked in a thread and the run each question started.
 * A run is dropped only when every user message in it came from an agent, a
 * schedule or the system, so a run with no loaded user message stays shown.
 * `messageOf` returns an entry's message, or null for any other entry.
 */
export function filterDirectConversation<Entry>(
  entries: ReadonlyArray<Entry>,
  messageOf: (entry: Entry) => DirectConversationMessage | null,
  runIdOf: (entry: Entry) => string | null | undefined,
): ReadonlyArray<Entry> {
  const directRuns = new Set<string>();
  const indirectRuns = new Set<string>();
  for (const entry of entries) {
    const message = messageOf(entry);
    if (message?.role !== "user" || message.runId == null) continue;
    (isDirectUserMessage(message) ? directRuns : indirectRuns).add(message.runId);
  }
  if (indirectRuns.size === 0) return entries;
  return entries.filter((entry) => {
    const message = messageOf(entry);
    if (message?.role === "user") return isDirectUserMessage(message);
    const runId = runIdOf(entry);
    return runId == null || !indirectRuns.has(runId) || directRuns.has(runId);
  });
}
