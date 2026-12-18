// Run with Bun, Playwright and a local Chrome. Every test gets a fresh browser profile.
import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from "bun:test";
import { chromium } from "playwright";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const app = new URL("../study-hq/assets/index.html", import.meta.url).href;
const script = new URL("../study-hq/scripts/lesson.py", import.meta.url).pathname;
const lesson = {
  name: "Room averages",
  goal: "Which total belongs in the denominator?",
  steps: [
    { title: "Two rooms", body: "One has two people. The other has eight." },
    {
      title: "Pool their time",
      body: "The people waited 20 minutes in total.",
      prompt: "Mean wait per person?",
      answer: "Two minutes.",
    },
  ],
};
let browser, page, errors;

beforeAll(async () => {
  browser = await chromium.launch({ channel: "chrome" });
});
beforeEach(async () => {
  page = await browser.newPage();
  errors = [];
  page.setDefaultTimeout(2500);
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route(/^https?:/, (route) => route.abort());
});
afterEach(async () => {
  await page.context().close();
  expect(errors).toEqual([]);
});
afterAll(async () => {
  await browser?.close();
});

const readState = () => page.evaluate(() => JSON.parse(localStorage.getItem("projects-study-hq-local-v1")));
const button = (name) => page.getByRole("button", { name, exact: true });
const ask = async (question) => {
  const input = page.getByRole("textbox", { name: "Follow-up question" });
  if (!(await input.isVisible())) await page.getByText("Ask about this step").click();
  await input.fill(question);
  await input.press("Enter");
};

test("mobile reading, handoff, and resume preserve the question without awarding credit", async () => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(app);
  expect(await page.locator(".narrow-goal").isVisible()).toBe(true);
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(375);
  await page.getByText("Try a prediction").click();
  await page.getByText("See what happens").click();
  await button("Continue →").click();
  const here = await page.innerText("#lessonTitle");
  await ask("Why count all flags?");
  const text = await page.inputValue("#exchange");
  expect(text).toContain(here);
  expect(text).toContain("Why count all flags?");
  await page.reload();
  expect(await page.innerText("#lessonTitle")).toBe(here);
  expect(await page.isVisible("#reviewPanel")).toBe(false);
  await button("Catch me up").click();
  expect(await page.innerText("#recapBody")).toContain("990 good messages");
  expect(await page.innerText("#recapBody")).not.toContain("99 mistakes");
  await button("Back to this step").click();
  expect(await page.innerText("#lessonTitle")).toBe(here);
  expect(Object.values((await readState()).items).every((i) => i.history.length === 0)).toBe(true);
});

test("bad import is recoverable and new subjects and inbox entries stay separate", async () => {
  await page.goto(app);
  await button("New lesson").click();
  await button("Enter lesson").click();
  await page.fill("#exchange", JSON.stringify({ ...lesson, steps: [{ title: "Missing body" }] }));
  await button("Add lesson").click();
  expect(await page.innerText("#transferError")).toContain("step 1");
  await page.fill("#exchange", JSON.stringify(lesson));
  await button("Add lesson").click();
  await button("Show dashboard").click();
  await page.fill("#inboxIn", "Why weight by size?");
  await button("Park it").click();
  await page.reload();
  await button("Show dashboard").click();
  expect(await page.innerText("#lessonTitle")).toBe(lesson.steps[0].title);
  expect(await page.innerText("#inboxList")).toContain("weight by size");
  await button("Spam filters").click();
  expect(await page.innerText("#inboxList")).not.toContain("weight by size");
  expect(Object.keys((await readState()).subjects)).toHaveLength(2);
});

test("a paraphrase can be self-graded and a successful retry preserves the miss", async () => {
  await page.goto(app);
  const first = await page.innerText("#lessonTitle");
  await button("Continue →").click();
  await button("Show dashboard").click();
  await page.click("#goBtn");
  for (const result of ["I missed it", "I got it", "I got it", "I got it"]) {
    await page.fill("#gAns", "In my own words");
    await page.click("#gSubmit");
    await button(result).click();
    await page.click("#gNext");
  }
  await button("Revisit " + first).click();
  expect(await page.innerText("#lessonTitle")).toBe(first);
  const data = await readState();
  const [session] = Object.values(data.sessions);
  expect(session.firstTryAcc).toBeCloseTo(2 / 3);
  const miss = Object.values(data.items).find((it) => it.history.length === 2);
  expect(miss.history.map((h) => [h.correct, h.firstTry])).toEqual([
    [false, true],
    [true, false],
  ]);
  expect(data.topics[miss.topicId].firstTryAcc).toBe(0);
  expect(miss.intervalIndex).toBe(0);
  expect(await page.isDisabled("#goBtn")).toBe(true);
});

test("generated lessons are standalone, exclude private fields and render literal text", async () => {
  const dir = await mkdtemp(join(tmpdir(), "hq-test-"));
  const raw = join(dir, "lesson.json"),
    html = join(dir, "index.html");
  const build = () => Bun.spawnSync(["uv", "run", script, raw, html]);
  await Bun.write(raw, JSON.stringify({ ...lesson, steps: [] }));
  expect(build().exitCode).not.toBe(0);
  const body = "</script><b>Keep this as text</b>";
  await Bun.write(
    raw,
    JSON.stringify({ ...lesson, notes: "private notes", steps: [{ title: "Read", body, cue: "Start small." }] }),
  );
  expect(build().exitCode).toBe(0);
  expect(build().exitCode).not.toBe(0);
  expect(await Bun.file(html).text()).not.toContain("private notes");
  await page.goto(pathToFileURL(html).href);
  expect(await page.innerText("#lesson")).toContain(body);
  await button("Catch me up").click();
  expect(await page.innerText("#recapBody")).toBe("Start small.");
});

async function hosted(mode) {
  await page.addInitScript(
    ({ lesson, mode }) => {
      const docs = {
        subjects: {
          p: {
            name: "Existing",
            toys: [
              {
                title: "Printer",
                currentLevel: 1,
                levels: [
                  {
                    n: 1,
                    title: "Label",
                    problem: "Where did the job go?",
                    real: "worker",
                    reading: [{ title: "Manual", url: "https://example.org/docs" }],
                  },
                ],
              },
            ],
          },
          q: { name: lesson.name, lesson },
        },
        topics: { topic: { subjectId: "p", cluster: "Work", name: "Jobs", mastery: 0 } },
        items: {
          job: {
            subjectId: "p",
            topicId: "topic",
            prompt: "Explain a retry",
            format: "explain",
            answer: "Try again.",
          },
        },
      };
      window.writes = [];
      const db = {
        collection: (c) => ({
          onSnapshot: (fn) =>
            fn({ docs: Object.entries(docs[c] || {}).map(([id, data]) => ({ id, data: () => data })) }),
          add: async (data) => window.writes.push({ c, data }),
        }),
        doc: (c) => ({
          onSnapshot: (fn) => fn({ exists: false }),
          update: async (data) => window.writes.push({ c, data }),
        }),
      };
      window.claude = {
        use: async (name) => {
          if (name === "db") return mode === "offline" ? null : db;
          if (name === "sample")
            return {
              json: async (prompt) => {
                if (mode === "slow")
                  return new Promise((resolve) => (window.done = () => resolve({ correct: true })));
                if (prompt.includes("Grade")) return { correct: "false" };
                return {
                  answer: prompt.includes("How many people?") ? "Ten people." : "Look at the two rooms.",
                };
              },
            };
          throw Error("No optional capability");
        },
      };
    },
    { lesson, mode },
  );
  await page.goto(app);
}

test("hosted v1 toys, tutor follow-up and ambiguous grading coexist without local writes", async () => {
  await hosted("normal");
  expect(await page.innerText("#toyBox")).toContain("Where did the job go?");
  expect(await page.getByText("Manual").getAttribute("href")).toBe("https://example.org/docs");
  await button("Room averages").click();
  await button("Catch me up").click();
  expect(await page.innerText("#recapBody")).toContain("Two rooms");
  await page.keyboard.press("Escape");
  await ask("How many people?");
  await page.getByText("Ten people.").waitFor();
  await button("Continue →").click();
  await button("Back").click();
  await button("Show dashboard").click();
  await button("Continue with another agent").click();
  expect(await page.inputValue("#exchange")).toContain("Ten people.");
  await page.click("#dismiss");
  await button("Existing").click();
  await page.click("#goBtn");
  await page.fill("#gAns", "Do it over.");
  await page.click("#gSubmit");
  await button("I got it").click();
  await page.click("#gNext");
  await page.click("#gClose");
  expect(await page.evaluate(() => window.writes.find((w) => w.c === "sessions").data.firstTryAcc)).toBe(1);
  expect(await readState()).toBeNull();
});

test("ending before a grade arrives leaves no attempt and ignores the stale response", async () => {
  await hosted("slow");
  await page.click("#goBtn");
  await page.fill("#gAns", "A possible answer.");
  await page.click("#gSubmit");
  await page.click("#gEnd");
  await page.evaluate(() => window.done());
  expect(await page.locator("#gNext").count()).toBe(0);
  expect(await page.evaluate(() => window.writes)).toEqual([]);
});

test("an unavailable hosted database never silently substitutes local example data", async () => {
  await hosted("offline");
  expect(await page.isVisible("#status")).toBe(true);
  expect(await page.isVisible("#lesson")).toBe(false);
  expect(await page.isVisible("#newLesson")).toBe(false);
});
