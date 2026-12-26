import { list, object, oneOf, optional, text } from "./check.ts";
import { type Html, html } from "./html.ts";
import { type Page, badge } from "./layout.ts";
import { site } from "./site.ts";

const LEVELS = ["urgent", "notice", "quiet", "could not check"] as const;

const CHANGE_KINDS = [
  "address changed",
  "nameservers changed",
  "mail changed",
  "security record changed",
  "other record changed",
  "checking failed",
] as const;
type ChangeKind = (typeof CHANGE_KINDS)[number];

const CHANGE_EXPLANATIONS: Record<ChangeKind, string> = {
  "address changed":
    "The project now points to a different server address. This can be a normal move to a new host, or it can mean someone else controls where visitors go.",
  "nameservers changed":
    "A different company or account now answers questions about this address. Whoever controls those answers can send visitors anywhere, so this is worth checking with the project.",
  "mail changed":
    "Email for this address is now delivered somewhere else. That can be a new email provider, or it can let someone else read or send the project's mail.",
  "security record changed":
    "A record that helps prove the address is genuine has changed. This is often routine when certificates are renewed, but a wrong record can make the real site look unsafe.",
  "other record changed":
    "A less common setting for this address changed. It is usually harmless, but it is recorded here so nothing changes quietly.",
  "checking failed":
    "We could not check this address this time. That does not mean anything changed; we will try again.",
};

interface Change {
  kind: ChangeKind;
  level: (typeof LEVELS)[number];
  before: string[];
  after: string[];
  reason: string;
}

interface Result {
  domain: string;
  checkedAt: string;
  firstVisit: boolean;
  changes: Change[];
}

/** Reads the output of "domainwarden check --json". */
export function read(json: unknown): Result[] {
  return list(json, "the results").map((item) => {
    const from = object(item, "a result");
    const domain = text(from, "domain");
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(domain)) throw new Error("domain is not a domain name");
    const checkedAt = new Date(text(from, "checked_at"));
    if (Number.isNaN(checkedAt.getTime())) throw new Error("checked_at is not a time");
    return {
      domain,
      checkedAt: checkedAt.toISOString().slice(0, 16).replace("T", " ") + " UTC",
      firstVisit: from.first_visit === true,
      changes: list(from.changes ?? [], "changes").map((c) => {
        const change = object(c, "a change");
        return {
          kind: oneOf(change, "kind", CHANGE_KINDS),
          level: oneOf(change, "level", LEVELS),
          before: list(change.old ?? [], "old").map(String),
          after: list(change.new ?? [], "new").map(String),
          reason: optional(change, "reason"),
        };
      }),
    };
  });
}

export function pages(results: Result[]): Page[] {
  return [
    { path: "index.html", title: "Did a Stellar website change?", body: index(results) },
    { path: "method.html", title: "What the results mean", body: method() },
    { path: "join.html", title: "How to join", body: join() },
    ...results.map((r) => ({ path: `project/${r.domain}.html`, title: r.domain, body: project(r) })),
  ];
}

/** One line for the list. The most important thing wins. */
function summary(r: Result): Html {
  if (r.changes.some((c) => c.level === "urgent")) return badge("look", "Being checked with the project");
  if (r.changes.some((c) => c.level === "could not check")) return badge("unsure", "Could not check everything");
  if (r.firstVisit) return badge("unsure", "First visit, nothing to compare with");
  if (r.changes.some((c) => c.level === "notice")) return badge("look", "Something changed");
  if (r.changes.length > 0) return badge("good", "Only a small, everyday change");
  return badge("good", "No change since the last visit");
}

function index(results: Result[]): Html {
  return html`<p>If somebody takes over the web address of a project, its website can look the same and send your money elsewhere. We write down what each address looks like and show when it changes.</p>
<h2>Projects</h2>
<ul class="cards">
${results.map((r) => html`<li>
<h3><a href="project/${r.domain}.html">${r.domain}</a></h3>
<p>${summary(r)}</p>
<p class="soft">Checked ${r.checkedAt}</p>
</li>
`)}</ul>`;
}

function project(r: Result): Html {
  const failed = r.changes.filter((c) => c.level === "could not check");
  const urgent = r.changes.filter((c) => c.level === "urgent");
  const others = r.changes.filter((c) => c.level === "notice" || c.level === "quiet");
  return html`<p class="answer">${summary(r)}</p>
<p class="soft">This address was read at ${r.checkedAt}.</p>
${urgent.length > 0 && html`<h2>Being checked with the project</h2>
<p>We saw something that the project should explain first. It may be planned work. We publish the details when the project has answered. Until then, you may want to wait before you sign anything on ${r.domain}.</p>
`}${failed.length > 0 && html`<h2>Could not check</h2>
<p>We could not read these. That is not a change, but it is not good news either.</p>
<ul>
${failed.map((c) => html`<li><strong>${c.kind}</strong>: ${c.reason}</li>
`)}</ul>
`}<h2>Changes since the last visit</h2>
${
    others.length === 0
      ? html`<p>${r.firstVisit ? "This was the first visit, so there is nothing to compare with." : urgent.length + failed.length > 0 ? "No other changes." : "None."}</p>`
      : html`<ul class="cards">
${others.map((c) => html`<li>
<h3>${c.kind}</h3>
<dl>
<dt>Before</dt><dd>${values(c.before)}</dd>
<dt>Now</dt><dd>${values(c.after)}</dd>
<dt>What this means</dt><dd>${CHANGE_EXPLANATIONS[c.kind]}</dd>
      <dt>Why it matters</dt><dd>${c.reason}</dd>
</dl>
</li>
`)}</ul>`
  }`;
}

function values(all: string[]): Html {
  if (all.length === 0) return html`nothing`;
  return html`${all.map((v, i) => html`${i > 0 && html`<br>`}<code>${v}</code>`)}`;
}

function method(): Html {
  return html`<p>We read three things: the name servers, the addresses of the computers behind the site, and the file <code>stellar.toml</code>, which says which accounts belong to the project.</p>
<h2>${badge("good", "No change since the last visit")}</h2>
<p>Everything we read is the same as before. We cannot see an attack that began before our first visit, or one that changes only the page itself.</p>
<h2>${badge("good", "Only a small, everyday change")}</h2>
<p>Large hosts answer with different addresses from the same block every few minutes. We show it, but it needs no attention.</p>
<h2>${badge("look", "Something changed")}</h2>
<p>Projects change their hosting all the time. Read what changed and, if it matters to you, ask the project through a channel you already know.</p>
<h2>${badge("look", "Being checked with the project")}</h2>
<p>Something serious changed, such as the name servers. We contact the project before we publish details, because a false alarm can do real harm.</p>
<h2>${badge("unsure", "Could not check everything")}</h2>
<p>The site or a server did not answer, so we do not know.</p>`;
}

function join(): Html {
  return html`<p>If your project wants its web address watched, ask in an issue. There is no form.</p>
<h2>What we read</h2>
<p>We read only what is public: the name servers, the addresses of the computers behind the site, and the file <code>stellar.toml</code>, which says which accounts belong to the project.</p>
<h2>What we publish</h2>
<p>We publish when each address was checked, what changed since the last visit, and when we could not check something.</p>
<h2>What we keep back</h2>
<p>When a serious change needs an answer from the project first, we keep the details back until the project has answered. Until then, the page says that something is being checked with the project, and no more.</p>
<h2>The contact to give</h2>
<p>Give a contact that is not inside the watched address. A contact should not be inside the watched address, because if that address is taken over or its mail stops working, a warning sent there may never reach you, or may reach the wrong person. Give an address at a different domain that you check.</p>
<h2>Ask to join</h2>
<p>Write the address to watch and the contact outside it. An issue is public, so do not write secret addresses in a public issue. Only write what anyone may read.</p>
<p><a href="${site.tool}/issues/new">Open an issue in the main repository to ask to join</a></p>`;
}
