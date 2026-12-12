#!/usr/bin/env node
// Ad-Hub skill pointers for a business repo.
//
//   node ../ad-hub/install/adhub-skills.mjs                  # from the business repo
//   node <hub>/install/adhub-skills.mjs --root <business repo>
//   node <hub>/install/adhub-skills.mjs --root <repo> --remove   # take them out again
//
// Writes one small .claude/skills/adhub-<name>/SKILL.md per built Ad-Hub skill. A pointer
// holds only the address of the real skill in this hub plus the order of operations, so
// the hub stays the single source and nothing is copied. A file under .claude/skills is
// listed for the whole session and loaded when a task matches it; a paragraph in
// AGENTS.md alone is read once and easily forgotten.
//
// Every run starts clean: existing adhub-* folders are removed and rewritten, so a skill
// removed from the hub disappears from the repo. Folders without the adhub- prefix, such
// as Marketing-Hub's hub-* pointers, are never touched. --hub overrides the hub location
// (used by the tests); by default it is the hub this file sits in.

import { writeFileSync, mkdirSync, readdirSync, existsSync, rmSync, statSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, UsageError, loadSkills, run, isMain } from "../core/_system/scripts/lib.mjs";

const PREFIX = "adhub-";
const DESC_MAX = 480;
const HUB_NOTE = "Ad-Hub skill; this repo is the business workspace. If Marketing-Hub is also installed here, say which hub you used and why.";

// The work orders a skill owns, from the hub's map. A hub with no map yields none and
// the pointer simply leaves the step out.
function workOrders(hub, skill) {
  const file = path.join(hub, "core", "_system", "work-orders.json");
  if (!existsSync(file)) return [];
  try {
    return (JSON.parse(readFileSync(file, "utf8")).work_orders || []).filter((o) => o.owner === skill).map((o) => o.id);
  } catch { return []; }
}

function pointer(skill, hubRef, owned = []) {
  const p = (rel) => path.posix.join(hubRef, rel);
  const sentence = (t) => (/[.!?]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);
  // The description is listed in every session of the business repo, so the whole line
  // stays under 500 characters (the skills format refuses more than 1,024): what the
  // skill does (first sentence), then as many whole trigger phrases as fit.
  const clean = (s) => (s || "").replace(/\s+/g, " ").replace(/"/g, "'").trim();
  let what = sentence(clean(skill.description) || skill.name);
  const stop = what.search(/\.\s/);
  if (stop > -1) what = what.slice(0, stop + 1);
  if (what.length > 200) what = `${what.slice(0, 197).replace(/[\s,;:-]+\S*$/, "")}...`;
  const room = DESC_MAX - what.length - HUB_NOTE.length - 2;
  const kept = [];
  const raw = skill.fm && skill.fm.when_to_use;
  const phrases = Array.isArray(raw) ? raw.map(clean) : clean(skill.whenToUse).replace(/[.!?]$/, "").split(/,\s*/);
  for (const phrase of phrases.filter(Boolean)) {
    if (" Use when: ".length + [...kept, phrase].join(", ").length + 1 > room) break;
    kept.push(phrase);
  }
  const desc = [what, kept.length ? `Use when: ${kept.join(", ")}.` : ""].filter(Boolean).join(" ");
  const live = skill.live === "act" || skill.live === "prepare"
    ? `4. Before anything reaches an ad account, read \`${p("core/_system/spend-authority.md")}\` and this
   repo's \`ads/authority.md\`. No authority file means read-only. Record any approval the
   operator gives in chat in the approvals log before acting on it.
`
    : "";
  const staged = owned.length
    ? `3. Build in layers. Get the work order for what was asked:
   \`node ${p("core/_system/scripts/workorder.mjs")} --for "<the request>"\`
   (or open \`${p("work-orders/README.md")}\`). This skill owns: ${owned.join(", ")}.
   Load everything the work order lists, then work one layer at a time, opening each with
   \`--layer\` as it is reached (the work order prints the command): build it, answer its
   check from the evidence it names, write its line in the layer record. Do not draft the finished output and check it afterward. The rules are in
   \`${p("core/_system/staged-work.md")}\`.
`
    : "";
  const k = staged ? 1 : 0;
  const n = (live ? 5 : 4) + k;
  return `---
name: ${PREFIX}${skill.name}
description: "${desc} ${HUB_NOTE}"
---

# ${skill.name} (Ad-Hub)

This is a pointer. The skill lives in the Ad-Hub checkout and is the only source of
truth. Do not copy its content into this repo.

Do these in order, every time this skill runs:

1. Read \`${p(`core/skills/${skill.folder}/SKILL.md`)}\` in full now, and every reference it
   tells you to load. Reading it in an earlier session does not count.
2. Load this business's context the way the skill declares it:
   \`node ${p("core/_system/scripts/context.mjs")} --for ${skill.name} --root .\`
   Add \`--offer <slug>\` when the work is for one offer.
${staged}${3 + k}. Follow the skill. Write only the files it owns, inside this repo's \`ads/\` folder.
   Nothing about this business is ever written into Ad-Hub.
${live.replace(/^4\./, `${4 + k}.`)}${n}. This repo's own rules in AGENTS.md (copy rules, identity strings, approvals) still
   apply. If a step cannot be done on this platform, say which one and why. Never skip it
   silently.${staged ? ` End with the state the layer record supports, and name any layer that failed or
   could not be checked.` : ""}
`;
}

export function main(argv) {
  const args = parseArgs(argv, ["remove"]);
  const hub = path.resolve(args.hub || path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
  const root = path.resolve(args.root || process.cwd());
  if (!existsSync(root) || !statSync(root).isDirectory()) throw new UsageError(`business repo not found: ${root}`);
  if (path.relative(hub, root) === "") throw new UsageError("--root is the hub itself; run this from a business repo");
  const out = path.join(root, ".claude", "skills");

  let removed = 0;
  for (const d of existsSync(out) ? readdirSync(out) : []) {
    if (d.startsWith(PREFIX)) { rmSync(path.join(out, d), { recursive: true }); removed++; }
  }
  if (args.remove) {
    console.log(`removed ${removed} Ad-Hub skill pointer(s) from ${path.relative(root, out) || out}`);
    return 0;
  }

  // How the business repo reaches the hub: relative when the two share a parent folder
  // (the normal side-by-side checkout), so the pointers work on any machine; the full
  // path when they only meet at the filesystem root.
  const rel = path.relative(root, hub);
  const ups = rel.split(path.sep).filter((x) => x === "..").length;
  const depth = root.split(path.sep).filter(Boolean).length;
  const hubRef = path.isAbsolute(rel) || ups >= depth ? hub.split(path.sep).join("/") : rel.split(path.sep).join("/");

  const skills = loadSkills(hub).filter((s) => s.name);
  for (const s of skills) {
    const dir = path.join(out, `${PREFIX}${s.name}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(path.join(dir, "SKILL.md"), pointer(s, hubRef, workOrders(hub, s.name)));
  }
  const note = skills.length ? "" : " (no skills are built in the hub yet)";
  console.log(`wrote ${skills.length} Ad-Hub skill pointer(s) to ${path.relative(root, out) || out} (hub at ${hubRef})${note}`);
  return 0;
}

if (isMain(import.meta.url)) run(main);
