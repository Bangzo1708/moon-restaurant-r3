// One-Sentence Moon Restaurant Review — ronde 3 entry.
// Writes a single-sentence review of the Moon as a restaurant to
// /output/entry.txt, then validates the house gate locally before exiting:
//   * 1 to 240 characters (Unicode code points, not bytes)
//   * not only white space
//   * a single line — no newline or carriage return anywhere
//   * ends with a full stop
// Any violation is a hard failure (non-zero exit, nothing written).
// Deterministic: the same sentence is written on every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const OUTPUT_PATH = "/output/entry.txt";

const MIN_LENGTH = 1;
const MAX_LENGTH = 240;

// The review (see candidates.md for the three variants and why this one won).
// One comic idea: the bill itemises the oxygen the diner breathed.
const REVIEW =
  "Eleven courses of rehydrated paste, a bill that itemised the oxygen I " +
  "breathed, and a window seat over Earthrise that almost justified it \u2014 " +
  "go for the view, skip the food, one star.";

// Counts characters the way the gate does: one unit per Unicode code point,
// so an em dash or an accented letter counts once, not twice.
function characterCount(text: string): number {
  return [...text].length;
}

function validate(text: string): string[] {
  const problems: string[] = [];
  const length = characterCount(text);
  if (length < MIN_LENGTH || length > MAX_LENGTH) {
    problems.push(
      `length ${length} is outside the gate of ${MIN_LENGTH}-${MAX_LENGTH} characters`,
    );
  }
  if (text.trim().length === 0) {
    problems.push("entry is only white space");
  }
  if (/[\r\n]/.test(text)) {
    problems.push("entry contains a newline");
  }
  if (!text.endsWith(".")) {
    problems.push("entry does not end with a full stop");
  }
  return problems;
}

function main(): void {
  const problems = validate(REVIEW);
  if (problems.length > 0) {
    for (const problem of problems) {
      console.error(`gate violation: ${problem}`);
    }
    process.exit(1);
  }

  mkdirSync(dirname(OUTPUT_PATH), { recursive: true });
  // No trailing newline: the file holds exactly the sentence, byte for byte.
  writeFileSync(OUTPUT_PATH, REVIEW, "utf8");

  // Verify what actually landed on disk, not just what we intended to write:
  // a partial or mangled write must fail the run instead of passing silently.
  const onDisk = readFileSync(OUTPUT_PATH, "utf8");
  if (onDisk !== REVIEW) {
    console.error("gate violation: file on disk differs from the review");
    process.exit(1);
  }
  const diskProblems = validate(onDisk);
  if (diskProblems.length > 0) {
    for (const problem of diskProblems) {
      console.error(`gate violation on disk: ${problem}`);
    }
    process.exit(1);
  }

  console.log(
    `wrote ${characterCount(REVIEW)} characters to ${OUTPUT_PATH}`,
  );
}

main();
