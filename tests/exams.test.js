/* Kiểm tra 30 đề: đủ 20 câu, đúng phân bổ chương, đáp án chuẩn qua bộ chấm, đáp án sai bị từ chối */
const fs = require('fs'), path = require('path');
eval(fs.readFileSync(path.join(__dirname, '../dist/bundle.js'), 'utf8').replace(/if \(typeof module[^\n]*\n/g, ''));
let fails = [], total = 0;
EXAM.ids().forEach(id => {
  const ex = EXAM.get(id);
  if (ex.qs.length !== 20) fails.push(id + ': ' + ex.qs.length + ' câu');
  const plan = EXAM.PLAN[ex.kind], cnt = {};
  ex.qs.forEach(q => cnt[q.ch] = (cnt[q.ch] || 0) + 1);
  Object.keys(plan).forEach(ch => { if (cnt[ch] !== plan[ch]) fails.push(id + ': chương ' + ch + ' có ' + cnt[ch]); });
  const prompts = new Set();
  ex.qs.forEach(q => {
    total++;
    const p = q.part, where = id + ' câu ' + q.no + ' (ch' + q.ch + ')';
    if (prompts.has(q.p)) fails.push(where + ': trùng đề'); prompts.add(q.p);
    if (p.t === 'choice' && (new Set(p.opts)).size !== p.opts.length) fails.push(where + ': phương án trùng');
    if (p.t === 'choice' && p.opts.length < 2) fails.push(where + ': thiếu phương án');
    const inp = p.ex != null ? p.ex : (p.t === 'tf' || p.t === 'choice') ? p.a : p.s;
    const r = checkPart(p, inp);
    if (r.ok !== true) fails.push(where + ' [' + p.t + '] "' + inp + '" -> ' + JSON.stringify(r) + ' | ' + q.p.slice(0, 90));
    if (p.t === 'num' && !p.inf && !p.err) { const bad = checkPart(p, String(p.a + 1 + Math.abs(p.a) * 0.5)); if (bad.ok) fails.push(where + ': đáp án sai vẫn được chấm đúng'); }
    if (p.t === 'choice') { const w = String((+p.a + 1) % p.opts.length); if (checkPart(p, w).ok) fails.push(where + ': chọn sai vẫn đúng'); }
    if (/undefined|NaN/.test(q.p + q.sol + p.s)) fails.push(where + ': có undefined/NaN');
  });
});
console.log('Đã kiểm ' + EXAM.ids().length + ' đề, ' + total + ' câu, ' + fails.length + ' lỗi');
if (fails.length) { console.log(fails.slice(0, 40).join('\n')); process.exit(1); }
