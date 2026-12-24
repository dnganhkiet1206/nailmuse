import assert from "node:assert/strict";
import test from "node:test";
import {
  PLANS,
  entitlementsFor,
  planHasFeature,
  planRequiredBody,
  requiredPlanFor,
} from "../src/lib/plans.ts";

test("plans differ by features, not only generations", () => {
  const free = entitlementsFor("free");
  const starter = entitlementsFor("starter");
  const pro = entitlementsFor("pro");
  // Core money work stays free.
  assert.equal(free.maxClients, 100);
  assert.equal(free.publishChannels, 0);
  for (const feature of [
    "direct_publishing", "auto_weekly", "tracking_links",
    "money_report", "client_import",
  ] as const) {
    assert.equal(planHasFeature("free", feature), false, feature);
    assert.equal(planHasFeature("starter", feature), true, feature);
    assert.equal(planHasFeature("pro", feature), true, feature);
  }
  // Pro-only automation + scale.
  assert.equal(planHasFeature("starter", "auto_approve"), false);
  assert.equal(planHasFeature("pro", "auto_approve"), true);
  assert.equal(starter.publishChannels, 1);
  assert.equal(pro.publishChannels, 3);
  assert.ok(starter.maxClients > free.maxClients);
  assert.ok(pro.maxClients > starter.maxClients);
  // Demo previews paid workflow; unknown plans fall back to free.
  assert.equal(planHasFeature("demo", "auto_approve"), true);
  assert.equal(planHasFeature("bogus-plan", "direct_publishing"), false);
  assert.equal(entitlementsFor("bogus-plan").maxClients, 100);
});

test("pricing copy matches entitlements (EN + VI)", () => {
  const byId = Object.fromEntries(PLANS.map((p) => [p.id, p]));
  assert.match(byId.free.features.join(" "), /loyalty/i);
  assert.match(byId.free.features.join(" "), /100 clients/);
  assert.doesNotMatch(byId.free.features.join(" "), /direct publishing/i);
  assert.match(byId.starter.features.join(" "), /1 channel/);
  assert.match(byId.starter.features.join(" "), /money report/i);
  assert.match(byId.pro.features.join(" "), /all 3 channels/);
  assert.match(byId.pro.features.join(" "), /auto-approve/i);
  for (const plan of PLANS) {
    assert.equal(plan.featuresVi.length, plan.features.length, plan.id);
  }
});

test("plan_required body gives one-tap upgrade path", () => {
  const body = planRequiredBody("tracking_links");
  assert.equal(body.error, "plan_required");
  assert.equal(body.requiredPlan, "starter");
  assert.equal(body.upgradeUrl, "/app/settings#plan");
  assert.match(body.message, /Starter/);
  assert.equal(requiredPlanFor("auto_approve"), "pro");
});
