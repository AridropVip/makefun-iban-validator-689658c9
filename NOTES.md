# NOTES — u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9

- Judul usulan: **One byte pass, small-integer mod 97 — bulk IBAN validator in Node**
- Repo usulan: `AridropVip/makefun-iban-validator-689658c9`
- Deadline: 2026-12-21 11:00 WIB. Program tercepat: `main.ts`
  (Node 22, plain JS), baca `/input/<id>.in`, tulis `/output/<id>.out`,
  cap 1,9 detik/test, hidden test ±95–110 ribu baris.
- File draft: `main.ts`, `README.md`, `NOTES.md`.

## Algoritma

- Satu pass atas byte input. Tabel nilai byte: digit 0–9, huruf
  (kedua case) 10–35, selain itu −1; spasi dilewati, LF mengakhiri
  baris (satu-satunya whitespace di test menurut RULES).
- Dua karakter non-spasi pertama harus huruf ASCII (nilai ≥10), kalau
  tidak jawabannya `XX INVALID` dan sisa baris dilompati langsung ke
  LF dengan `indexOf` native. CC ditulis uppercase.
- Posisi 2–3 harus digit; posisi ≥4 harus alfanumerik; karakter ke-35
  membuat panjang >34 — ketiganya `CC INVALID` dan baris langsung
  dilompati. Jadi format `^[A-Z]{2}\d{2}[A-Z0-9]+$` dan panjang 15–34
  dicek per karakter tanpa regex/string per baris. Byte UTF-8 ≥128
  (huruf non-ASCII) bernilai −1: di awal → `XX`, di dalam → invalid.
- Checksum tanpa memindahkan string: nilai suffix (karakter ke-5 dst)
  diakumulasi `r = r*10+d` / `r*100+v`, direduksi `r %= 97` bila
  `r > 1e7` agar tetap small integer; 4 karakter pertama selalu
  mengembang jadi 6 digit, jadi valid iff
  `((r % 97) * 27 + head) % 97 === 1` (10^6 mod 97 = 27). Check digit
  00/01/99 dan CC `XX` yang lolos checksum tetap VALID, sesuai RULES.
- Output ditulis byte-per-byte ke Buffer pra-alokasi (tumbuh jarang
  untuk test baris kosong), satu `writeFileSync` di akhir.

## Validasi + benchmark (lokal, simulasi /input–/output)

- Contoh brief: persis `GB VALID / DE INVALID / XX INVALID`.
- 3.006 baris campuran vs referensi lambat (regex + BigInt-style
  `int(num) % 97` di Python): **identik persis** — valid acak,
  satu-error, junk, panjang 15/34/35+, CC XX, baris kosong/spasi,
  huruf non-ASCII di awal/tengah, grup-4 + lowercase + spasi ekstra,
  dan valid dengan check digit 00/01/02/97/98/99.
- Benchmark 100.000 baris campuran (2.338.450 byte): **0,239–0,282
  detik** per run termasuk start Node lokal (null Node lokal ±0,176
  detik, jadi net ±0,07–0,11 detik). Campuran lain 100 ribu baris:
  mostly-valid min 0,286; huruf-34 min 0,314; layout spasi+lowercase
  min 0,254; XX-heavy min 0,266; baris panjang 70 char min 0,381
  detik. Ambang reduksi 1e7 dipilih dari varian 1e5–8e13 (small
  integer tercepat, selisih dalam noise).
- Deterministik, tanpa dependensi/jaringan/secret.

## Hambatan / catatan

- Mengandalkan jaminan RULES: tiap baris berakhir LF (termasuk
  terakhir), whitespace hanya spasi, tanpa tab/CR. Di luar jaminan
  itu baris terakhir tanpa LF tidak akan dijawab.
- Node lokal v24, grader Node 22; kode plain JS + import `node:fs`.
- Belum push/bundle/submit; menunggu koordinator.
