/* Kiểm tra 30 đề: đủ 15 câu, đúng phân bổ chương, đúng tỉ lệ dạng câu,
   đáp án chuẩn được chấm đúng, đáp án sai bị chấm sai */
const fs = require('fs'), path = require('path');
eval(fs.readFileSync(path.join(__dirname, '../dist/bundle.js'), 'utf8').replace(/if \(typeof module[^\n]*\n/g, ''));
let fails = [], total = 0;
const kinds = {};
EXAM.ids().forEach(id => {
  const ex = EXAM.get(id), plan = ex.plan, cnt = {}, types = {};
  const want = Object.values(plan.chs).reduce((a, b) => a + b, 0);
  if (ex.qs.length !== want) fails.push(id + ': ' + ex.qs.length + ' câu, cần ' + want);
  ex.qs.forEach(q => { cnt[q.ch] = (cnt[q.ch] || 0) + 1; types[q.part.t] = (types[q.part.t] || 0) + 1; });
  Object.keys(plan.chs).forEach(ch => { if (cnt[ch] !== plan.chs[ch]) fails.push(id + ': chương ' + ch + ' có ' + cnt[ch]); });
  if ((types.match || 0) !== plan.match) fails.push(id + ': ' + (types.match || 0) + ' câu ghép cặp');
  if ((types.multi || 0) !== plan.multi) fails.push(id + ': ' + (types.multi || 0) + ' câu chọn nhiều');
  Object.keys(types).forEach(t => { kinds[t] = (kinds[t] || 0) + types[t]; });
  const prompts = new Set();
  ex.qs.forEach(q => {
    total++;
    const p = q.part, where = id + ' câu ' + q.no + ' (ch' + q.ch + ', ' + p.t + ')';
    if (!/^(choice|tf|multi|match|num)$/.test(p.t)) fails.push(where + ': dạng gõ tự do chưa chuyển sang trắc nghiệm');
    if (prompts.has(q.p)) fails.push(where + ': trùng đề'); prompts.add(q.p);
    if (p.t === 'choice'){
      if (new Set(p.opts).size !== p.opts.length || p.opts.length < (p.opts[0] === 'Valid' ? 2 : 3)) fails.push(where + ': phương án trùng hoặc thiếu ' + JSON.stringify(p.opts));
      const vs = p.opts.map(o => { try { return /<|[a-zA-Z]{3}|\d \d/.test(o) ? null : parseNum(o); } catch (e) { return null; } });
      if (vs.every(v => v != null && isFinite(v)) && new Set(vs.map(v => v.toFixed(6))).size !== vs.length) fails.push(where + ': hai phương án cùng giá trị ' + JSON.stringify(p.opts));
    }
    if (p.t === 'multi'){
      if (p.opts.length < 3 || !p.a.length || p.a.length === p.opts.length && p.opts.length < 4) fails.push(where + ': chọn nhiều không hợp lệ ' + JSON.stringify(p.opts) + ' ' + p.a);
      if (new Set(p.opts).size !== p.opts.length) fails.push(where + ': phương án trùng');
    }
    if (p.t === 'match'){
      if (p.items.length < 2 || new Set(p.choices).size !== p.choices.length || p.a.some(i => i < 0)) fails.push(where + ': ghép cặp không hợp lệ ' + JSON.stringify(p));
    }
    const good = (p.t === 'multi' || p.t === 'match') ? p.a.join(',') : (p.t === 'tf' || p.t === 'choice') ? p.a : p.s;
    const r = checkPart(p, good);
    if (r.ok !== true) fails.push(where + ' "' + good + '" -> ' + JSON.stringify(r) + ' | ' + q.p.slice(0, 80));
    let bad = null;
    if (p.t === 'num' && !p.inf) bad = String(p.a + 1 + Math.abs(p.a) * 0.5);
    if (p.t === 'choice') bad = String((+p.a + 1) % p.opts.length);
    if (p.t === 'multi') bad = p.a.length > 1 ? p.a.slice(1).join(',') : p.opts.map((_, i) => i).join(',');
    if (p.t === 'match') bad = [p.a[1], p.a[0]].concat(p.a.slice(2)).join(',');
    if (bad != null && checkPart(p, bad).ok) fails.push(where + ': đáp án sai vẫn được chấm đúng (' + bad + ')');
    if (/undefined|NaN|Infinity/.test(q.p + q.sol + p.s + JSON.stringify(p.opts || p.choices || ''))) fails.push(where + ': có undefined/NaN');
  });
});
console.log('Đã kiểm ' + EXAM.ids().length + ' đề, ' + total + ' câu, ' + fails.length + ' lỗi. Dạng câu: ' + JSON.stringify(kinds));
if (fails.length) { console.log(fails.slice(0, 40).join('\n')); process.exit(1); }
