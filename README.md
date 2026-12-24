# domainwarden web

**A public history of changes to the web addresses of Stellar projects.**

![Status](https://img.shields.io/badge/status-planned-lightgrey.svg) [![License](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)

> **Status:** planned. There is no code or data here yet. Work starts when the main tool can save snapshots and list changes. The main project is [domainwarden/domainwarden](https://github.com/domainwarden/domainwarden).

## Why this exists

When a site behaves strangely, people ask the same question: did something change? [domainwarden](https://github.com/domainwarden/domainwarden) will keep that history, and this site will let anyone read it.

## What we are building

| Page | What it shows |
|---|---|
| Projects | Watched addresses and when each was last checked |
| Project | Current records and a dated list of changes |
| Change | Old value, new value, time, and the project's explanation if it gave one |
| Join | How a project can add its address and a contact |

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

## First version

It is finished when all of these are true:

- [ ] A project page is built from saved snapshots.
- [ ] Changes appear newest first, with the old and new values.
- [ ] "Could not check" looks different from "no change".
- [ ] Each page shows when it was last checked.
- [ ] It works on a phone, with a keyboard and with a screen reader.

Planned layout:

```text
src/pages/        projects, project, change, join
src/components/   change list, record table, last checked
sample/           saved snapshots
```

The planned language is TypeScript. The framework will be chosen in the first design issue.

## Roadmap

| Stage | Work |
|---|---|
| 1 | Project page from saved snapshots |
| 2 | Project list and join page |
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
