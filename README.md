# domainwarden web

**A public history of changes to the web addresses of Stellar projects.**

[![CI](https://github.com/domainwarden/web/actions/workflows/ci.yml/badge.svg)](https://github.com/domainwarden/web/actions/workflows/ci.yml) [![Malware check](https://github.com/domainwarden/web/actions/workflows/malware.yml/badge.svg)](https://github.com/domainwarden/web/actions/workflows/malware.yml) ![Status](https://img.shields.io/badge/status-early%20version-yellow.svg) [![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

> **Status:** the site is online at **[domainwarden.github.io/web](https://domainwarden.github.io/web/)** with real results, renewed every six hours. The main project is [domainwarden/domainwarden](https://github.com/domainwarden/domainwarden).

![The first page of the site, with invented sample results](docs/screenshot.png)

*The first page, built from invented sample results.*

## Why this exists

When a site behaves strangely, people ask the same question: did something change? [domainwarden](https://github.com/domainwarden/domainwarden) will keep that history, and this site will let anyone read it.

## Try it

You need [Node.js](https://nodejs.org) 22.18 or newer. There is nothing to install.

```bash
git clone https://github.com/domainwarden/web domainwarden-web
cd domainwarden-web
npm run build
```

Open `dist/index.html` in a browser. Here the results are invented, and every page says so.

### With real results

You also need [Go](https://go.dev/dl/) 1.25 or newer. Start in the folder above this one:

```bash
git clone https://github.com/domainwarden/domainwarden
(cd domainwarden && go run ./cmd/domainwarden check --json stellar.org) > results.json
cd domainwarden-web
npm run build -- --results ../results.json --checked-at "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
```

[publish.yml](.github/workflows/publish.yml) does this every six hours and puts the result online. If anything fails, the old site stays, and its pages say how old they are.

## The pages

| Page | What it shows |
|---|---|
| Projects | Watched addresses and when each was last checked |
| Project | Current records and a dated list of changes |
| What the results mean | Each result, and what we cannot see |
| Explanation (planned) | What the project says about a change |
| Join | How a project can ask to be watched, and what contact to give |

## How it fits together

```mermaid
flowchart LR
    A[domainwarden<br/>snapshots and changes] --> B{Serious?}
    B -->|no| C[web]
    B -->|yes| D[Project contacted first]
    D -->|explained or confirmed| C
    C --> E[Visitor]
```

## Decisions and why

- **Serious changes are held back until the project has been contacted.** A public false alarm can cause real harm. Changes that wait are never hidden for good; the page later shows when they were seen.
- **The project can explain a change.** "We moved to a new host" beside a change saves everybody time.
- **"Could not check" is shown.** An empty page must not look like good news.
- **Serious changes appear without details.** The page says that something is being checked with the project, and no more.
- **No framework.** A visitor gets plain pages, and a contributor can read the whole program in an hour. Development uses TypeScript and nothing else.
- **Unknown values stop the build.** If the main tool changes its output, we keep the old page and do not publish a wrong one.

## What works and what does not

| Works | Not yet |
|---|---|
| Project list, project pages and an explanation of the results | A dated history for each project |
| Pages that work without JavaScript, with a keyboard, on a phone, and in light and dark | A test with a real screen reader |
| A warning when the results are more than a few days old | An automatic accessibility check |
| Text from results is always escaped, and no script from another site can run | More languages |

## Project structure

```text
src/pages.ts     what each page says; most work happens here
src/site.ts      name, menu and links
src/layout.ts    the frame around every page
src/html.ts      builds HTML and escapes every value
src/check.ts     checks the results of the main tool
src/build.ts     writes the files
public/          styles and one small script
sample/          invented results, the same as the main tool's own sample
test/            rules for every page, and rules for what this site may say
```

## Tests

```bash
npm run check
npm test
```

The tests build every page and check it: values are escaped, links work, and the site never says more than the main tool does. GitHub also checks that the sample here equals the sample of the main tool.

## Roadmap

| Stage | Work |
|---|---|
| 1 (done) | Project list and project pages, from saved results |
| 2 | A dated history for each project |
| 3 | Explanations from projects |
| 4 | RSS feed for each project |

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. In short: pick an open issue, say you are taking it, keep the pull request to that one issue, and include a test.

We plan to apply to the [Stellar Wave on Drips](https://www.drips.network/wave/stellar), where contributors earn points for finished issues. **This repository is not listed there yet.** Until it is, contributions are welcome but earn no Drips points.

## Security

Please do not open a public issue about a security problem. [SECURITY.md](SECURITY.md) explains what to do.

## Related projects

This is one of six open-source projects that help people check whether the Stellar software they depend on is safe. Each one works alone.

| Project | Problem it looks at |
|---|---|
| [impostorwatch](https://github.com/impostorwatch/impostorwatch) | Fake packages that imitate official ones |
| [auditmatch](https://github.com/auditmatch/auditmatch) | Audited code that changed after the audit |
| [forkready](https://github.com/forkready/forkready) | Apps that break when the network upgrades |
| [ledgersentry](https://github.com/ledgersentry/ledgersentry) | Ledger data that no longer adds up |
| [contractcontact](https://github.com/contractcontact/contractcontact) | Contracts with no way to reach their owner |

## License

[Apache License 2.0](LICENSE)
