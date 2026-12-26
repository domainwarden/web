import assert from "node:assert/strict";
import { test } from "node:test";
import { render } from "../src/build.ts";

const context = { checkedAt: new Date("2026-12-24T08:00:00Z"), sample: false };
const site = (changes: object[], more = {}) =>
  render(JSON.stringify([{ domain: "example.org", checked_at: "2026-12-24T07:00:00Z", first_visit: false, changes, ...more }]), context);
const urgent = { kind: "name servers", level: "urgent", old: ["old.example"], new: ["new.example"], reason: "secret reason" };
const notice = { kind: "addresses", level: "notice", old: ["192.0.2.1"], new: ["192.0.2.2"], reason: "why" };
const failed = { kind: "stellar.toml", level: "could not check", old: null, new: null, reason: "the site answered 503" };

test("a serious change is announced without details", () => {
  const pages = site([urgent, notice]);
  assert.match(pages.get("project/example.org.html")!, /Being checked with the project/);
  assert.match(pages.get("project/example.org.html")!, /192\.0\.2\.2/);
  for (const page of pages.values()) assert.doesNotMatch(page, /old\.example|new\.example|secret reason/);
});

test("could not check, first visit and no change look different", () => {
  assert.match(site([failed]).get("index.html")!, /Could not check everything/);
  assert.match(site([], { first_visit: true }).get("index.html")!, /First visit/);
  assert.match(site([]).get("index.html")!, /No change since the last visit/);
  assert.doesNotMatch(site([failed]).get("index.html")!, /No change/);
});

test("a quiet change does not look like an alarm", () => {
  const quiet = { ...notice, level: "quiet" };
  assert.match(site([quiet]).get("index.html")!, /Only a small, everyday change/);
  assert.match(site([quiet, notice]).get("index.html")!, /Something changed/);
  assert.match(site([quiet]).get("project/example.org.html")!, /192\.0\.2\.2/);
});

test("no page says that a site was hacked or is safe", () => {
  for (const page of site([urgent, notice, failed]).values()) assert.doesNotMatch(page, /hacked|hijacked|is safe/i);
});

test("a domain cannot choose where its page is written", () => {
  assert.throws(() => site([], { domain: "../../etc" }), /not a domain name/);
});

test("every kind of change gets a calm explanation, and unknown kinds are refused", () => {
  const project = site([notice]).get("project/example.org.html")!;
  assert.match(project, /What this means/);
  assert.match(project, /Addresses are the computers/);
  const failedPage = site([failed]).get("project/example.org.html")!;
  assert.match(failedPage, /public accounts and signing keys/);
  for (const page of [project, failedPage]) {
    assert.doesNotMatch(page, /hacked|hijacked|is safe/);
  }
  assert.throws(
    () =>
      site([
        {
          kind: "unknown",
          level: "notice",
          old: ["a"],
          new: ["b"],
          reason: "why",
        },
      ]),
    /not one of/,
  );
});

test("the join page is in the menu and explains how to join", () => {
  const pages = site([]);
  const join = pages.get("join.html")!;
  assert.ok(join, "join.html is built");
  assert.match(pages.get("index.html")!, /<a href="join\.html">Join<\/a>/);
  assert.match(join, /We read only what is public/);
  assert.match(join, /What we publish/);
  assert.match(join, /What we keep back/);
  assert.match(join, /A contact should not be inside the watched address, because/);
  assert.match(join, /may never reach you/);
  assert.match(join, /do not write secret addresses in a public issue/);
  assert.match(join, /<a href="https:\/\/github\.com\/domainwarden\/domainwarden\/issues\/new">/);
  assert.doesNotMatch(join, /<form/);
});
