import assert from "node:assert/strict";
import { test } from "node:test";
import {
  isCarouselFormat,
  isVerticalFormat,
  platformDotClass,
  postCardScene,
} from "../src/lib/postCardScene.ts";

test("scene follows the post's own words, not a repeated stock visual", () => {
  assert.equal(
    postCardScene({ hook: "Before vs. after: the reset", body: "" }, 0).kind,
    "beforeAfter",
  );
  assert.equal(
    postCardScene({ hook: "Chrome, but make it everyday", body: "" }, 1).kind,
    "chrome",
  );
  assert.equal(
    postCardScene({ hook: "Pedicure season, done right", body: "" }, 2).kind,
    "pedicure",
  );
  assert.equal(
    postCardScene({ hook: "Open chairs today 2–5pm", body: "" }, 3).kind,
    "openChairs",
  );
  assert.equal(
    postCardScene({ hook: "Ask happy clients for a Google review", body: "" }, 4)
      .kind,
    "review",
  );
  assert.equal(
    postCardScene({ hook: "Your sign to book that fresh set", body: "" }, 5)
      .kind,
    "freshSet",
  );
});

test("hook wins over words merely mentioned in the caption body", () => {
  assert.equal(
    postCardScene(
      {
        hook: "Your sign to book that fresh set",
        body: "Before vs. after photos inside — clients leave us reviews too.",
      },
      0,
    ).kind,
    "freshSet",
  );
  assert.equal(
    postCardScene(
      { hook: "Not sure what to ask for?", body: "Our techs love a good review." },
      1,
    ).kind,
    "freshSet",
  );
  // "Start" must not read as "star".
  assert.equal(
    postCardScene(
      {
        hook: "Not sure what to ask for? Start here.",
        body: "Bring us a vibe.",
        visualIdea: "Carousel: design ideas (cat-eye, chrome French).",
      },
      2,
    ).kind,
    "chrome",
  );
});

test("neighbouring cards never share a palette", () => {
  const palettes = Array.from({ length: 7 }, (_, i) =>
    postCardScene({ hook: "Fresh set", body: "" }, i).palette,
  );
  assert.equal(new Set(palettes).size, 7);
  for (let i = 1; i < palettes.length; i++) {
    assert.notEqual(palettes[i], palettes[i - 1]);
  }
});

test("platform and format cues", () => {
  assert.match(platformDotClass("Instagram"), /linear-gradient/);
  assert.match(platformDotClass("Facebook"), /1877f2/);
  assert.match(platformDotClass("Google Business Profile"), /4285f4/);
  assert.equal(isVerticalFormat("Instagram", "Reel"), true);
  assert.equal(isVerticalFormat("TikTok", "Short video"), true);
  assert.equal(isVerticalFormat("Facebook", "Carousel"), false);
  assert.equal(isCarouselFormat("Carousel"), true);
  assert.equal(isCarouselFormat("Single image"), false);
});
