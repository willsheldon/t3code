import { describe, expect, it } from "vite-plus/test";

import type { TimelineEntry } from "../../session-logic";
import type { ChatMessage } from "../../types";
import { filterDirectConversation } from "./directConversation";

const message = (
  id: string,
  role: ChatMessage["role"],
  runId: string | null,
  extra: Partial<ChatMessage> = {},
): TimelineEntry =>
  ({
    id,
    kind: "message",
    createdAt: "2026-11-30T00:00:00.000Z",
    message: {
      id,
      role,
      text: id,
      runId,
      streaming: false,
      createdAt: "2026-11-30T00:00:00.000Z",
      updatedAt: "2026-11-30T00:00:00.000Z",
      ...extra,
    },
  }) as unknown as TimelineEntry;

const work = (id: string, runId: string): TimelineEntry =>
  ({
    id,
    kind: "work",
    createdAt: "2026-11-30T00:00:00.000Z",
    entry: { id, runId },
  }) as unknown as TimelineEntry;

const ids = (entries: ReadonlyArray<TimelineEntry>) => entries.map((entry) => entry.id);

describe("filterDirectConversation", () => {
  it("keeps your question and its reply, and drops agent-sent turns", () => {
    const entries = [
      message("q1", "user", "run-1", { createdBy: "user" }),
      work("w1", "run-1"),
      message("a1", "assistant", "run-1"),
      message("q2", "user", "run-2", { createdBy: "agent", senderThreadId: "thread-x" as never }),
      work("w2", "run-2"),
      message("a2", "assistant", "run-2"),
    ];
    expect(ids(filterDirectConversation(entries))).toEqual(["q1", "w1", "a1"]);
  });

  it("treats a message with no recorded author as yours", () => {
    const entries = [message("q1", "user", null), message("a1", "assistant", null)];
    expect(filterDirectConversation(entries)).toBe(entries);
  });

  it("drops scheduled and system messages", () => {
    const entries = [
      message("q1", "user", "run-1", { createdBy: "user", scheduledTaskId: "task-1" as never }),
      message("a1", "assistant", "run-1"),
      message("q2", "user", "run-2", { createdBy: "system" }),
      message("a2", "assistant", "run-2"),
    ];
    expect(filterDirectConversation(entries)).toEqual([]);
  });

  it("keeps a run you started when an agent message steers into it, minus that message", () => {
    const entries = [
      message("q1", "user", "run-1", { createdBy: "user" }),
      message("s1", "user", "run-1", { createdBy: "agent" }),
      message("a1", "assistant", "run-1"),
    ];
    expect(ids(filterDirectConversation(entries))).toEqual(["q1", "a1"]);
  });

  it("keeps a run whose user message is not loaded", () => {
    const entries = [message("a1", "assistant", "run-9"), work("w9", "run-9")];
    expect(filterDirectConversation(entries)).toBe(entries);
  });
});
