import { describe, expect, it } from "vite-plus/test";

import { filterDirectConversation, type DirectConversationMessage } from "./directConversation.ts";

interface Entry {
  readonly id: string;
  readonly message: DirectConversationMessage | null;
  readonly runId: string | null;
}

const user = (
  id: string,
  runId: string | null,
  extra: Partial<DirectConversationMessage> = {},
): Entry => ({ id, runId, message: { role: "user", runId, ...extra } });
const reply = (id: string, runId: string | null): Entry => ({
  id,
  runId,
  message: { role: "assistant", runId },
});
const work = (id: string, runId: string): Entry => ({ id, runId, message: null });

const run = (entries: ReadonlyArray<Entry>) =>
  filterDirectConversation(
    entries,
    (entry) => entry.message,
    (entry) => entry.runId,
  ).map((entry) => entry.id);

describe("filterDirectConversation", () => {
  it("keeps your question with its reply and work, and drops an agent-sent run", () => {
    expect(
      run([
        user("q1", "r1", { createdBy: "user" }),
        work("w1", "r1"),
        reply("a1", "r1"),
        user("q2", "r2", { createdBy: "agent", senderThreadId: "t" }),
        work("w2", "r2"),
        reply("a2", "r2"),
      ]),
    ).toEqual(["q1", "w1", "a1"]);
  });

  it("drops scheduled, system and linked-sender turns", () => {
    expect(
      run([
        user("q1", "r1", { scheduledTaskId: "s" }),
        reply("a1", "r1"),
        user("q2", "r2", { createdBy: "system" }),
        user("q3", "r3", { linkedSender: {} }),
        user("q4", "r4", { idleCompaction: {} }),
      ]),
    ).toEqual([]);
  });

  it("keeps a message with no recorded author", () => {
    expect(run([user("q1", null), reply("a1", null)])).toEqual(["q1", "a1"]);
  });

  it("hides an agent message that steers into your run and keeps the run", () => {
    expect(
      run([user("q1", "r1"), user("s1", "r1", { createdBy: "agent" }), reply("a1", "r1")]),
    ).toEqual(["q1", "a1"]);
  });

  it("keeps a run whose user message is not loaded", () => {
    expect(run([reply("a1", "r9"), work("w9", "r9")])).toEqual(["a1", "w9"]);
  });
});
