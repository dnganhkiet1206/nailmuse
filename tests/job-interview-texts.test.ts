import assert from "node:assert/strict";
import { test } from "node:test";
import {
  JOB_INTERVIEW_MOMENTS,
  buildJobInterviewTexts,
  isJobInterviewMoment,
} from "../src/lib/jobInterviewTexts.ts";
import { freeToolSignupHref, activationNextHref } from "../src/lib/freeToolActivation.ts";

const FULL = {
  salon: "Luxe Nails",
  clientName: "Megan",
  occasionPlan: "your interview this week",
  lookPlan: "sheer nude, short and polished",
  servicePlan: "a structured gel manicure",
  perkPlan: "a free paraffin dip on us",
  timesPlan: "Tue 10am or Thu 2pm",
  contact: "555-0100",
};

test("every moment yields three distinct complete texts, no banned offers", () => {
  for (const moment of JOB_INTERVIEW_MOMENTS) {
    const texts = buildJobInterviewTexts({ ...FULL, moment: moment.value });
    assert.equal(texts.length, 3);
    assert.equal(new Set(texts).size, 3);
    for (const text of texts) {
      assert.ok(text.length <= 900, `${text.length}: ${text}`);
      assert.ok(
        !/undefined|NaN|\[object|deposit|prepay|prepaid|gift card|membership|% off|fee\b|charge|alcohol|wine|discount|guarantee|you will get the job|scrape/i.test(text),
        text,
      );
      assert.ok(/Luxe Nails/.test(text), text);
    }
  }
});

test("moment wording matches the job", () => {
  assert.ok(isJobInterviewMoment("interview-week"));
  assert.ok(!isJobInterviewMoment("bridal-party"));
  const week = buildJobInterviewTexts({ ...FULL, moment: "interview-week" });
  for (const text of week) {
    assert.ok(/interview this week/i.test(text), text);
    assert.ok(/sheer nude/i.test(text), text);
  }
  const round = buildJobInterviewTexts({ ...FULL, moment: "final-round" });
  for (const text of round) {
    assert.ok(/Tue 10am or Thu 2pm/.test(text), text);
    assert.ok(/reply 1 or 2/i.test(text), text);
  }
  const first = buildJobInterviewTexts({
    ...FULL,
    occasionPlan: "your first week at the new job",
    moment: "first-week",
  });
  for (const text of first) {
    assert.ok(/Megan/.test(text), text);
    assert.ok(/new job|first week/i.test(text), text);
    assert.ok(!/guilt|hurry|last chance/i.test(text), text);
  }
  assert.ok(first.some((text) => /rhythm/i.test(text)), first.join("\n"));
});

test("blank fields never invent an occasion, look, service, perk or slot", () => {
  for (const moment of JOB_INTERVIEW_MOMENTS) {
    const texts = buildJobInterviewTexts({ salon: "  ", moment: moment.value });
    for (const text of texts) {
      assert.ok(
        !/\$\d|interview this week|sheer nude|structured gel|paraffin dip|Tue 10am|reply 1 or 2/i.test(text),
        text,
      );
      assert.ok(/our salon/.test(text), text);
    }
  }
});

test("owner chips are used only when the owner picks them", () => {
  const withChips = buildJobInterviewTexts({
    salon: "Luxe Nails",
    perkPlan: "a free accent nail on us",
    moment: "interview-week",
  });
  for (const text of withChips) {
    assert.ok(/accent nail/.test(text), text);
    assert.ok(!/\$\d/.test(text), text);
  }
});

test("activation carries the owner into the job interview campaign", () => {
  assert.equal(
    activationNextHref("job-interview"),
    "/app/campaigns?type=job_interview",
  );
  assert.ok(
    freeToolSignupHref("job-interview", "Luxe Nails").includes("from=job-interview"),
  );
});

test("seed shuffles deterministically", () => {
  const a = buildJobInterviewTexts({ ...FULL, moment: "interview-week", seed: 1 });
  const b = buildJobInterviewTexts({ ...FULL, moment: "interview-week", seed: 1 });
  assert.deepEqual(a, b);
  const c = buildJobInterviewTexts({ ...FULL, moment: "interview-week", seed: 0 });
  assert.notDeepEqual(a, c);
});
