// Bulk IBAN checksum validator.
// Each input line is stripped of spaces and upper-cased; the answer
// is "<CC> VALID" or "<CC> INVALID", with XX when the line does not
// start with two ASCII letters. Validity is the brief's exact rule:
// length 15..34, shape CCdd + alphanumerics, and the rearranged
// number (first four characters moved to the end, letters worth
// 10..35) congruent to 1 modulo 97. The mod is accumulated digit
// by digit in one pass, so no big integers are ever built.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

function isLetter(code: number): boolean {
  return code >= 65 && code <= 90; // A-Z
}

function checkLine(raw: string): string {
  const s = raw.replace(/ /g, "").toUpperCase();
  if (s.length < 2 || !isLetter(s.charCodeAt(0)) ||
      !isLetter(s.charCodeAt(1))) {
    return "XX INVALID";
  }
  const cc = s.slice(0, 2);
  if (s.length < 15 || s.length > 34) return cc + " INVALID";
  const d0 = s.charCodeAt(2), d1 = s.charCodeAt(3);
  if (d0 < 48 || d0 > 57 || d1 < 48 || d1 > 57) return cc + " INVALID";
  let mod = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt((i + 4) % s.length);
    if (ch >= 48 && ch <= 57) {
      mod = (mod * 10 + (ch - 48)) % 97;
    } else if (isLetter(ch)) {
      const v = ch - 55; // A=10 .. Z=35, always two decimal digits
      mod = (mod * 100 + v) % 97;
    } else {
      return cc + " INVALID";
    }
  }
  return cc + (mod === 1 ? " VALID" : " INVALID");
}

function solve(text: string): string {
  const lines = text.split("\n");
  if (lines.length && lines[lines.length - 1] === "") lines.pop();
  const out = new Array<string>(lines.length);
  for (let i = 0; i < lines.length; i++) {
    out[i] = checkLine(lines[i].replace(/\r$/, ""));
  }
  return out.length ? out.join("\n") + "\n" : "";
}

let inputName: string | null = null;
try {
  const names = readdirSync("/input").filter((n) => n.endsWith(".in"));
  names.sort();
  inputName = names.length ? names[0] : null;
} catch {
  inputName = null;
}

if (inputName) {
  const text = readFileSync(`/input/${inputName}`, "utf8");
  mkdirSync("/output", { recursive: true });
  writeFileSync(`/output/${inputName.slice(0, -3)}.out`, solve(text));
} else {
  const chunks: Buffer[] = [];
  process.stdin.on("data", (c) => chunks.push(c as Buffer));
  process.stdin.on("end", () => {
    process.stdout.write(solve(Buffer.concat(chunks).toString("utf8")));
  });
}
