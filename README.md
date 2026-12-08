<p align="center">
  <img src="brand/lockup-horizontal.png" alt="Shipvane — Ship your code, just point the way." width="440" />
</p>

<p align="center"><em>Your code, your cloud, your call.</em></p>

Shipvane runs autonomous coding agents inside **your own cloud** — not a black box.
You point it at a ticket; it works in a real checkout, proves the change against a
**real CI build** (it's not done until the build is green), and lands a merge-ready
PR for **your approval**. Your code never leaves your environment, and nothing
merges without your say.

> **In service.** Engine, Connect, Bridge and Capstan are built and running —
> watch a real run, ticket to merged PR, at https://shipvane.com. This repo holds
> that site plus the brand and social assets.

## Why Shipvane

Black-box SaaS coding agents run your codebase in someone else's opaque
environment and hand back code they can't truly verify. Shipvane is the opposite:

- **Your cloud, not a black box.** The agent runtime deploys into your own AWS
  account, so you own the environment, the logs, and the keys. (AWS today; more
  to come.)
- **Proven, not just generated.** Every change runs your real build and tests and
  iterates until the gate is green.
- **You hold the final say.** Code only moves forward with your approval — runs
  are ephemeral and scoped per ticket.

## The fleet

Every part is named for the job it actually does on a ship — learn the vessel
and you've learned the product.

| | Role | Status |
|---|---|---|
| **Engine** | Drives the work — the ADLC core on Amazon Bedrock: a request or ticket in, a merge-ready PR out, gated by real CI and your approval | In service |
| **Connect** | Gets you aboard — the developer CLI that connects straight to your cloud-hosted Engine | In service |
| **Bridge** | Sees everything — run history, live logs, and start/stop controls from browser or phone | In service |
| **Capstan** | Hauls the backlog — a locally controlled loop, one reviewable PR at a time | In service |
| **Helm** | Sets the course — the dispatcher: what runs, in what order, under what spend cap | On the roadmap, not yet built |

**[TideLog](https://github.com/shipvane/tidelog)** isn't part of the fleet. It's
a real app — a harbor operations logbook — that we build entirely with Shipvane,
in the open, so anyone can read the pull requests Engine wrote.

Engine speaks the **Model Context Protocol** and signs in over **OAuth**, so the
Connect CLI is just one way in — you can also drive it straight from the AI
client you already use. Working today in **Claude Code**, **Claude Desktop** and
**Claude mobile**, and any MCP client that signs in over OAuth.

## Where to find it
- **Web:** https://shipvane.com
- **npm:** `shipvane` *(name reserved; the CLI isn't published there yet)*
- **PyPI:** `shipvane` *(name reserved; the CLI isn't published there yet)*

---

© Shipvane, a [Vanehouse](https://vanehouse.com) company.
