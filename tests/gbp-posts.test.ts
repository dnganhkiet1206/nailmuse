import assert from "node:assert/strict";
import { test } from "node:test";
import { GBP_GOALS, buildGbpPosts, gbpCta, isGbpGoal } from "../src/lib/gbpPosts.ts";

test("every goal yields three distinct, local, copy-ready posts", () => {
  for (const goal of GBP_GOALS) {
    const posts = buildGbpPosts({
      salon: "Luxe Nails",
      city: "Austin, TX",
      service: "Gel-X sets",
      goal: goal.value,
    });
    assert.equal(posts.length, 3);
    assert.equal(new Set(posts).size, 3);
    for (const post of posts) {
      assert.ok(post.includes("Luxe Nails"), post);
      assert.ok(post.includes("Austin, TX"), post);
      assert.ok(post.includes("Gel-X sets"), post);
      assert.ok(post.length >= 80 && post.length <= 400, `${post.length}: ${post}`);
      assert.ok(!post.includes("#"), "GBP posts should not stuff hashtags");
      assert.ok(!/undefined|NaN|\[object/.test(post), post);
    }
    assert.ok(["Book", "Learn more"].includes(gbpCta(goal.value)));
  }
});

test("empty inputs fall back cleanly and shuffle rotates", () => {
  const posts = buildGbpPosts({ salon: "  ", city: "", service: "", goal: "open-slots" });
  assert.ok(posts.every((p) => p.includes("our salon") && p.includes("gel manicures")));
  const shuffled = buildGbpPosts({ salon: "", city: "", service: "", goal: "open-slots", seed: 1 });
  assert.notEqual(shuffled[0], posts[0]);
  assert.deepEqual(new Set(shuffled), new Set(posts));
});

test("long inputs are capped and goal guard works", () => {
  const posts = buildGbpPosts({
    salon: "A".repeat(200),
    city: "B".repeat(200),
    service: "C".repeat(200),
    goal: "showcase",
  });
  assert.ok(posts.every((p) => p.length < 600));
  assert.equal(isGbpGoal("open-slots"), true);
  assert.equal(isGbpGoal("spam"), false);
});
