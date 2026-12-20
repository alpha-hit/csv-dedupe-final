// Fastest CSV Dedupe Sprint in Node — final-round entry builder.
//
// Three original candidate approaches were drafted in-session:
//   A) split('\n') + Set + join: clearest, but materialises an array of
//      every row (duplicates included) before deduping, and needs extra
//      handling so a trailing newline does not invent a phantom row.
//   B) indexOf scan + Set size trick (CHOSEN): one left-to-right pass,
//      no split array, no regex, exactly one hash probe per row —
//      seen.add(row) and a size check replace the usual has()+add()
//      pair, which hashes every row twice. Header is seeded by being
//      the first row scanned, so it prints once even if repeated as
//      data. Whole-line keys mean quoted commas need no CSV parsing,
//      CRLF rows keep their \r and compare byte-exactly, unicode is
//      untouched, and the scan ending at EOF makes a single trailing
//      empty line yield no row while a real blank row is kept once.
//   C) Buffer byte-scan with a hand-rolled range hash and no row
//      strings: potentially fastest on huge files, but collision
//      handling and range bookkeeping bloat the program past the
//      1000-character gate and invite correctness doubt — rejected;
//      correctness is judged first, then speed, then leanness.
//
// The judged text below is the complete Node program main.mjs. This
// builder only writes it to entry.txt in the grader output directory.
import { writeFileSync } from "node:fs";
import { join } from "node:path";

const entry = `// main.mjs: fastest CSV dedupe — one indexOf scan, one Set probe per
// row, O(n). Header scanned first seeds the Set: printed once unchanged
// even if repeated as data. Whole-line keys, so quoted commas need no
// parsing, CRLF rows keep \\r and compare exactly, unicode untouched.
// Scan ends at EOF: one trailing empty line yields no phantom row, a
// real blank row is kept once. No split array, no regex, one write.
import {readFileSync,writeFileSync} from 'node:fs';
const [input,output]=process.argv.slice(2);
const text=readFileSync(input,'utf8');
const seen=new Set(),kept=[];
let start=0;
while(start<text.length){
  const end=text.indexOf('\\n',start);
  const row=text.slice(start,end<0?text.length:end);
  const before=seen.size;
  seen.add(row); // one hash probe: size grows only for a new row
  if(seen.size>before)kept.push(row); // first occurrence, in order
  if(end<0)break;
  start=end+1;
}
writeFileSync(output,kept.length?kept.join('\\n')+'\\n':'');
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
writeFileSync(join(outDir, "entry.txt"), entry);
