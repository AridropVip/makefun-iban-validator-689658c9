import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

// Byte value table: digits 0-9, letters (either case) 10-35, else -1.
// A letter therefore also reads as ">= 10", a digit as "0..9".
const VAL = new Int8Array(256).fill(-1);
for (let i = 0; i < 10; i++) VAL[48 + i] = i;
for (let i = 0; i < 26; i++) VAL[65 + i] = VAL[97 + i] = 10 + i;

const name = readdirSync('/input')[0];
const data = readFileSync('/input/' + name);
const len = data.length;

// Output is at most 11 bytes a line; grow rarely (empty-line tests).
let cap = (len >> 1) + 1024;
let out = Buffer.allocUnsafe(cap);
let o = 0;

// Per-line state. pos = non-space characters seen; r = running value of
// the rearranged suffix (chars from the 5th on), reduced mod 97 only
// when it grows large; head = expanded value of the first four chars.
let pos = 0, c0 = 0, c1 = 0, r = 0, head = 0;

for (let i = 0; i < len; i++) {
  const b = data[i];
  if (b <= 32) { // only LF (10) and space (32) occur
    if (b === 32) continue;
    // End of line: emit the answer.
    if (o + 11 > cap) {
      const bigger = Buffer.allocUnsafe(cap *= 2);
      out.copy(bigger, 0, 0, o);
      out = bigger;
    }
    if (pos < 2) { // fewer than two leading letters (incl. empty lines)
      out[o++] = 88; out[o++] = 88; // XX
      out[o++] = 32;
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
    } else {
      out[o++] = c0; out[o++] = c1; out[o++] = 32;
      // Valid iff 15..34 chars and (suffix * 10^6 + head) % 97 === 1,
      // since the first four chars expand to exactly six digits and
      // 10^6 % 97 === 27. Format was checked character by character.
      if (pos >= 15 && ((r % 97) * 27 + head) % 97 === 1) {
        out[o++] = 86; out[o++] = 65; out[o++] = 76; out[o++] = 73;
        out[o++] = 68; out[o++] = 10;
      } else {
        out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
        out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      }
    }
    pos = 0; r = 0; head = 0;
    continue;
  }

  const v = VAL[b];
  if (pos >= 4) {
    if (v < 0 || pos === 34) {
      // Bad character, or a 35th character: CC INVALID whatever follows,
      // so skip straight to the line feed.
      if (o + 11 > cap) {
        const bigger = Buffer.allocUnsafe(cap *= 2);
        out.copy(bigger, 0, 0, o);
        out = bigger;
      }
      out[o++] = c0; out[o++] = c1; out[o++] = 32;
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      const nl = data.indexOf(10, i);
      i = nl < 0 ? len : nl;
      pos = 0; r = 0; head = 0;
      continue;
    }
    r = v > 9 ? r * 100 + v : r * 10 + v;
    if (r > 1e7) r %= 97; // r*100+v then stays a small integer
    pos++;
  } else if (pos < 2) {
    if (v < 10) { // not an ASCII letter: XX INVALID, skip the line
      if (o + 11 > cap) {
        const bigger = Buffer.allocUnsafe(cap *= 2);
        out.copy(bigger, 0, 0, o);
        out = bigger;
      }
      out[o++] = 88; out[o++] = 88; out[o++] = 32;
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      const nl = data.indexOf(10, i);
      i = nl < 0 ? len : nl;
      pos = 0; r = 0; head = 0;
      continue;
    }
    if (pos === 0) c0 = b >= 97 ? b - 32 : b;
    else c1 = b >= 97 ? b - 32 : b;
    head = head * 100 + v;
    pos++;
  } else { // check digits, positions 2 and 3
    if (v < 0 || v > 9) { // CC INVALID, skip the line
      if (o + 11 > cap) {
        const bigger = Buffer.allocUnsafe(cap *= 2);
        out.copy(bigger, 0, 0, o);
        out = bigger;
      }
      out[o++] = c0; out[o++] = c1; out[o++] = 32;
      out[o++] = 73; out[o++] = 78; out[o++] = 86; out[o++] = 65;
      out[o++] = 76; out[o++] = 73; out[o++] = 68; out[o++] = 10;
      const nl = data.indexOf(10, i);
      i = nl < 0 ? len : nl;
      pos = 0; r = 0; head = 0;
      continue;
    }
    head = head * 10 + v;
    pos++;
  }
}

writeFileSync('/output/' + name.slice(0, -3) + '.out', out.subarray(0, o));
