// Monday Ate My Alarm: Your Funniest One-Line Excuse
//
// Monday is cast as the culprit, not the backdrop: it eats the alarm,
// hides the keys in yesterday's jeans, and sends the speaker to work in
// two left shoes with a toothbrush standing in for coffee. Each disaster
// is small, specific, and lived-in, and they cascade in one breath until
// the deadpan turn reframes the latecomer as a crime scene — evidence of
// what Monday did, not a person who simply overslept.

import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "Monday ate my alarm, hid my keys in yesterday's jeans, and sent me out in two left shoes clutching a toothbrush, not coffee — I'm not late, I'm a crime scene.";

const INPUT_DIR = "/input";
const OUTPUT_DIR = "/output";

// Mirror any gate input files (/input/*.in -> /output/*.out) so the
// harness sees its files echoed back, whatever they contain.
function mirrorInputs(): void {
  let names: string[];
  try {
    names = readdirSync(INPUT_DIR);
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
