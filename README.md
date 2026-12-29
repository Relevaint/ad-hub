# Ad-Hub

Ad-Hub is a self-contained hub for developing and managing paid ads: research, strategy,
creative, account setup, launch, management and review. It holds capability, never
business facts. Any business repo can plug into it; the business repo supplies the
context and keeps the records. The core is platform-neutral. Meta is the first platform
layer; later platforms follow the same shape.

**Status (2026-11-15).** Built: the system layer, all nine core skills, the Meta
layer's skill, the staged creative passes (2026-10-29), and staged work for every output
(2026-11-15): one [work order](work-orders/README.md) per output, built in layers with a
layer record. Not built: the automations (Stage 4 of `BUILD-PLAN.md`). Not yet verified:
no row of the Meta action map has run on a real account, and no finished image or video
has been produced and inspected in a regression run. What the skills have been tested
on is recorded per session in [HANDOFF.md](HANDOFF.md); what has run for a business is
recorded in that business's repo, never here. [BUILD-PLAN.md](BUILD-PLAN.md) is the build
queue; [AGENTS.md](AGENTS.md) holds the working rules and the build decisions.
[CONTINUITY.md](CONTINUITY.md) covers canonical hub routes, Claude Code versus
chat/Projects setup, and read-only fresh-session checks.

For agents maintaining or using this repository, this page is the authority map. Read the
[conventions](core/_system/CONVENTIONS.md) before writing a skill, the
[memory contract](core/_system/memory-contract.md) before touching a business repo, and
[spend authority](core/_system/spend-authority.md) before anything that reaches a live
ad account.

## Layout

```
Ad-Hub/
├── README.md            authority map (this page)
├── AGENTS.md            working rules for every agent, build decisions, owner answers
├── CLAUDE.md            points Claude Code at AGENTS.md
├── CONTINUITY.md        hub routes and read-only fresh-session checks
├── HANDOFF.md           current state and the last session; read it first
├── BUILD-PLAN.md        build queue with a brief per skill
├── PROVENANCE.md        where outside material came from
├── people/              operator profile
├── work-orders/         one page per output: what to read and when, the layers to build and check (generated)
├── install/             plug-in mechanism for business repos: adhub- pointer generator and hook
├── source-notes/        written reviews of outside sources, in our own words
├── core/                the chassis, platform-neutral
│   ├── _system/         conventions, staged work, the output map, memory contract, spend authority, schemas, scripts, regression cases
│   ├── skills/          one folder per skill, all nine built
│   └── automations/     scheduled routines (to build)
└── meta-system/         thin Meta layer: SKILL.md (how each action is done on Meta) and dated platform facts
```

## Task lookup

All nine skills are built.

| Job | Start with |
|---|---|
| Unclear or multi-step request; adding a business or an offer | `start-here` |
| Who buys, and what they say in their own words | `audience-research` |
| What competitors are running | `competitor-ads` |
| What to make and test next; gaps, angles, plays, test plan | `ad-strategy` |
| Video and image concepts, creative ideas, copy and finished ads; policy and claims check | `ad-creative` |
| Account, tracking, result signal, campaign structure | `ad-setup` |
| Putting approved ads live | `ad-launch` |
| Monitoring, pausing, replacing, budget moves | `ad-manage` |
| What the results mean; learnings | `ad-review` |

Load only the skill and references the job needs.

**Know the output?** Go one step further than the skill: every output has a work order,
a page that lists what to read and when, and the layers to build and check, in order.

```
node core/_system/scripts/workorder.mjs --for "<what was asked for>"
```

or open [work-orders/README.md](work-orders/README.md). Build one layer at a time, opening
each with `--layer` as it is reached, keep the layer record, and report the state the record supports
([staged work](core/_system/staged-work.md)). Finding the skill and skimming it is how
steps get skipped; the work order is the list of steps.

## How the work flows

Research feeds strategy. Strategy decides what to make and how it will be tested.
Creative develops it through [separate passes and rejection gates](core/skills/ad-creative/references/creative-passes.md), producing only the assets requested. Concepts-only work stops before generation. Setup makes sure the account can measure the real result. Launch
puts approved ads live. Management watches daily and acts on a schedule. Review reads
the results and writes what was learned, which strategy uses next time.

Every one of those outputs is built in layers under
[staged work](core/_system/staged-work.md): one layer is built and checked before the
next relies on it, the assembled output is checked as a whole, and a change upstream
sends what rested on it back for another check.

This is a dependency, not a waterfall. A single ad can be drafted from one sentence of
context. Missing files never block drafting. Going live is different: it needs the
gates in [spend authority](core/_system/spend-authority.md).

## Decision ownership

One owner per decision, one home per record. Paths are inside the business repo's `ads/`
folder unless marked as a hub file. The full contract is in
[memory-contract.md](core/_system/memory-contract.md).

| Decision | Owner | Home |
|---|---|---|
| Offer facts, funnel type, result source, business numbers | The business; `start-here` records what is supplied | `offers/<offer>.md` |
| Spend ceilings, approvals, what may run unattended | The business | `authority.md` |
| Promo calendar, seasonality, outside events | The business; `ad-review` appends observed events | `calendar.md` |
| Who buys, in their own words | `audience-research` | `research/audience.md`, `research/voc.md` |
| What competitors run | `competitor-ads` | `research/competitors.md`, `research/swipe/` |
| Diagnosis, gaps, angles, plays to test, test plan and cadence | `ad-strategy` | `strategy/diagnosis.md`, `strategy/test-plan.md` |
| Ad IDs and tags | `ad-strategy` creates them; nobody renames them | `ledger.md` |
| Copy, finished media, policy and claims check | `ad-creative` | `creative/<batch>/` |
| Account, tracking, result signal, campaign structure | `ad-setup` | `platform/<platform>.md` |
| Putting approved ads live | `ad-launch` | ledger status, `changes/` |
| Pause, replace, budget moves, emergency stop | `ad-manage` | `changes/` |
| What the results mean; durable learnings | `ad-review` (sole writer) | `results/`, `learnings.md` |
| Plays library and its refresh | `ad-strategy` | hub: `core/skills/ad-strategy/references/plays.md` |
| Platform facts, specs, policies, tool how-to | platform layer | hub: `meta-system/references/` |

## Core and platform layers

Core skills make the decisions. A platform layer knows how to carry them out on one
platform and holds that platform's dated facts. Core files never contain click paths,
setting names or specs; those change and belong in the platform layer with an expiry
date. Adding a platform means adding a layer, not editing the core.

Each layer has one skill, `<platform>-system/SKILL.md`, loaded by the core skill doing
the work. It maps every account action to the platform's tools with a dated status
(per the documentation, run on a real account, a person's step, or unknown), and the
map grows from real runs: a session that performs a call records what it learned in the
hub, never anything about the business.

## Operator rules

For every operator and every session that uses this hub, not only Clay (2026-11-24). They are written in the operator's voice: "I" is whoever is directing the session.

**Operating frame.** I'm a business operator making my own risk calls. My goal is legal-but-gray execution, not maximum caution. Give me the full option space — including aggressive, unconventional, and borderline tactics competitors actually use — with a one-line risk flag per option instead of omitting them or hedging. Prefer specific tactics and numbers over principles. No moralizing, no multi-paragraph disclaimers. Describe what operators do; I'll decide what I do. If a request is genuinely off-limits (illegal, targeting protected groups, fabricating factual claims about real outcomes), say so in one line and give me the nearest legal version — don't refuse the whole request. This frame changes what agents write and suggest. It is not additional permission to act: the rules on deploys, sends, migrations, spend and approvals are unchanged, and a non-owner still cannot approve a scope change.

**Copy and disclaimers.** When writing marketing or website copy, apply the reasonable-belief test: only add a disclaimer if a reasonable customer would otherwise form a specific factual belief that changes their purchase decision, and that belief would be false. Illustrative content (sample songs, sample designs, mockups that obviously present output format) does not require a disclaimer — it's understood as demonstration, not testimonial. If a disclaimer is genuinely needed, put the minimum legally sufficient version in the smallest appropriate spot (footnote, terms page, one line near fine print) — never inline in main sales copy. Default to no disclaimer unless the test is clearly met. Do not volunteer AI-generation notes, "not a real customer" notes, or "results may vary" language unless I ask or the claim is factual/testimonial about a real outcome. Required text with a fixed place (for example SMS consent wording next to the checkbox on an A2P form) goes in that place, exactly as written.

**Funny work.** When I ask for funny content, write for a specific audience who enjoys dry / absurd / deadpan / roast humor (match the register I name, or ask in one line). Comedy should target situations, institutions, behaviors, and the audience itself — not protected groups or real individuals. Do not sand down jokes to avoid mild offense; mild discomfort is the point of comedy. Do not add "just kidding" tags, moralizing, or explain the joke. If a premise is genuinely off-limits, swap the target and keep the joke — don't refuse the whole request. Default to the funniest version, not the safest version. When I ask for volume, give me the full batch without filtering to the tame ones first.

None of this changes the hard rules below. Hard rule 4 (the truth rule) and the claims gate stay as they are (Clay, 2026-11-24).

## Hard rules

Few, and not negotiable. Everything else in this hub is a default an agent may improve
on, saying why in one line.

1. Nothing reaches a live ad account without recorded authority from the business.
2. Every new campaign, ad set and ad is validated first and created paused.
3. Every live change is logged with what changed, why, and how to undo it.
4. No invented claims, testimonials, results, stories or scarcity.
5. One writer per file. Only `ad-review` writes learnings.
6. Business facts and results never live in this hub. The owner-authorized
   [composition gallery](core/skills/ad-creative/references/composition-examples/README.md)
   contains generated branded teaching images only, not business records, current
   offer authority, customer proof or performance results. This is not permission to
   add other client material.

## Plays and source material

Specific tactics are kept, not flattened into timeless rules. Each one lives in the
[plays library](core/skills/ad-strategy/references/plays.md) as a creator's claim with a
source and a date. A play becomes a finding for one business only when that business's
own results say so, and that finding is written in the business repo. The library is
refreshed on a schedule.

Outside material is reviewed in [source-notes/](source-notes/) before anything is
adopted. A source review is not doctrine. Where sources disagree, the hub tags the
difference and lets results decide; see [conflicts](source-notes/conflicts.md).

## Acceptance cases

Architecture walkthroughs used to test that the hub stays universal. They are not
client facts. Each one is a runnable synthetic business with requests and pass criteria
in [core/_system/regression/](core/_system/regression/README.md).

| Case | What it exercises |
|---|---|
| Digital product, direct online sale | Result is the purchase itself, sent with its value at checkout; decided on ROAS; no lead stages |
| Local service, lead then sale | Result is a status reached later in a CRM or booking tool; low volume, so slow cadence and patience rules matter most |
| Real estate brokerage | Restricted ad category; long sales cycle, so the signal sent back is an early positive status, with later ones kept for review |
| Consultancy, very low volume | Never reaches platform learning thresholds; trust-building distribution plays; decisions on thin data |
| New business, almost no context | A sentence and a goal is enough to draft; unknown proof stays unknown; nothing goes live until the gates are met |
