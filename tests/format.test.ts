import assert from "node:assert/strict";
import test from "node:test";
import { contentToText } from "../src/lib/format.ts";
import type { ContentItem } from "../src/lib/types.ts";

function item(patch: Partial<ContentItem>): ContentItem {
  return {
    id: 1, userId: 1, kind: "post", title: "", hook: "Hook", body: "Body",
    hashtags: ["#nails"], cta: "Book Tuesday", visualIdea: "", bestTime: "",
    channel: "", tips: [], status: "new", feedback: "", createdAt: "",
    ...patch,
  } as ContentItem;
}

test("copy/publish text includes hook, body, CTA and hashtags", () => {
  assert.equal(contentToText(item({})), "Hook\n\nBody\n\nBook Tuesday\n\n#nails");
});

test("campaign copy includes CTA; email keeps subject", () => {
  assert.equal(
    contentToText(item({ kind: "campaign", channel: "Email", hook: "Subject", hashtags: [] })),
    "Subject: Subject\n\nBody\n\nBook Tuesday",
  );
  assert.equal(
    contentToText(item({ kind: "campaign", channel: "SMS", hashtags: [] })),
    "Body\n\nBook Tuesday",
  );
});
