import assert from "node:assert/strict";
import { test } from "node:test";
import {
  HIRING_CHANNELS,
  buildHiringPosts,
  isHiringChannel,
} from "../src/lib/hiringPostTexts.ts";

const FULL = {
  salon: "Luxe Nails",
  city: "Houston, TX",
  skills: "acrylic, gel-X, pedicure",
  pay: "6/4 split, keep 100% tips",
  schedule: "full-time Tue–Sat",
  perks: "busy salon, fair turns, supplies provided",
  contact: "call/text (713) 555-0100",
};

test("every channel yields three distinct posts with the five answers up front", () => {
  for (const channel of HIRING_CHANNELS) {
    const posts = buildHiringPosts({ ...FULL, channel: channel.value });
    assert.equal(posts.length, 3);
    assert.equal(new Set(posts).size, 3);
    for (const post of posts) {
      assert.ok(post.includes("Luxe Nails"), post);
      assert.ok(post.includes("Houston, TX"), post);
      assert.ok(post.includes("acrylic, gel-X, pedicure"), post);
      assert.ok(post.includes("6/4 split, keep 100% tips"), post);
      assert.ok(post.includes("(713) 555-0100"), post);
      assert.ok(post.length <= 700, `${post.length}: ${post}`);
      // Never discriminatory, never a fee to start, never prepaid
      // client money, never invented numbers beyond the owner's.
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|gift card|membership|young|female only|male only|vietnamese only|good[- ]looking|under \d/i.test(
          post,
        ),
        post,
      );
    }
    assert.ok(isHiringChannel(channel.value));
  }
  assert.equal(isHiringChannel("craigslist"), false);
});

test("pay is only ever the owner's own words — blank asks to message", () => {
  for (const channel of HIRING_CHANNELS) {
    const posts = buildHiringPosts({
      salon: "Luxe Nails",
      channel: channel.value,
    });
    for (const post of posts) {
      assert.ok(!/\$\d|split|%/.test(post), post);
      assert.ok(/nhắn tin để biết chi tiết|message us for pay details/i.test(post), post);
    }
  }
});

test("channel tone: Vietnamese group, full job board, short instagram", () => {
  const group = buildHiringPosts({ ...FULL, channel: "facebook-group" });
  assert.ok(group.every((p) => /cần thợ|tìm thêm thợ/i.test(p)));
  assert.ok(group.every((p) => /bằng nail/i.test(p)));

  const board = buildHiringPosts({ ...FULL, channel: "job-board" });
  assert.ok(board.every((p) => /license/i.test(p)));
  assert.ok(board.every((p) => /equal opportunity/i.test(p)));

  const insta = buildHiringPosts({ ...FULL, channel: "instagram" });
  assert.ok(insta.every((p) => /hiring|join our team/i.test(p)));
  assert.ok(
    Math.max(...insta.map((p) => p.length)) <
      Math.max(...board.map((p) => p.length)),
  );
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const posts = buildHiringPosts({ salon: "  ", channel: "job-board" });
  assert.ok(posts.every((p) => p.includes("our salon")));
  const shuffled = buildHiringPosts({
    salon: "",
    channel: "job-board",
    seed: 1,
  });
  assert.notEqual(shuffled[0], posts[0]);
  assert.deepEqual([...shuffled].sort(), [...posts].sort());
});
