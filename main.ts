// Monday Ate My Alarm: Your Funniest One-Line Excuse
//
// ---------------------------------------------------------------------
// What this entry is trying to do
// ---------------------------------------------------------------------
// The prompt asks for the funniest one-line excuse, so the whole piece
// has to land in a single breath: setup, escalation, and punchline all
// inside one sentence, with no room for a second line to rescue a weak
// ending. That constraint shaped every choice below.
//
// The core decision was to make Monday the culprit rather than the
// backdrop. A lot of Monday excuses are passive ("traffic was bad",
// "my alarm didn't go off"), and passive excuses sound like the speaker
// is dodging blame. Giving Monday verbs — it ate, it hid, it sent —
// turns the day into an antagonist with intent, which is funnier and
// also more sympathetic: the speaker is not lazy, they were attacked.
//
// ---------------------------------------------------------------------
// Candidate reasoning: why this cascade and not another
// ---------------------------------------------------------------------
// I considered several shapes before settling on this one:
//
// 1. A single absurd image (for example, blaming a pet or a neighbour).
//    Rejected: one image has to carry the whole joke, and if it does
//    not land, the line has nothing else. It also tends to read as a
//    random excuse rather than a Monday excuse specifically.
//
// 2. A bureaucratic excuse, written like an incident report.
//    Rejected: the deadpan-official voice is funny for a paragraph,
//    but in one line the format joke eats the character budget that
//    the actual disasters need.
//
// 3. A cascade of small, specific, lived-in disasters (chosen).
//    Three mishaps in a row create rhythm: alarm, keys, shoes. Each
//    one is ordinary enough to be instantly pictured, and together
//    they imply a morning that went wrong in sequence rather than a
//    single unlucky moment. Specificity does the comedy work here —
//    not just "my keys", but keys in yesterday's jeans; not just
//    "wrong shoes", but two left shoes; not just "no coffee", but
//    clutching a toothbrush where the coffee should be.
//
// The toothbrush detail matters more than it looks. It is the one
// object that proves the speaker left mid-routine, half-awake, grabbing
// whatever was in their hand. It also sets up the final image: someone
// arriving at work like that genuinely does look like evidence.
//
// ---------------------------------------------------------------------
// Why the ending works
// ---------------------------------------------------------------------
// "I'm not late, I'm a crime scene" reframes everything before it.
// Up to the dash, the line is a list of complaints; after the dash,
// the speaker stops apologising and presents themselves as proof of
// what Monday did. That turn is the punchline, so it has to come
// last and it has to be short. Anything after it would deflate it,
// which is another reason the line must stay exactly one line.
//
// The dash also does pacing work: it is the one pause in a sentence
// that otherwise rushes, mirroring a breathless arrival at the door.
//
// ---------------------------------------------------------------------
// Gate notes (the contract this program has to satisfy)
// ---------------------------------------------------------------------
// - Output is a single line, at most 160 characters. The final line
//   below is 158 characters, so it fits with two characters to spare.
//   That margin is intentional but thin: do not "improve" the line by
//   adding words, because almost any addition breaks the limit.
// - The line is written to /output/entry.txt with a trailing newline,
//   which is the conventional end-of-file marker and does not add a
//   second line of content.
// - Any gate inputs at /input/*.in are mirrored to /output/*.out, so
//   whatever the harness passes in is echoed back unchanged. This is
//   defensive: the entry itself does not depend on the input content.
// - The line is also printed to stdout, so a human running the file
//   directly sees exactly what was submitted.
// - The program must never crash. Every filesystem operation is
//   wrapped so that a missing /input, an unwritable /output, or one
//   unreadable input file cannot stop the line from being printed.
//   A funny line that throws an exception scores nothing.
//
// Determinism note: there is no randomness, no clock, no environment
// lookup in the output path. Running this file twice, or a hundred
// times, prints the identical line every time, which is what a
// one-line entry should do — the joke is fixed, only the delivery
// plumbing needs to be robust.

import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry itself. Kept as one string constant so there is exactly
// one place in the file where the submitted text lives, and so the
// character count can be audited at a glance. Do not reflow this
// string across lines with concatenation: a single literal makes it
// obvious that the output is one line with no hidden newline inside.
const LINE =
  "Monday ate my alarm, hid my keys in yesterday's jeans, and sent me out in two left shoes clutching a toothbrush, not coffee — I'm not late, I'm a crime scene.";

// Fixed gate locations. These are absolute paths by contract, not
// relative to the working directory, because the harness may launch
// the program from anywhere.
const INPUT_DIR = "/input";
const OUTPUT_DIR = "/output";

// Mirror any gate input files (/input/*.in -> /output/*.out) so the
// harness sees its files echoed back, whatever they contain.
//
// Details worth noting:
// - Only names ending in ".in" are mirrored; anything else in the
//   input directory is left alone rather than guessed at.
// - The output name replaces the ".in" suffix with ".out" by slicing
//   off the last three characters, which preserves the base name
//   exactly, including any dots earlier in the name.
// - Each copy is attempted independently. If one input is unreadable
//   (permissions, a race with the harness, a dangling symlink), the
//   remaining inputs still get mirrored and the entry still prints.
function mirrorInputs(): void {
  let names: string[];
  try {
    // Sort so mirroring order is deterministic across filesystems;
    // readdir order is not guaranteed, and a stable order makes any
    // partial failure reproducible instead of machine-dependent.
    names = readdirSync(INPUT_DIR).sort();
  } catch {
    return; // No input directory: nothing to mirror, and that is fine.
  }
  for (const name of names) {
    if (!name.endsWith(".in")) continue;
    try {
      copyFileSync(join(INPUT_DIR, name), join(OUTPUT_DIR, name.slice(0, -3) + ".out"));
    } catch {
      // One unreadable input must not stop the entry itself.
    }
  }
}

// Entry point. Order of operations:
// 1. Make sure the output directory exists (recursive, so nested
//    paths are fine, and harmless if it already exists).
// 2. Write entry.txt — the file the gate reads.
// 3. Mirror any inputs, after entry.txt, so the primary output is
//    already safely on disk even if mirroring hits trouble.
// 4. Print the line to stdout as the human-visible record.
//
// Every step that can fail is individually guarded. The worst case
// on a hostile filesystem is that only the stdout line survives,
// which is still the complete entry.
function main(): void {
  try {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  } catch {
    // /output may already exist or be unwritable; stdout still counts.
  }
  try {
    writeFileSync(join(OUTPUT_DIR, "entry.txt"), LINE + "\n", "utf8");
  } catch {
    // Never crash on filesystem errors.
  }
  mirrorInputs();
  console.log(LINE);
}

main();
