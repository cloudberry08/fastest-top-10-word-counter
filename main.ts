// Top-10 word counter, written from scratch. One byte scan (no decode,
// no regex, no per-word string alloc): FNV-1a hash into an open-addressing
// table keyed by word bytes in one flat arena; top 10 by one pass.
// Deterministic by construction: input files are processed in sorted
// filename order, every .in file in /input gets its own /output/<id>.out,
// fresh tables per file, no Date/random/network, and the sort comparator
// is a total order (count desc, then word byte order), so nothing depends
// on directory order or hash-table iteration order. /output is created
// up front (guarded: a failure there must never crash the run), because
// the grader may restore /output between amplified invocations.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

try { mkdirSync('/output', { recursive: true }); } catch (e) {}

function run(id) {
  let b = readFileSync('/input/' + id + '.in'), n = b.length;

  let cap = 1024, mask = cap - 1, si = new Int32Array(cap), sh = new Int32Array(cap);
  let nd = 0, no = new Int32Array(256), nl = new Int32Array(256), nc = new Int32Array(256), nh = new Int32Array(256);
  let ar = new Uint8Array(4096), al = 0;

  function gd() {
    let m = no.length * 2, a = new Int32Array(m), c = new Int32Array(m), d = new Int32Array(m), e = new Int32Array(m);
    a.set(no); c.set(nl); d.set(nc); e.set(nh); no = a; nl = c; nc = d; nh = e;
  }
  function gt() {
    let m = cap * 2, a = new Int32Array(m), c = new Int32Array(m), k = m - 1;
    for (let d = 0; d < nd; d++) { let s = nh[d] & k; while (a[s]) s = (s + 1) & k; a[s] = d + 1; c[s] = nh[d]; }
    cap = m; mask = k; si = a; sh = c;
  }

  let i = 0;
  while (i < n) {
    let c = b[i], l = c | 32;
    if (l < 97 || l > 122) { i++; continue; }
    let st = i, h = 2166136261;
    while (i < n) {
      c = b[i]; l = c | 32;
      if (l < 97 || l > 122) break;
      h ^= l; h = Math.imul(h, 16777619);
      i++;
    }
    let len = i - st, s = h & mask;
    for (;;) {
      let di = si[s];
      if (!di) {
        if (nd === no.length) gd();
        if (nd * 10 > cap * 7) { gt(); s = h & mask; continue; }
        if (al + len > ar.length) { let na = new Uint8Array(Math.max(ar.length * 2, al + len)); na.set(ar.subarray(0, al)); ar = na; }
        let o = al;
        for (let j = 0; j < len; j++) ar[o + j] = b[st + j] | 32;
        al += len;
        no[nd] = o; nl[nd] = len; nc[nd] = 1; nh[nd] = h;
        si[s] = nd + 1; sh[s] = h; nd++;
        break;
      }
      if (sh[s] === h) {
        let d = di - 1;
        if (nl[d] === len) {
          let o = no[d], e = 1;
          for (let j = 0; j < len; j++) if (ar[o + j] !== (b[st + j] | 32)) { e = 0; break; }
          if (e) { nc[d]++; break; }
        }
      }
      s = (s + 1) & mask;
    }
  }

  function wl(a, q) {
    let la = nl[a], lb = nl[q], m = la < lb ? la : lb, oa = no[a], ob = no[q];
    for (let j = 0; j < m; j++) { let x = ar[oa + j], y = ar[ob + j]; if (x !== y) return x < y; }
    return la < lb;
  }
  function cb(a, q) {
    let x = nc[a], y = nc[q];
    if (x !== y) return y - x;
    return a === q ? 0 : wl(a, q) ? -1 : 1;
  }
  let best = [];
  for (let d = 0; d < nd; d++) {
    if (best.length < 10) { best.push(d); if (best.length === 10) best.sort(cb); }
    else {
      let w = best[9];
      if (nc[d] > nc[w] || (nc[d] === nc[w] && wl(d, w))) { best[9] = d; best.sort(cb); }
    }
  }
  if (best.length < 10) best.sort(cb);

  let out = '';
  for (let k = 0; k < best.length; k++) {
    let d = best[k];
    out += Buffer.from(ar.subarray(no[d], no[d] + nl[d])).toString('ascii') + ' ' + nc[d] + '\n';
  }
  writeFileSync('/output/' + id + '.out', out);
}

let files = readdirSync('/input');
files.sort();
for (let k = 0; k < files.length; k++) if (files[k].endsWith('.in')) run(files[k].slice(0, -3));
