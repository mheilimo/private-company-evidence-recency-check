#!/usr/bin/env node
"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const puppeteer = require("puppeteer-core");

const executablePath = process.env.CHROME_PATH;
if (!executablePath) throw new Error("CHROME_PATH is required");

(async () => {
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--disable-dev-shm-usage"],
  });

  try {
    const page = await browser.newPage();
    const viewportWidth = Number(process.env.VIEWPORT_WIDTH || 1440);
    const viewportHeight = Number(process.env.VIEWPORT_HEIGHT || 1080);
    await page.setViewport({ width: viewportWidth, height: viewportHeight, deviceScaleFactor: 1 });
    const consoleErrors = [];
    const pageErrors = [];
    const requests = [];
    page.on("console", (message) => {
      if (message.type() === "error") consoleErrors.push(message.text());
    });
    page.on("pageerror", (error) => pageErrors.push(error.message));
    page.on("request", (request) => requests.push(request.url()));

    const testUrl = process.env.TEST_URL || pathToFileURL(path.join(__dirname, "index.html")).href;
    const response = await page.goto(testUrl, { waitUntil: "load" });
    if (response) assert.equal(response.status(), 200);
    assert.equal(await page.title(), "Private Company Evidence Recency Check");
    assert.equal(await page.$$eval("#dimension option", (items) => items.length), 12);
    assert.equal(await page.$eval("#total-count", (node) => node.textContent), "0");
    assert.equal(await page.$eval("#copy-button", (button) => button.disabled), true);

    await page.click("#example-button");
    assert.equal(await page.$eval("#total-count", (node) => node.textContent), "3");
    assert.equal(await page.$eval("#due-count", (node) => node.textContent), "2");
    assert.equal(await page.$eval("#current-count", (node) => node.textContent), "1");
    assert.equal(await page.$$eval("#rows tr", (items) => items.length), 3);
    assert.match(await page.$eval("#rows", (node) => node.textContent), /Refresh due/);
    assert.match(await page.$eval("#rows", (node) => node.textContent), /Source detail missing/);

    await page.select("#dimension", "Fundability");
    await page.type("#claim", "Use of funds remains tied to the next evidence checkpoint");
    await page.type("#source-reference", "Board-approved use-of-funds plan");
    await page.$eval("#source-date", (node) => { node.value = new Date().toISOString().slice(0, 10); });
    await page.click("button[type=submit]");
    assert.equal(await page.$eval("#total-count", (node) => node.textContent), "4");
    assert.equal(await page.$eval("#current-count", (node) => node.textContent), "2");

    const trackedLink = await page.$eval(".cta a", (link) => link.href);
    const parsed = new URL(trackedLink);
    assert.equal(parsed.hostname, "www.ddscore.ai");
    assert.equal(parsed.searchParams.get("utm_source"), "github-pages");
    assert.equal(parsed.searchParams.get("utm_medium"), "referral");
    assert.equal(parsed.searchParams.get("utm_campaign"), "ddscore-30d-jul-2026");
    assert.equal(parsed.searchParams.get("utm_content"), "evidence-recency-check-a");
    assert.match(await page.content(), /A current date does not prove/i);
    assert.match(await page.content(), /Built by the team behind DDScore at Playful Pixels Oy/i);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      true,
    );
    assert.deepEqual(consoleErrors, []);
    assert.deepEqual(pageErrors, []);

    const externalRequests = requests.filter((url) => {
      if (testUrl.startsWith("file:")) return !url.startsWith("file:") && !url.startsWith("data:");
      return new URL(url).origin !== new URL(testUrl).origin && !url.startsWith("data:");
    });
    assert.deepEqual(externalRequests, []);

    if (process.env.SCREENSHOT_PATH) {
      await page.screenshot({ path: process.env.SCREENSHOT_PATH, fullPage: true });
    }
    process.stdout.write("Evidence recency check browser tests passed.\n");
  } finally {
    await browser.close();
  }
})().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exit(1);
});
