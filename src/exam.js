/* ===== Practice papers modelled on the real MATH1179 assessments =====
   Coursework 1 (40%): 15 questions, 2 hours, Sets, Numbers, Algebra, Logic, Functions (as stated on the module Moodle page).
   Coursework 2 (60%): no brief published yet; these papers cover the remaining topics and are a prediction.
   Question formats follow the module's Moodle quizzes: multiple choice, select all that apply, numeric answer, matching.
   Every paper is generated from a fixed seed, so paper "cw1-3" is identical for every student and every visit. */
var EXAM = (function(){
  function mulberry(seed){ return function(){ seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash(s){ var h = 2166136261; for (var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function Rng(seed){
    var f = mulberry(seed), r = {f:f};
    r.i = function(a, b){ return a + Math.floor(f() * (b - a + 1)); };
    r.pick = function(a){ return a[Math.floor(f() * a.length)]; };
    r.shuffle = function(a){ a = a.slice(); for (var i = a.length - 1; i > 0; i--){ var j = Math.floor(f() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    r.sample = function(a, k){ return r.shuffle(a).slice(0, k); };
    r.nz = function(a, b){ var v; do { v = r.i(a, b); } while (v === 0); return v; };
    return r;
  }
  /* ---------- formatting helpers ---------- */
  function gcd(a, b){ a = Math.abs(a); b = Math.abs(b); while (b){ var t = a % b; a = b; b = t; } return a || 1; }
  function frac(n, d){ if (d < 0){ n = -n; d = -d; } var g = gcd(n, d); n /= g; d /= g; return (n < 0 ? '−' : '') + Math.abs(n) + (d === 1 ? '' : '/' + d); }
  function m(n){ return n < 0 ? '−' + Math.abs(n) : String(n); }
  function trim(x, k){ return m(+x.toFixed(k == null ? 4 : k)); }
  function fixed(x, k){ var s = Math.abs(x).toFixed(k); return (x < 0 && +s !== 0 ? '−' : '') + s; }
  function setStr(a){ return a.length ? '{' + a.join(', ') + '}' : '∅'; }
  var SUBD = '₀₁₂₃₄₅₆₇₈₉', SUPD = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  function sub(n){ return String(n).split('').map(function(d){ return SUBD[+d]; }).join(''); }
  function sup(n){ return (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map(function(d){ return SUPD[+d]; }).join(''); }
  function poly(c, v){
    v = v || 'x'; var deg = c.length - 1, out = '';
    c.forEach(function(k, i){ var p = deg - i; if (k === 0) return; var a = Math.abs(k);
      var body = p === 0 ? String(a) : (a === 1 ? '' : a) + v + (p === 2 ? '²' : p === 3 ? '³' : '');
      out += out ? (k < 0 ? ' − ' : ' + ') + body : (k < 0 ? '−' : '') + body; });
    return out || '0';
  }
  function lin2(a, b){ return poly([a, 0]).replace(/ \+ 0$/, '') + (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'y'; }
  function piStr(n, d){ var g = gcd(n, d); n /= g; d /= g; return (n === 1 ? '' : n) + 'π' + (d === 1 ? '' : '/' + d); }
  function matHTML(M){ return '<span class="mat"><span class="mb">' + M.map(function(row){ return '<span class="mr">' + row.map(function(v){ return '<span>' + (typeof v === 'number' ? m(v) : v) + '</span>'; }).join('') + '</span>'; }).join('') + '</span></span>'; }
  function matStr(M){ return M.map(function(row){ return row.map(function(v){ return typeof v === 'number' ? m(v) : v; }).join(' '); }).join('; '); }
  function code(s){ return '<pre class="code">' + s + '</pre>'; }
  function byNum(a, b){ return a - b; }
  function range(a, b){ var o = []; for (var i = a; i <= b; i++) o.push(i); return o; }
  function bin(v){ return v.toString(2); }
  function inB(v, base){ return v.toString(base).toUpperCase() + sub(base); }
  function sciStr(mt, e){ return mt + ' × 10' + sup(e); }

  /* ---------- question builders ---------- */
  // o: {fig, wrongs (distractor strings in the same format as the answer), keep (stay numeric entry), mc (pretty correct option), html}
  function Q(p, part, sol, o){ o = o || {}; return {p:p, part:part, sol:sol, fig:o.fig || '', wrongs:o.wrongs || [], keep:!!o.keep, mc:o.mc, html:!!o.html}; }
  function mc(r, correct, wrongs, html){
    var opts = [correct]; wrongs.forEach(function(w){ if (opts.indexOf(w) < 0 && opts.length < 4) opts.push(w); });
    opts = r.shuffle(opts); var p = CHO('Answer', opts, opts.indexOf(correct)); p.html = !!html; return p;
  }
  function multi(r, pool, label){
    var seen = {}; pool = pool.filter(function(x){ if (seen[x[0]]) return false; seen[x[0]] = 1; return true; });
    var T = r.shuffle(pool.filter(function(x){ return x[1]; })), F = r.shuffle(pool.filter(function(x){ return !x[1]; }));
    var nt = Math.max(1, Math.min(T.length, r.i(1, 3))), nf = Math.min(F.length, 4 - nt);
    if (nt + nf < 4) nt = Math.min(T.length, 4 - nf);
    if (nf === 0 && F.length){ nf = 1; if (nt > 3) nt = 3; }
    var pick = r.shuffle(T.slice(0, nt).concat(F.slice(0, nf))), a = [];
    pick.forEach(function(x, i){ if (x[1]) a.push(i); });
    return {t:'multi', l:label || 'Answer', opts:pick.map(function(x){ return x[0]; }), a:a, s:pick.filter(function(x){ return x[1]; }).map(function(x){ return x[0]; }).join(' · ')};
  }
  function match(r, pairs, extras){
    var choices = pairs.map(function(p){ return p[1]; });
    (extras || []).forEach(function(e){ if (choices.indexOf(e) < 0 && choices.length < pairs.length + 1) choices.push(e); });
    choices = r.shuffle(choices);
    return {t:'match', l:'Answer', items:pairs.map(function(p){ return p[0]; }), choices:choices, a:pairs.map(function(p){ return choices.indexOf(p[1]); }), s:pairs.map(function(p){ return p[0] + ' → ' + p[1]; }).join('; ')};
  }
  function distinct(arr){ return arr.every(function(x, i){ return arr.indexOf(x) === i; }); }
  function numLike(v, ref){ var mm = /\.(\d+)/.exec(String(ref)); return mm ? fixed(v, mm[1].length) : m(Number.isInteger(v) ? v : +v.toFixed(2)); }
  function autoNum(r, a, ref){ var c = Number.isInteger(a) ? [a + 1, a - 1, a + 2, 2 * a, a - 2, a + 10, -a] : [a * 1.1, a * 0.9, a + 1, a - 1, a * 2, a / 2]; return r.shuffle(c).map(function(v){ return numLike(v, ref); }); }
  function val(s){ try { var v = parseNum(String(s)); return isFinite(v) ? v : null; } catch (e) { return null; } }
  function toMC(r, q, preferNum){
    var p = q.part;
    if (/^(choice|tf|multi|match)$/.test(p.t)) return q;
    if (p.t === 'num' && (q.keep || preferNum)) return q;
    var correct = q.mc || p.s, opts = [correct], vals = p.t === 'num' ? [p.a] : null;
    var cands = q.wrongs.map(String).concat(p.t === 'num' ? autoNum(r, p.a, correct) : []);
    cands.forEach(function(w){
      if (opts.length >= 4 || opts.indexOf(w) >= 0) return;
      if (vals){ var v = val(w); if (v == null || vals.some(function(x){ return Math.abs(x - v) <= 1e-9 + Math.abs(x) * 1e-6; })) return; vals.push(v); }
      opts.push(w);
    });
    if (opts.length < 4) return q;
    q.part = mc(r, correct, opts.slice(1), q.html);
    return q;
  }

  /* ================= 1. Sets ================= */
  var U10 = range(1, 10);
  function inS(S, x){ return S.indexOf(x) >= 0; }
  var SETOPS = [['A ∪ B', function(a, b){ return a || b; }], ['A ∩ B', function(a, b){ return a && b; }], ['A′ ∩ B', function(a, b){ return !a && b; }], ['A \\ B', function(a, b){ return a && !b; }], ['(A ∪ B)′', function(a, b){ return !(a || b); }], ['A′ ∪ B′', function(a, b){ return !a || !b; }], ['A′', function(a){ return !a; }], ['B′', function(a, b){ return !b; }]];
  function opSet(op, A, B){ return U10.filter(function(x){ return op[1](inS(A, x), inS(B, x)); }); }
  function twoSets(r){ return [r.sample(U10, r.i(4, 6)).sort(byNum), r.sample(U10, r.i(4, 6)).sort(byNum)]; }
  var G1 = [
    function setOps(r){
      var S = twoSets(r), A = S[0], B = S[1], op = r.pick(SETOPS.slice(0, 6)), ans = opSet(op, A, B);
      var wr = SETOPS.filter(function(o){ return o !== op; }).map(function(o){ return setStr(opSet(o, A, B)); });
      return Q('U = {1, 2, …, 10}, A = ' + setStr(A) + ' and B = ' + setStr(B) + '. Identify the set <b>' + op[0] + '</b>.',
        S0('Answer', ans), '<p>A′ = ' + setStr(opSet(SETOPS[6], A, B)) + ', B′ = ' + setStr(opSet(SETOPS[7], A, B)) + ', A ∩ B = ' + setStr(opSet(SETOPS[1], A, B)) + '. Vậy ' + op[0] + ' = ' + setStr(ans) + '.</p>', {wrongs:r.shuffle(wr)});
    },
    function venn2(r){
      var ctx = r.pick([['students', 'play football', 'play tennis'], ['customers', 'bought a laptop', 'bought a phone'], ['employees', 'speak French', 'speak German'], ['children', 'have a cat', 'have a dog']]);
      var both = r.i(3, 12), oa = r.i(4, 18), ob = r.i(4, 18), none = r.i(2, 10), n = both + oa + ob + none, askBoth = r.f() < 0.55, uni = n - none;
      var p = 'In a group of ' + n + ' ' + ctx[0] + ', ' + (oa + both) + ' ' + ctx[1] + ' and ' + (ob + both) + ' ' + ctx[2] + '. ' + none + ' do neither. ' + (askBoth ? 'How many do both?' : 'How many ' + ctx[1] + ' but not the other (only the first)?');
      var sol = '<p>|A ∪ B| = ' + n + ' − ' + none + ' = ' + uni + '. |A ∩ B| = |A| + |B| − |A ∪ B| = ' + (oa + both) + ' + ' + (ob + both) + ' − ' + uni + ' = ' + both + '.' + (askBoth ? '' : ' Chỉ thuộc A: ' + (oa + both) + ' − ' + both + ' = ' + oa + '.') + '</p>';
      return Q(p, N('Answer', askBoth ? both : oa), sol, {wrongs:askBoth ? [oa + ob + 2 * both - n, both + none, uni - oa - ob] : [oa + both, both, oa + none]});
    },
    function venn3(r){
      var a = r.i(2, 15), b = r.i(2, 15), c = r.i(2, 15), ab = r.i(1, 10), bc = r.i(1, 10), ac = r.i(1, 10), abc = r.i(1, 9), none = r.i(0, 8);
      var W = a + ab + ac + abc, C = b + ab + bc + abc, T = c + bc + ac + abc, uni = a + b + c + ab + bc + ac + abc, n = uni + none, WT = ac + abc;
      var p = n + ' staff recorded how they travel to work. ' + uni + ' used at least one of walking (W), car (C) or train (T). ' + W + ' walked, ' + C + ' used a car and ' + T + ' took the train. ' + (ab + abc) + ' used both walking and car, ' + (bc + abc) + ' used car and train, and ' + abc + ' used all three. How many walked and took the train but did not use a car?';
      var sol = '<p>|W ∩ T| = |W| + |C| + |T| − |W ∩ C| − |C ∩ T| + |W ∩ C ∩ T| − |W ∪ C ∪ T| = ' + W + ' + ' + C + ' + ' + T + ' − ' + (ab + abc) + ' − ' + (bc + abc) + ' + ' + abc + ' − ' + uni + ' = ' + WT + '. Bỏ những người dùng cả ba: ' + WT + ' − ' + abc + ' = ' + ac + '.</p>';
      return Q(p, N('Answer', ac), sol, {wrongs:[WT, ac + abc + ab, abc]});
    },
    function counting(r){
      if (r.f() < 0.5){
        var k = r.i(1, 3), d = r.i(2, 4), ex = '', i;
        for (i = 0; i < k; i++) ex += r.pick('abcdefghijklmnopqrstuvwxyz'.split(''));
        for (i = 0; i < d; i++) ex += r.i(0, 9);
        var ans = Math.pow(26, k) * Math.pow(10, d);
        return Q('A username is ' + k + ' lower-case letter' + (k > 1 ? 's' : '') + ' followed by ' + d + ' digits, e.g. "' + ex + '". How many usernames are possible?',
          N('Answer', ans), '<p>Tập username là ' + Array(k + 1).join('L × ') + Array(d + 1).join('D × ').replace(/ × $/, '') + ', với |L| = 26, |D| = 10. Số phần tử: 26' + sup(k) + ' × 10' + sup(d) + ' = ' + ans + '.</p>',
          {wrongs:[26 * k * 10 * d, Math.pow(26, k) + Math.pow(10, d), Math.pow(26, k) * Math.pow(10, d - 1)]});
      }
      var x = r.i(2, 6), y = r.i(2, 6), z = r.i(2, 5);
      return Q('|A| = ' + x + ', |B| = ' + y + ' and |C| = ' + z + '. How many elements does A × B × C have?', N('Answer', x * y * z), '<p>|A × B × C| = |A| × |B| × |C| = ' + x + ' × ' + y + ' × ' + z + ' = ' + (x * y * z) + '.</p>', {wrongs:[x + y + z, x * y + z, x * y * z * 2]});
    },
    function tf(r){
      var A = r.sample(range(1, 12), 5).sort(byNum), x = r.i(1, 12), y, k = r.pick([4, 5, 6]), z = r.pick(A), a1 = r.pick(A);
      do { y = r.f() < 0.5 ? r.pick(A) : r.i(1, 12); } while (y === a1);
      var s = r.pick([
        [x + ' ∈ A', inS(A, x), x + (inS(A, x) ? ' có' : ' không có') + ' trong A.'],
        ['{' + a1 + ', ' + y + '} ⊆ A', inS(A, y), inS(A, y) ? 'Cả hai phần tử đều thuộc A.' : y + ' không thuộc A, nên tập này không là tập con của A.'],
        ['∅ ⊆ A', true, 'Tập rỗng là tập con của mọi tập.'], ['A ⊂ A', false, 'A ⊂ A (tập con thật sự) đòi hỏi A ≠ A, nên sai. A ⊆ A thì đúng.'],
        ['A ∩ ∅ = A', false, 'A ∩ ∅ = ∅, không bằng A (vì A khác rỗng).'], ['A ∪ ∅ = A', true, 'Luật đồng nhất: A ∪ ∅ = A.'],
        ['|A| = ' + k, k === 5, 'A có 5 phần tử.'], ['{' + z + '} ∈ A', false, '{' + z + '} là một tập, không phải phần tử của A. Đúng phải viết ' + z + ' ∈ A hoặc {' + z + '} ⊆ A.']
      ]);
      return Q('A = ' + setStr(A) + '. True or false: <b>' + s[0] + '</b>', TF('Answer', s[1]), '<p>' + s[2] + '</p>');
    },
    function builder(r){
      var a = r.i(2, 9), b = a + r.i(5, 14);
      if (r.f() < 0.5){ var els = range(a, b - 1);
        return Q('A = {n : n ∈ ℕ, ' + a + ' ≤ n &lt; ' + b + '}. Find |A|.', N('Answer', b - a), '<p>A = ' + setStr(els.length > 8 ? [els[0], els[1], els[2], '…', els[els.length - 1]] : els) + ', gồm ' + (b - a) + ' phần tử (không lấy ' + b + ').</p>', {wrongs:[b - a + 1, b - a - 1, b]}); }
      var k = r.pick([2, 3, 4, 5]), list = range(a, b).filter(function(j){ return j % k === 0; });
      return Q('A = {n ∈ ℕ : ' + a + ' ≤ n ≤ ' + b + ' and n is a multiple of ' + k + '}. Find |A|.', N('Answer', list.length), '<p>A = ' + setStr(list) + ', nên |A| = ' + list.length + '.</p>', {wrongs:[list.length + 1, Math.round((b - a) / k) + 2, b - a + 1]});
    }
  ];
  function S0(l, a){ return S(l, a, setStr(a), {numeric:true, ph:'{1, 2, 3} hoặc ∅'}); }
  var M1 = {
    multi:function setMulti(r){
      var S = twoSets(r), A = S[0], B = S[1], I = opSet(SETOPS[1], A, B), Un = opSet(SETOPS[0], A, B), BmA = opSet(SETOPS[2], A, B), x = r.i(1, 10), y = r.i(1, 10), k = Un.length + r.pick([-1, 0, 1]);
      var fakeI = I.length ? I.slice(1) : [r.pick(A)];
      var pool = [[x + ' ∈ A ∩ B', inS(I, x)], [y + ' ∈ A′', !inS(A, y)], ['|A ∪ B| = ' + k, k === Un.length], ['A ∩ B ⊆ A', true], ['A ⊆ A ∪ B', true], ['B \\ A = ' + setStr(BmA), true], ['A ∩ B = ' + setStr(fakeI), false], ['∅ ∈ A', false], ['A ∪ B ⊆ A', Un.length === A.length]];
      return Q('U = {1, 2, …, 10}, A = ' + setStr(A) + ' and B = ' + setStr(B) + '. Which of the following statements are true? Select all that apply.', multi(r, pool),
        '<p>A ∩ B = ' + setStr(I) + ', A ∪ B = ' + setStr(Un) + ' (|A ∪ B| = ' + Un.length + '), B \\ A = ' + setStr(BmA) + '. ∅ là tập con của A nhưng không phải phần tử của A, nên "∅ ∈ A" sai.</p>');
    },
    match:function setMatch(r){
      var A, B, ops, res; do { var S = twoSets(r); A = S[0]; B = S[1]; ops = r.sample(SETOPS, 4); res = ops.map(function(o){ return setStr(opSet(o, A, B)); }); } while (!distinct(res));
      return Q('U = {1, 2, …, 10}, A = ' + setStr(A) + ' and B = ' + setStr(B) + '. Match each expression with the correct set.', match(r, [[ops[0][0], res[0]], [ops[1][0], res[1]], [ops[2][0], res[2]]], [res[3]]),
        '<p>' + ops.slice(0, 3).map(function(o, i){ return o[0] + ' = ' + res[i]; }).join('; ') + '.</p>');
    }
  };

  /* ================= 2. Numbers ================= */
  var G2 = [
    function toDec(r){
      var base = r.pick([2, 5, 8, 16]), v = base === 2 ? r.i(9, 63) : base === 5 ? r.i(13, 300) : base === 8 ? r.i(20, 511) : r.i(30, 4000), d = v.toString(base).toUpperCase(), n = d.length;
      return Q('Convert ' + d + sub(base) + ' to decimal.', N('Answer', v), '<p>' + d.split('').map(function(c, i){ return parseInt(c, base) + '×' + base + sup(n - 1 - i); }).join(' + ') + ' = ' + v + '.</p>', {keep:true});
    },
    function fromDec(r){
      var base = r.pick([2, 8, 16]), v = r.i(20, 250), b2 = bin(v), ans = v.toString(base).toUpperCase(), g = base === 8 ? 3 : 4, groups = [];
      for (var i = b2.length; i > 0; i -= g) groups.unshift(b2.slice(Math.max(0, i - g), i));
      return Q('Write ' + v + ' in base ' + base + '.', B('Answer', v, base), base === 2 ? '<p>Chia liên tiếp cho 2 rồi đọc số dư từ dưới lên: ' + v + ' = ' + b2 + '₂.</p>' : '<p>' + v + ' = ' + b2 + '₂. Nhóm ' + g + ' bit từ phải: ' + groups.join(' | ') + ' → ' + ans + sub(base) + '.</p>',
        {wrongs:[(v + 1).toString(base).toUpperCase(), (v - 1).toString(base).toUpperCase(), ans.split('').reverse().join(''), (v + base).toString(base).toUpperCase()]});
    },
    function binArith(r){
      var a = r.i(9, 60), b = r.i(5, 40), plus = r.f() < 0.5;
      if (!plus && a <= b){ var t = a; a = b + 1; b = t; }
      var A = bin(a), Bs = bin(b), ans = plus ? a + b : a - b, sol;
      if (plus) sol = '<p>Kiểm tra bằng hệ 10: ' + a + ' + ' + b + ' = ' + ans + ' = ' + bin(ans) + '₂.</p>';
      else {
        var pad = Bs; while (pad.length < A.length) pad = '0' + pad;
        var inv = pad.split('').map(function(c){ return c === '0' ? '1' : '0'; }).join(''), two = bin(parseInt(inv, 2) + 1); while (two.length < A.length) two = '0' + two;
        sol = '<p>Bù 2: đệm ' + Bs + ' thành ' + pad + ', đảo bit được ' + inv + ', cộng 1 được ' + two + '. ' + A + ' + ' + two + ' = ' + bin(a + parseInt(two, 2)) + ', bỏ bit tràn bên trái: ' + bin(ans) + '. Kiểm tra: ' + a + ' − ' + b + ' = ' + ans + '.</p>';
      }
      return Q('Work out in binary: ' + A + '₂ ' + (plus ? '+' : '−') + ' ' + Bs + '₂.', B('Answer', ans, 2), sol, {wrongs:[bin(a ^ b), bin(ans + 1), bin(Math.abs(ans - 2)), bin(ans + 4)]});
    },
    function fracArith(r){
      var a = r.i(1, 9), b = r.i(2, 9), c = r.i(1, 9), d = r.i(2, 9), op = r.pick(['+', '−', '×', '÷']), n, q;
      if (op === '+'){ n = a * d + c * b; q = b * d; } else if (op === '−'){ n = a * d - c * b; q = b * d; } else if (op === '×'){ n = a * c; q = b * d; } else { n = a * d; q = b * c; }
      var steps = op === '+' || op === '−' ? '(' + a + '×' + d + ' ' + op + ' ' + c + '×' + b + ')/(' + b + '×' + d + ') = ' + m(n) + '/' + q : op === '×' ? '(' + a + '×' + c + ')/(' + b + '×' + d + ') = ' + n + '/' + q : a + '/' + b + ' × ' + d + '/' + c + ' = ' + n + '/' + q;
      var wr = [frac(op === '÷' ? a * c : a * d, op === '÷' ? b * d : b * c), frac(a + c, b + d), frac(a * c, b * d)];
      if (n !== 0) wr.push(frac(q, n));
      return Q('Calculate ' + a + '/' + b + ' ' + op + ' ' + c + '/' + d + ', giving the answer as a fraction in its simplest form.', N('Answer', n / q, frac(n, q), {ph:'VD: 5/12'}), '<p>' + steps + ' = ' + frac(n, q) + '.</p>', {wrongs:wr});
    },
    function sci(r){
      var e1 = r.i(-8, 12), e2 = r.i(-8, 12), b = r.i(11, 99) / 10, mant, exp, a, p, mult = r.f() < 0.5;
      if (mult){ a = r.i(11, 99) / 10; mant = +(a * b).toFixed(6); exp = e1 + e2; p = 'Calculate (' + a + ' × 10' + sup(e1) + ') × (' + b + ' × 10' + sup(e2) + '). Give the answer in standard form.'; }
      else { var qm = r.i(11, 99) / 10, prod = +(qm * b).toFixed(6), ea = e1; if (prod >= 10){ prod = +(prod / 10).toFixed(6); ea += 1; } mant = qm; exp = ea - e2; p = 'Calculate (' + prod + ' × 10' + sup(ea) + ') ÷ (' + b + ' × 10' + sup(e2) + '). Give the answer in standard form.'; }
      if (mant >= 10){ mant = +(mant / 10).toFixed(6); exp += 1; }
      if (mant < 1){ mant = +(mant * 10).toFixed(6); exp -= 1; }
      var wrongExp = mult ? exp - 2 * e2 : exp + 2 * e2;
      return Q(p, N('Answer', mant * Math.pow(10, exp), mant + ' × 10^' + exp, {form:'sci', ph:'VD: 4.62 × 10^16'}), '<p>Nhân (hoặc chia) hai hệ số, cộng (hoặc trừ) số mũ, rồi đưa hệ số về khoảng 1 ≤ a &lt; 10: ' + sciStr(mant, exp) + '.</p>',
        {mc:sciStr(mant, exp), wrongs:[sciStr(mant, exp + 1), sciStr(mant, exp - 1), sciStr(mant, wrongExp === exp ? exp + 2 : wrongExp), sciStr(+(mant / 10).toFixed(6), exp)]});
    },
    function rounding(r){
      if (r.f() < 0.5){
        var x = r.pick([r.i(10000, 999999), r.i(100, 9999) / 1e6, r.i(1000, 99999) / 10]), k = r.pick([2, 3]);
        var fmt = function(kk){ var v = Number(x.toPrecision(kk)); return Math.abs(v) < 1 ? x.toPrecision(kk) : String(v); };
        var tr = Math.abs(x) < 1 ? null : String(Math.floor(x / Math.pow(10, Math.floor(Math.log10(x)) - k + 1)) * Math.pow(10, Math.floor(Math.log10(x)) - k + 1));
        return Q('Round ' + x + ' to ' + k + ' significant figures.', N('Answer', Number(x.toPrecision(k)), fmt(k)), '<p>Đếm từ chữ số khác 0 đầu tiên, giữ ' + k + ' chữ số và làm tròn: ' + fmt(k) + '.</p>', {wrongs:[fmt(k + 1), fmt(k - 1)].concat(tr ? [tr] : [])});
      }
      var y; do { y = r.i(1000, 99999) / 1000; } while (Math.round(y * 1000) % 10 === 5);
      return Q('Round ' + y + ' to 2 decimal places.', N('Answer', +y.toFixed(2), y.toFixed(2), {dp:2}), '<p>Xét chữ số thập phân thứ ba (' + (Math.round(y * 1000) % 10) + '): ' + y.toFixed(2) + '.</p>', {wrongs:[y.toFixed(1), (Math.floor(y * 100) / 100 === +y.toFixed(2) ? (+y.toFixed(2) + 0.01) : Math.floor(y * 100) / 100).toFixed(2), y.toFixed(3)]});
    },
    function modArith(r){
      var md = r.pick([5, 6, 7, 8, 9, 12]);
      if (r.f() < 0.5){
        var a = r.i(1, md + 6), b = r.i(1, md + 6), c = r.i(1, md + 6), s = a + b + c;
        return Q('Work out ' + a + ' + ' + b + ' + ' + c + ' in arithmetic modulo ' + md + '.', N('Answer', s % md), '<p>' + a + ' + ' + b + ' + ' + c + ' = ' + s + ' = ' + Math.floor(s / md) + '×' + md + ' + ' + (s % md) + ', nên kết quả là ' + (s % md) + '.</p>', {wrongs:[s, (s + 1) % md, (s + md - 1) % md, Math.floor(s / md)]});
      }
      var x = r.i(2, md + 5), y = r.i(2, md + 5);
      return Q('Work out ' + x + ' × ' + y + ' (mod ' + md + ').', N('Answer', (x * y) % md), '<p>' + x + ' × ' + y + ' = ' + (x * y) + ', chia ' + md + ' dư ' + ((x * y) % md) + '.</p>', {wrongs:[x * y, ((x % md) + (y % md)) % md, (x * y + 1) % md, Math.floor(x * y / md)]});
    },
    function hexAdd(r){
      var a = r.i(100, 900), b = r.i(20, 250), A = a.toString(16).toUpperCase(), Bh = b.toString(16).toUpperCase(), s = a + b;
      return Q('What is ' + A + ' + ' + Bh + ' if the numbers are in hexadecimal?', B('Answer', s, 16), '<p>' + A + '₁₆ = ' + a + ', ' + Bh + '₁₆ = ' + b + '. Tổng ' + s + ' = ' + s.toString(16).toUpperCase() + '₁₆. Cũng có thể cộng theo cột, nhớ 1 khi tổng một cột ≥ 16.</p>',
        {wrongs:[(s - 16).toString(16).toUpperCase(), (s + 1).toString(16).toUpperCase(), String(parseInt(A, 10) + parseInt(Bh, 10) || s + 256), (s + 16).toString(16).toUpperCase()]});
    }
  ];
  var M2 = {
    multi:function baseMulti(r){
      var v = r.i(20, 200);
      var pool = [[inB(v, 2), true], [inB(v, 8), true], [inB(v, 16), true], [inB(v + 1, 2), false], [inB(v - 1, 8), false], [inB(v + 16, 16), false], [inB(v + 2, 2), false]];
      return Q('Which of the following are equal to ' + v + ' (base 10)? Select all that apply.', multi(r, pool), '<p>' + v + ' = ' + inB(v, 2) + ' = ' + inB(v, 8) + ' = ' + inB(v, 16) + '. Các số còn lại lệch 1, 2 hoặc 16 đơn vị.</p>');
    },
    match:function binMatch(r){
      var a, b, c, d, x, y; do { a = r.i(30, 62); b = r.i(3, 20); c = r.i(20, 45); d = r.i(3, 15); x = a - b; y = c + d; } while (x === y || Math.abs(x - y) < 2);
      var extra = bin(r.pick([x + 2, y - 2, x ^ 4, y + 4].filter(function(v){ return v !== x && v !== y && v > 0; })));
      return Q('Find the correct answer for each binary calculation.', match(r, [[bin(a) + '₂ − ' + bin(b) + '₂', bin(x) + '₂'], [bin(c) + '₂ + ' + bin(d) + '₂', bin(y) + '₂']], [extra + '₂']),
        '<p>Đổi sang hệ 10 để kiểm tra: ' + a + ' − ' + b + ' = ' + x + ' = ' + bin(x) + '₂; ' + c + ' + ' + d + ' = ' + y + ' = ' + bin(y) + '₂.</p>');
    },
    match2:function convMatch(r){
      var vs; do { vs = [r.i(9, 63), r.i(20, 300), r.i(30, 999)]; } while (!distinct(vs));
      var bs = r.shuffle([2, 8, 16]), extra = String(vs[0] + r.pick([1, 2, -1]));
      return Q('Find the equivalent decimal values.', match(r, vs.map(function(v, i){ return [inB(v, bs[i]), String(v)]; }), [extra]), '<p>' + vs.map(function(v, i){ return inB(v, bs[i]) + ' = ' + v; }).join('; ') + '.</p>');
    }
  };

  /* ================= 3. Algebra ================= */
  var G3 = [
    function linear(r){
      var x = r.nz(-9, 9), a = r.i(2, 7), b = r.nz(-6, 6), c; do { c = r.i(1, 9); } while (c === a);
      var d = a * (x + b) - c * x, lhs = a + '(x ' + (b < 0 ? '− ' : '+ ') + Math.abs(b) + ')', rhs = poly([c, d]);
      return Q('Solve ' + lhs + ' = ' + rhs + '.', N('x =', x), '<p>' + poly([a, a * b]) + ' = ' + rhs + ' ⇒ ' + poly([a - c, 0]).replace(/ \+ 0$/, '') + ' = ' + m(d - a * b) + ' ⇒ x = ' + m(x) + '.</p>',
        {wrongs:[m(-x), frac(d + a * b, a - c), frac(d - b, a - c), frac(d - a * b, a + c)]});
    },
    function quad(r){
      var r1, r2, k = r.pick([1, 1, 1, 2]); do { r1 = r.nz(-7, 7); r2 = r.nz(-7, 7); } while (r1 === -r2);
      function fac(t){ return '(x ' + (t < 0 ? '+ ' : '− ') + Math.abs(t) + ')'; }
      function rs(a){ a = a.filter(function(v, i){ return a.indexOf(v) === i; }).sort(byNum); return a.map(m).join(', '); }
      var roots = r1 === r2 ? [r1] : [r1, r2];
      return Q('Solve ' + poly([k, -k * (r1 + r2), k * r1 * r2]) + ' = 0.', RT('x =', roots, rs(roots)), '<p>' + (k === 1 ? '' : k) + (r1 === r2 ? fac(r1) + '²' : fac(r1) + fac(r2)) + ' = 0 ⇒ x = ' + roots.map(m).join(' hoặc x = ') + (r1 === r2 ? ' (nghiệm kép)' : '') + '.</p>',
        {wrongs:[rs([-r1, -r2]), rs([r1, -r2]), rs([-r1, r2]), rs([r1 + r2, r1 * r2])]});
    },
    function tax(r){
      var A = r.pick([6000, 8000, 10000, 12500]), rate = r.pick([10, 20, 25, 40]), S = A + r.i(4, 40) * 1000, T = rate / 100 * (S - A);
      var intro = 'Everyone has a personal allowance of £' + A + ' and tax is charged at ' + rate + '% on income above it. ';
      if (r.f() < 0.5) return Q(intro + 'Find the tax paid on a salary of £' + S + '.', N('£', T), '<p>T = ' + (rate / 100) + '(S − ' + A + ') = ' + (rate / 100) + ' × ' + (S - A) + ' = ' + T + '.</p>', {wrongs:[rate / 100 * S, rate / 100 * (S + A), T + A]});
      return Q(intro + 'Someone pays £' + T + ' in tax. What is their salary?', N('£', S), '<p>' + T + ' = ' + (rate / 100) + '(S − ' + A + ') ⇒ S − ' + A + ' = ' + (S - A) + ' ⇒ S = ' + S + '.</p>', {wrongs:[S - A, T * 100 / rate - A, S + A]});
    },
    function interest(r){
      if (r.f() < 0.65){
        var P = r.pick([1000, 2000, 5000, 10000]), rate = r.i(2, 7), n = r.i(2, 10), amt = P * Math.pow(1 + rate / 100, n);
        return Q('£' + P + ' is invested for ' + n + ' years at ' + rate + '% compound interest. Using A(1 + r/100)ⁿ, find the final amount to the nearest penny.', N('£', +amt.toFixed(2), amt.toFixed(2), {tol:0.011}), '<p>' + P + ' × ' + (1 + rate / 100) + sup(n) + ' = ' + amt.toFixed(2) + '.</p>',
          {wrongs:[(P * (1 + rate * n / 100)).toFixed(2), (P * Math.pow(1 + rate / 100, n - 1)).toFixed(2), (P * Math.pow(1 + rate / 100, n + 1)).toFixed(2)]});
      }
      var yrs = r.i(3, 12), rr = 100 * (Math.pow(2, 1 / yrs) - 1);
      return Q('What annual interest rate r (in %) doubles an investment in exactly ' + yrs + ' years? Give r to 2 decimal places.', N('r =', +rr.toFixed(2), rr.toFixed(2), {tol:0.011}), '<p>(1 + r/100)' + sup(yrs) + ' = 2 ⇒ r = 100(2^(1/' + yrs + ') − 1) ≈ ' + rr.toFixed(2) + '%.</p>',
        {wrongs:[(100 / yrs).toFixed(2), (100 * (Math.pow(2, 1 / (yrs + 1)) - 1)).toFixed(2), (100 * (Math.pow(2, 1 / (yrs - 1)) - 1)).toFixed(2)]});
    },
    function rearr(r){
      var a = r.i(2, 7), b = r.nz(-9, 9), c; do { c = r.i(2, 5); } while (c === a);
      var sg = function(x){ return (x < 0 ? '+ ' : '− ') + Math.abs(x); }, sgn = function(x){ return (x < 0 ? '− ' : '+ ') + Math.abs(x); };
      var ans = 'x = (' + c + 'y ' + sg(b) + ')/' + a;
      return Q('Make x the subject of y = (' + poly([a, b]) + ')/' + c + '.', FM('x =', function(e){ return (c * e.y - b) / a; }, ['y'], ans, 'x = …'), '<p>Nhân hai vế với ' + c + ': ' + c + 'y = ' + poly([a, b]) + ' ⇒ ' + a + 'x = ' + c + 'y ' + sg(b) + ' ⇒ ' + ans + '.</p>',
        {wrongs:['x = (' + c + 'y ' + sgn(b) + ')/' + a, 'x = (y ' + sg(b) + ')/' + (a * c), 'x = (' + a + 'y ' + sg(b) + ')/' + c, 'x = ' + c + 'y/' + a + ' ' + sg(b)]});
    },
    function ineq(r){
      var per = r.i(4, 9), shared = r.i(10, 30), total = per * r.i(4, 12) + shared + r.i(1, per - 1), mx = Math.floor((total - shared) / per);
      return Q('A flat needs at least ' + per + ' m² per person plus ' + shared + ' m² of shared space. What is the maximum number of people allowed in a flat of ' + total + ' m²?', N('Answer', mx), '<p>' + per + 'n + ' + shared + ' ≤ ' + total + ' ⇒ n ≤ ' + (total - shared) + '/' + per + ' ≈ ' + ((total - shared) / per).toFixed(2) + '. Làm tròn xuống: ' + mx + ' người.</p>', {wrongs:[mx + 1, Math.floor(total / per), Math.floor((total + shared) / per)]});
    }
  ];
  var M3 = {
    multi:function rootsMulti(r){
      var r1, r2; do { r1 = r.nz(-7, 7); r2 = r.nz(-7, 7); } while (r1 === r2 || r1 === -r2);
      var f = function(x){ return (x - r1) * (x - r2); }, cand = [r1, r2, -r1, -r2, r1 + r2, r1 * r2].filter(function(v, i, a){ return a.indexOf(v) === i; });
      return Q('Which of these values are solutions of ' + poly([1, -(r1 + r2), r1 * r2]) + ' = 0? Select all that apply.', multi(r, cand.map(function(v){ return ['x = ' + m(v), f(v) === 0]; })), '<p>(x ' + (r1 < 0 ? '+ ' : '− ') + Math.abs(r1) + ')(x ' + (r2 < 0 ? '+ ' : '− ') + Math.abs(r2) + ') = 0 ⇒ x = ' + m(r1) + ' hoặc x = ' + m(r2) + '. Có thể kiểm tra bằng cách thay từng giá trị vào phương trình.</p>');
    },
    match:function linMatch(r){
      var xs; do { xs = [r.nz(-9, 9), r.nz(-9, 9), r.nz(-9, 9), r.nz(-9, 9)]; } while (!distinct(xs));
      var eqs = xs.slice(0, 3).map(function(x){ var a = r.i(2, 7), b = r.nz(-12, 12); return [poly([a, b]) + ' = ' + m(a * x + b), 'x = ' + m(x)]; });
      return Q('Match each equation with its solution.', match(r, eqs, ['x = ' + m(xs[3])]), '<p>' + eqs.map(function(e){ return e[0] + ' ⇒ ' + e[1]; }).join('; ') + '. Chuyển hằng số sang vế phải rồi chia cho hệ số của x.</p>');
    }
  };

  /* ================= 4. Logic ================= */
  var TFs = function(b){ return b ? 'T' : 'F'; };
  var EQ_GROUPS = [
    ['¬(p ∧ q)', '¬p ∨ ¬q', 'p → ¬q'], ['¬(p ∨ q)', '¬p ∧ ¬q'], ['p → q', '¬p ∨ q', '¬q → ¬p'], ['¬(p → q)', 'p ∧ ¬q'],
    ['p ↔ q', '(p → q) ∧ (q → p)', '(p ∧ q) ∨ (¬p ∧ ¬q)'], ['p ⊕ q', '(p ∨ q) ∧ ¬(p ∧ q)', '¬(p ↔ q)'], ['(p ∧ ¬q) ∨ q', 'p ∨ q'], ['p ∧ (p ∨ q)', 'p']
  ];
  var ARGS = [
    [['p → q', 'p'], 'q'], [['p → q', 'q'], 'p'], [['p → q', '¬q'], '¬p'], [['p → q', '¬p'], '¬q'], [['p ∨ q', '¬p'], 'q'], [['p ∨ q', 'p'], '¬q'],
    [['p → q', 'q → r'], 'p → r'], [['p → q', 'r → q'], 'p → r'], [['p ⊕ q', 'p'], '¬q'], [['p → q', 'p → r'], 'q ∨ r'], [['¬(p ∧ q)', 'p'], '¬q'], [['p → q', 'p ∨ r', '¬r'], 'q']
  ];
  function nonEquiv(target, n){ var pool = []; EQ_GROUPS.forEach(function(g){ g.forEach(function(f){ if (!boolEquiv(f, target, ['p', 'q'])) pool.push(f); }); }); return pool; }
  var G4 = [
    function evalT(r){
      var e = r.pick(['(p ∧ q) → r', '¬p ∨ (q ∧ r)', '(p → q) ∧ (q → r)', '(p ∨ q) ↔ ¬r', 'p ⊕ (q ∨ r)', '¬(p ∧ ¬q) ∨ r', '(p → ¬q) ∨ (r ∧ p)', '¬(p ↔ q) ∧ r']);
      var env = {p:r.f() < 0.5, q:r.f() < 0.5, r:r.f() < 0.5}, v = evalBool(e, env);
      return Q('If p is ' + TFs(env.p) + ', q is ' + TFs(env.q) + ' and r is ' + TFs(env.r) + ', what is the truth value of <b>' + e + '</b>?', TF('Answer', v), '<p>Thay giá trị: ' + e.replace(/[pqr]/g, function(c){ return TFs(env[c]); }) + ' = ' + TFs(v) + '. Nhớ: a → b chỉ sai khi a = T, b = F; a ↔ b đúng khi hai vế cùng giá trị; ⊕ đúng khi đúng một vế.</p>');
    },
    function equiv(r){
      var g = r.pick(EQ_GROUPS), pair = r.sample(g, 2), target = pair[0], correct = pair[1];
      return Q('Which formula is logically equivalent to <b>' + target + '</b>?', mc(r, correct, r.sample(nonEquiv(target), 3)), '<p>Lập bảng chân trị (hoặc dùng De Morgan, a → b ≡ ¬a ∨ b): ' + target + ' ≡ ' + correct + '. Các phương án còn lại khác ít nhất một dòng của bảng chân trị.</p>');
    },
    function valid(r){
      var A = r.pick(ARGS), vars = ['p', 'q', 'r'], ce = null;
      TFrows(vars).forEach(function(env){ if (!ce && A[0].every(function(pr){ return evalBool(pr, env); }) && !evalBool(A[1], env)) ce = env; });
      var used = vars.filter(function(v){ return (A[0].join(' ') + A[1]).indexOf(v) >= 0; });
      return Q('Is this argument valid? <b>' + A[0].join(', ') + ' ⊢ ' + A[1] + '</b>', CHO('Answer', ['Valid', 'Invalid'], ce ? 1 : 0),
        ce ? '<p>Không hợp lệ. Phản ví dụ: ' + used.map(function(v){ return v + ' = ' + TFs(ce[v]); }).join(', ') + ': mọi tiền đề đều đúng nhưng kết luận ' + A[1] + ' sai.</p>' : '<p>Hợp lệ: ở mọi dòng của bảng chân trị mà tất cả tiền đề đều đúng thì kết luận ' + A[1] + ' cũng đúng.</p>');
    },
    function translate(r){
      var ctx = r.pick([['it is raining', 'the match is cancelled'], ['Anna studies', 'Anna passes the exam'], ['the server is up', 'the website loads'], ['Tom is tall', 'Tom is dark haired'], ['the alarm rings', 'the office is empty']]);
      var P = ctx[0], Qs = ctx[1], cap = function(s){ return s.charAt(0).toUpperCase() + s.slice(1); };
      var T = [['If ' + P + ', then it is not the case that ' + Qs + '.', 'p → ¬q'], [cap(P) + ', but it is not the case that ' + Qs + '.', 'p ∧ ¬q'], ['It is neither true that ' + P + ' nor that ' + Qs + '.', '¬p ∧ ¬q'], [cap(P) + ' only if ' + Qs + '.', 'p → q'], [cap(P) + ' if and only if ' + Qs + '.', 'p ↔ q'], ['Either ' + P + ' or ' + Qs + ', but not both.', 'p ⊕ q'], ['It is not true that both ' + P + ' and ' + Qs + '.', '¬(p ∧ q)'], ['If it is not the case that ' + P + ', then ' + Qs + '.', '¬p → q']];
      var t = r.pick(T), wr = ['q → p', '¬p ∨ ¬q', 'p ∨ q', '¬(p ∨ q)', 'p ∧ q', 'p → q', 'p ∧ ¬q', '¬p → ¬q'].filter(function(f){ return !boolEquiv(f, t[1], ['p', 'q']); });
      return Q('Let p: "' + P + '" and q: "' + Qs + '". Which formula represents: <i>' + t[0] + '</i>', LG('Formula', t[1], ['p', 'q'], t[1]), '<p>' + t[1] + '. Lưu ý "p only if q" là p → q; "neither … nor" là ¬p ∧ ¬q; "but" là ∧.</p>', {wrongs:r.shuffle(wr)});
    },
    function rows(r){
      var e = r.pick(['p → (q ∨ r)', '(p ∧ q) ∨ r', '¬p ∧ (q → r)', '(p ⊕ q) ∧ r', '(p ↔ q) ∨ ¬r', 'p ∨ q', 'p → q', 'p ↔ ¬q', '¬(p ∨ q)']);
      var vars = e.indexOf('r') >= 0 ? ['p', 'q', 'r'] : ['p', 'q'], tr = TFrows(vars).filter(function(env){ return evalBool(e, env); }), n = 1 << vars.length;
      return Q('In the full truth table of <b>' + e + '</b> (variables ' + vars.join(', ') + '; ' + n + ' rows), how many rows give T?', N('Answer', tr.length), '<p>Các dòng cho T (' + vars.join(', ') + '): ' + tr.map(function(env){ return '(' + vars.map(function(v){ return TFs(env[v]); }).join(', ') + ')'; }).join(', ') + '. Có ' + tr.length + ' dòng.</p>', {wrongs:[n - tr.length, tr.length + 1, tr.length - 1]});
    },
    function pred(r){
      var n = r.i(4, 9), D = range(1, n), k = r.i(n - 2, n + 2), sq = r.f() < 0.5 ? Math.pow(r.i(1, n), 2) : r.i(2, n * n), ev = r.i(2, 2 * n + 3), kk = r.i(1, 5), mm = r.i(2, 9);
      var t = r.pick([['∀', '∀x (x &lt; ' + k + ')', function(x){ return x < k; }], ['∃', '∃x (x² = ' + sq + ')', function(x){ return x * x === sq; }], ['∃', '∃x (2x = ' + ev + ')', function(x){ return 2 * x === ev; }], ['∀', '∀x (x² ≥ x)', function(x){ return x * x >= x; }], ['∃', '∃x (x > ' + k + ')', function(x){ return x > k; }], ['∀', '∀x (x + ' + kk + ' > ' + mm + ')', function(x){ return x + kk > mm; }]]);
      var good = D.filter(t[2]), bad = D.filter(function(x){ return !t[2](x); }), v = t[0] === '∀' ? bad.length === 0 : good.length > 0;
      var sol = t[0] === '∀' ? (v ? 'Đúng với mọi x từ 1 đến ' + n + '.' : 'Sai, phản ví dụ x = ' + bad[0] + '.') : (v ? 'Đúng, ví dụ x = ' + good[0] + '.' : 'Sai, không có x nào trong {1, …, ' + n + '} thỏa mãn.');
      return Q('The universe of discourse is {1, 2, …, ' + n + '}. True or false: <b>' + t[1] + '</b>', TF('Answer', v), '<p>' + sol + '</p>');
    },
    function negate(r){
      var sp = r.pick([['birds', 'sing', 'do not sing'], ['students', 'own a laptop', 'do not own a laptop'], ['dogs', 'can swim', 'cannot swim'], ['programs', 'terminate', 'do not terminate']]);
      var S0 = sp[0], pos = sp[1], neg = sp[2], k = r.pick(['all', 'some', 'no']), stmt, correct, wrong, sym;
      if (k === 'all'){ stmt = 'All ' + S0 + ' ' + pos + '.'; correct = 'Some ' + S0 + ' ' + neg + '.'; wrong = ['All ' + S0 + ' ' + neg + '.', 'No ' + S0 + ' ' + pos + '.', 'Some ' + S0 + ' ' + pos + '.']; sym = '¬∀x (S(x) → P(x)) ≡ ∃x (S(x) ∧ ¬P(x))'; }
      else if (k === 'some'){ stmt = 'Some ' + S0 + ' ' + pos + '.'; correct = 'No ' + S0 + ' ' + pos + '.'; wrong = ['Some ' + S0 + ' ' + neg + '.', 'All ' + S0 + ' ' + pos + '.', 'Not all ' + S0 + ' ' + pos + '.']; sym = '¬∃x (S(x) ∧ P(x)) ≡ ∀x (S(x) → ¬P(x))'; }
      else { stmt = 'No ' + S0 + ' ' + pos + '.'; correct = 'Some ' + S0 + ' ' + pos + '.'; wrong = ['All ' + S0 + ' ' + pos + '.', 'Some ' + S0 + ' ' + neg + '.', 'No ' + S0 + ' ' + neg + '.']; sym = '¬∀x (S(x) → ¬P(x)) ≡ ∃x (S(x) ∧ P(x))'; }
      return Q('Which sentence is the negation of "<b>' + stmt + '</b>"?', mc(r, correct, wrong), '<p>' + sym + '. Phủ định: "' + correct + '"</p>');
    }
  ];
  var COLS = ['p ∧ q', 'p ∨ q', 'p → q', 'p ↔ q', 'p ⊕ q', '¬(p ∧ q)', 'q → p', '¬p ∧ q', '¬(p ∨ q)'];
  function col(f){ return TFrows(['p', 'q']).map(function(env){ return TFs(evalBool(f, env)); }).join(' '); }
  var M4 = {
    multi:function equivMulti(r){
      var g = r.pick(EQ_GROUPS.filter(function(x){ return x.length === 3; })), target = r.pick(g);
      var pool = g.filter(function(f){ return f !== target; }).map(function(f){ return [f, true]; }).concat(r.sample(nonEquiv(target), 3).map(function(f){ return [f, false]; }));
      return Q('Which of the following are logically equivalent to <b>' + target + '</b>? Select all that apply.', multi(r, pool), '<p>' + g.join(' ≡ ') + '. Các công thức còn lại cho bảng chân trị khác.</p>');
    },
    match:function tableMatch(r){
      var fs; do { fs = r.sample(COLS, 4); } while (!distinct(fs.map(col)));
      return Q('Match each formula with its truth-table column, listed for the rows (p, q) = (T, T), (T, F), (F, T), (F, F).', match(r, fs.slice(0, 3).map(function(f){ return [f, col(f)]; }), [col(fs[3])]),
        '<p>' + fs.slice(0, 3).map(function(f){ return f + ': ' + col(f); }).join('; ') + '.</p>');
    }
  };

  /* ================= 5. Functions ================= */
  function mapping(r){ var nA = r.i(3, 4), nB = r.i(3, 4), A = ['a', 'b', 'c', 'd'].slice(0, nA), Bs = range(1, nB), img = A.map(function(){ return r.i(1, nB); }), ds = img.filter(function(v, i){ return img.indexOf(v) === i; }).sort(byNum); return {A:A, B:Bs, img:img, range:ds, one:ds.length === nA, onto:ds.length === nB, text:'f: A → B with A = ' + setStr(A) + ', B = ' + setStr(Bs) + ' and ' + A.map(function(x, i){ return 'f(' + x + ') = ' + img[i]; }).join(', ')}; }
  var G5 = [
    function comp(r){
      var a = r.pick([2, 3, 4, 5, -2, -3]), b = r.nz(-6, 6), c = r.nz(-5, 5), k = r.nz(-4, 4), fog = r.f() < 0.5;
      var f = function(x){ return a * x + b; }, g = function(x){ return x * x + c; }, inner = fog ? g(k) : f(k), v = fog ? f(inner) : g(inner), other = fog ? g(f(k)) : f(g(k));
      return Q('f(x) = ' + poly([a, b]) + ' and g(x) = ' + poly([1, 0, c]) + '. Find (' + (fog ? 'f ∘ g' : 'g ∘ f') + ')(' + m(k) + ').', N('Answer', v),
        '<p>(' + (fog ? 'f ∘ g' : 'g ∘ f') + ')(' + m(k) + ') = ' + (fog ? 'f(g(' : 'g(f(') + m(k) + ')) = ' + (fog ? 'f(' : 'g(') + m(inner) + ') = ' + m(v) + '. Hàm viết bên phải được làm trước.</p>', {wrongs:[other, inner, f(k) * g(k)]});
    },
    function inv(r){
      var a = r.pick([2, 3, 4, 5, -2, -3]), b = r.nz(-9, 9), k = r.i(-10, 15);
      return Q('f(x) = ' + poly([a, b]) + '. Find f⁻¹(' + m(k) + ').', N('Answer', (k - b) / a, frac(k - b, a)), '<p>y = ' + poly([a, b]) + ' ⇒ x = (y ' + (b < 0 ? '+ ' : '− ') + Math.abs(b) + ')/' + m(a) + '. Thay y = ' + m(k) + ': f⁻¹(' + m(k) + ') = ' + frac(k - b, a) + '.</p>',
        {wrongs:[m(a * k + b), frac(k + b, a), frac(b - k, a), frac(1, a * k + b || 7)]});
    },
    function logq(r){
      if (r.f() < 0.3){
        var x; do { x = r.i(3, 30); } while ((x & (x - 1)) === 0);
        var l = Math.log2(x);
        return Q('Find log₂ ' + x + ' to 3 decimal places.', N('Answer', +l.toFixed(3), l.toFixed(3), {tol:0.0011}), '<p>log₂ ' + x + ' = ln ' + x + ' / ln 2 ≈ ' + l.toFixed(3) + '. Kiểm tra: 2' + sup(Math.floor(l)) + ' &lt; ' + x + ' &lt; 2' + sup(Math.ceil(l)) + '.</p>', {wrongs:[(Math.log10(x)).toFixed(3), (x / 2).toFixed(3), (Math.log(x)).toFixed(3)]});
      }
      var base = r.pick([2, 3, 5, 10]), rg = {2:[-4, 8], 3:[-3, 5], 5:[-2, 4], 10:[-3, 6]}[base], k = r.i(rg[0], rg[1]);
      var arg = k >= 0 ? String(Math.pow(base, k)) : (base === 10 ? Math.pow(10, k).toFixed(-k) : '1/' + Math.pow(base, -k));
      return Q('Evaluate log' + sub(base) + '(' + arg + ').', N('Answer', k), '<p>' + base + sup(k) + ' = ' + arg + ', nên log' + sub(base) + '(' + arg + ') = ' + m(k) + '.</p>', {wrongs:[-k || 1, k + 1, k - 1]});
    },
    function inj(r){
      var f = mapping(r), opts = ['One-one and onto', 'One-one but not onto', 'Onto but not one-one', 'Neither one-one nor onto'];
      var why = (f.one ? 'Các ảnh đều khác nhau nên f là one-one. ' : 'Có hai phần tử cùng ảnh nên f không one-one. ') + (f.onto ? 'Mọi phần tử của B đều là ảnh nên f là onto.' : 'Range = ' + setStr(f.range) + ' ≠ B nên f không onto.');
      return Q(f.text + '. Which describes f?', CHO('Answer', opts, f.one && f.onto ? 0 : f.one ? 1 : f.onto ? 2 : 3), '<p>' + why + '</p>');
    },
    function minq(r){
      var h = r.nz(-5, 5), k = r.i(-9, 9);
      return Q('f(x) = ' + poly([1, -2 * h, h * h + k]) + ' for x ∈ ℝ. The range of f is f(x) ≥ c. Find c.', N('c =', k), '<p>Hoàn thành bình phương: f(x) = (x ' + (h < 0 ? '+ ' : '− ') + Math.abs(h) + ')² ' + (k < 0 ? '− ' : '+ ') + Math.abs(k) + '. Giá trị nhỏ nhất ' + m(k) + ' đạt tại x = ' + m(h) + '.</p>', {wrongs:[h, h * h + k, -k || k + 2]});
    },
    function wave(r){
      var a = r.i(2, 9), b = r.pick([[1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [1, 3]]), per = frac(2 * b[1], b[0]), fr = frac(b[0], 2 * b[1]);
      var arg = b[1] === 1 ? (b[0] === 1 ? '' : b[0]) + 'πt' : 'πt/' + b[1], askP = r.f() < 0.5;
      return Q('For y = ' + a + ' sin(' + arg + '), find the ' + (askP ? 'period' : 'frequency') + '.', N('Answer', askP ? 2 * b[1] / b[0] : b[0] / (2 * b[1]), askP ? per : fr), '<p>ω = ' + (b[1] === 1 ? (b[0] === 1 ? '' : b[0]) + 'π' : 'π/' + b[1]) + '. Chu kỳ T = 2π/ω = ' + per + ', tần số f = 1/T = ' + fr + ', biên độ ' + a + '.</p>',
        {wrongs:[askP ? fr : per, String(a), frac(b[1], b[0]), frac(4 * b[1], b[0])]});
    }
  ];
  var M5 = {
    multi:function mapMulti(r){
      var f = mapping(r), x = r.pick(f.A), i = f.A.indexOf(x), wrongImg = (f.img[i] % f.B.length) + 1, fakeRange = f.range.length > 1 ? f.range.slice(1) : f.B;
      var pool = [['f is one-one', f.one], ['f is onto', f.onto], ['The range of f is ' + setStr(f.range), true], ['The range of f is ' + setStr(fakeRange), false], ['f(' + x + ') = ' + f.img[i], true], ['f(' + x + ') = ' + wrongImg, wrongImg === f.img[i]], ['f has an inverse', f.one && f.onto]];
      return Q(f.text + '. Which of the following statements are true? Select all that apply.', multi(r, pool), '<p>Range = ' + setStr(f.range) + '. ' + (f.one ? 'f là one-one' : 'f không one-one') + ', ' + (f.onto ? 'là onto' : 'không onto') + '; f có hàm ngược khi và chỉ khi f vừa one-one vừa onto.</p>');
    },
    match:function compMatch(r){
      var a, b, c, k, j, vals, f, g; do { a = r.pick([2, 3, 4, -2]); b = r.nz(-6, 6); c = r.nz(-5, 5); k = r.nz(-3, 3); j = r.nz(-4, 4); f = function(x){ return a * x + b; }; g = function(x){ return x * x + c; }; vals = [f(g(k)), g(f(k)), j, f(k)]; } while (!distinct(vals));
      return Q('f(x) = ' + poly([a, b]) + ' and g(x) = ' + poly([1, 0, c]) + '. Match each expression with its value.', match(r, [['(f ∘ g)(' + m(k) + ')', m(vals[0])], ['(g ∘ f)(' + m(k) + ')', m(vals[1])], ['f⁻¹(' + m(f(j)) + ')', m(j)]], [m(vals[3])]),
        '<p>(f ∘ g)(' + m(k) + ') = f(' + m(g(k)) + ') = ' + m(vals[0]) + '; (g ∘ f)(' + m(k) + ') = g(' + m(f(k)) + ') = ' + m(vals[1]) + '; f⁻¹(' + m(f(j)) + ') = ' + m(j) + ' vì f(' + m(j) + ') = ' + m(f(j)) + '.</p>');
    }
  };

  /* ================= 6. Trigonometry ================= */
  var EXACT = {sin:[['1/2', .5], ['−1/2', -.5], ['√3/2', Math.sqrt(3) / 2], ['−√3/2', -Math.sqrt(3) / 2], ['1/√2', Math.SQRT1_2], ['−1/√2', -Math.SQRT1_2]], tan:[['1', 1], ['−1', -1], ['√3', Math.sqrt(3)], ['−√3', -Math.sqrt(3)], ['1/√3', 1 / Math.sqrt(3)], ['−1/√3', -1 / Math.sqrt(3)]]};
  EXACT.cos = EXACT.sin;
  var DEG = Math.PI / 180;
  function norm360(x){ x = ((x % 360) + 360) % 360; return +x.toFixed(6); }
  function solveTrig(fn, v){ var a, s; if (fn === 'sin'){ a = Math.asin(v) / DEG; s = [a, 180 - a]; } else if (fn === 'cos'){ a = Math.acos(v) / DEG; s = [a, 360 - a]; } else { a = Math.atan(v) / DEG; s = [a, a + 180]; } s = s.map(norm360); return s.filter(function(x, i){ return s.indexOf(x) === i; }).sort(byNum); }
  function angList(a){ a = a.map(norm360).map(function(x){ return +x.toFixed(1); }); a = a.filter(function(x, i){ return a.indexOf(x) === i; }).sort(byNum); return a.map(String).join(', '); }
  var G6 = [
    function d2r(r){ var deg = 15 * r.i(1, 48); return Q('Convert ' + deg + '° to radians.', N('Answer', deg * DEG, piStr(deg, 180), {tol:0.002}), '<p>' + deg + ' × π/180 = ' + piStr(deg, 180) + ' ≈ ' + (deg * DEG).toFixed(3) + '.</p>', {wrongs:[piStr(deg, 90), piStr(deg, 360), piStr(deg + 30, 180)]}); },
    function r2d(r){ var deg = 15 * r.i(1, 48), s = piStr(deg, 180); return Q('Convert ' + s + ' radians to degrees.', N('Answer', deg, deg + '°'), '<p>Thay π bằng 180°: ' + s + ' = ' + deg + '°.</p>', {wrongs:[(deg * 2) + '°', (deg / 2) + '°', (deg + 30) + '°']}); },
    function sector(r){
      var rad = r.i(2, 15), th = r.i(5, 30) / 10, v = r.i(0, 2), area = 0.5 * rad * rad * th;
      if (v === 0) return Q('A sector has radius ' + rad + ' cm and angle ' + th + ' radians. Find the arc length.', N('cm', +(rad * th).toFixed(4), trim(rad * th, 2), {tol:0.011}), '<p>Cung = rθ = ' + rad + ' × ' + th + ' = ' + trim(rad * th, 2) + ' cm.</p>', {wrongs:[trim(rad * th / 2, 2), trim(rad * rad * th, 2), trim(area, 2)]});
      if (v === 1) return Q('A sector has radius ' + rad + ' cm and angle ' + th + ' radians. Find its area.', N('cm²', +area.toFixed(4), trim(area, 2), {tol:0.011}), '<p>Diện tích = ½r²θ = ½ × ' + (rad * rad) + ' × ' + th + ' = ' + trim(area, 2) + ' cm².</p>', {wrongs:[trim(rad * rad * th, 2), trim(rad * th, 2), trim(0.5 * rad * th, 2)]});
      return Q('A sector of radius ' + rad + ' cm has area ' + trim(area, 3) + ' cm². Find the angle θ in radians.', N('θ =', th, String(th), {tol:0.011}), '<p>½ × ' + (rad * rad) + ' × θ = ' + trim(area, 3) + ' ⇒ θ = ' + th + ' rad.</p>', {wrongs:[trim(area / (rad * rad), 3), trim(2 * area / rad, 3), trim(area / rad, 3)]});
    },
    function trigSolve(r){
      var fn, sols, p, a1;
      if (r.f() < 0.5){ fn = r.pick(['sin', 'cos', 'tan']); var e = r.pick(EXACT[fn]); sols = solveTrig(fn, e[1]); p = 'Solve ' + fn + ' x = ' + e[0] + ' for 0° ≤ x &lt; 360°.'; }
      else { fn = r.pick(['sin', 'cos']); var k = r.i(2, 5), mm = r.nz(-k + 1, k - 1); sols = solveTrig(fn, mm / k).map(function(x){ return +x.toFixed(1); }); p = 'Solve ' + k + ' ' + fn + ' x = ' + m(mm) + ' for 0° ≤ x &lt; 360°, giving answers to 1 decimal place.'; }
      a1 = fn === 'sin' ? Math.asin(Math.sin(sols[0] * DEG)) / DEG : fn === 'cos' ? sols[0] : Math.atan(Math.tan(sols[0] * DEG)) / DEG;
      var s = angList(sols);
      return Q(p, RT('x (degrees)', sols, s, 0.06, 'VD: 30, 150'), '<p>' + (fn === 'sin' ? 'Nghiệm thứ hai là 180° − x₁.' : fn === 'cos' ? 'Nghiệm thứ hai là 360° − x₁.' : 'tan có chu kỳ 180°: nghiệm thứ hai là x₁ + 180°.') + ' Đáp án: ' + s + '.</p>',
        {wrongs:[angList([a1, 360 - a1]), angList([a1, 180 - a1]), angList([a1, 180 + a1]), angList([a1])].filter(function(w){ return w !== s; })});
    },
    function exactVal(r){
      var th = r.pick([120, 135, 150, 210, 225, 240, 300, 315, 330]), fn = r.pick(['sin', 'cos', 'tan']), q = th < 180 ? 2 : th < 270 ? 3 : 4, ref = q === 2 ? 180 - th : q === 3 ? th - 180 : 360 - th;
      var tab = {sin:{30:'1/2', 45:'1/√2', 60:'√3/2'}, cos:{30:'√3/2', 45:'1/√2', 60:'1/2'}, tan:{30:'1/√3', 45:'1', 60:'√3'}}[fn], v = Math[fn](th * DEG), sg = v < 0 ? '−' : '', s = sg + tab[ref];
      var others = [30, 45, 60].filter(function(x){ return x !== ref; }).map(function(x){ return sg + tab[x]; });
      return Q('Without a calculator, find the exact value of ' + fn + ' ' + th + '°.', N('Answer', v, s, {tol:0.002}), '<p>' + th + '° ở góc phần tư ' + ['', '', 'II', 'III', 'IV'][q] + ', góc tham chiếu ' + ref + '°. Theo CAST, ' + fn + (v < 0 ? ' âm' : ' dương') + ' ở góc phần tư này: ' + fn + ' ' + th + '° = ' + s + '.</p>', {wrongs:[(v < 0 ? '' : '−') + tab[ref]].concat(others)});
    },
    function segment(r){
      var rad = r.i(3, 20), th = r.i(8, 30) / 10;
      if (r.f() < 0.6){ var A = 0.5 * rad * rad * (th - Math.sin(th));
        return Q('A circle has radius ' + rad + ' cm. A chord cuts off a minor segment with angle ' + th + ' radians at the centre. Find the area of the segment to 2 decimal places.', N('cm²', +A.toFixed(2), A.toFixed(2), {tol:Math.max(0.02, A * 0.002)}), '<p>Diện tích viên phân = ½r²(θ − sin θ) = ½ × ' + (rad * rad) + ' × (' + th + ' − ' + Math.sin(th).toFixed(4) + ') ≈ ' + A.toFixed(2) + ' cm² (máy tính đặt chế độ radian).</p>',
          {wrongs:[(0.5 * rad * rad * th).toFixed(2), (0.5 * rad * rad * (th - Math.sin(th * DEG))).toFixed(2), (rad * rad * (th - Math.sin(th))).toFixed(2)]}); }
      var c = 2 * rad * Math.sin(th / 2);
      return Q('Find the length of the chord that subtends ' + th + ' radians at the centre of a circle of radius ' + rad + ' cm (2 decimal places).', N('cm', +c.toFixed(2), c.toFixed(2), {tol:0.011}), '<p>Dây cung = 2r sin(θ/2) = 2 × ' + rad + ' × sin(' + (th / 2) + ') ≈ ' + c.toFixed(2) + ' cm.</p>', {wrongs:[(rad * th).toFixed(2), (2 * rad * Math.sin(th)).toFixed(2), (rad * Math.sin(th / 2)).toFixed(2)]});
    }
  ];
  var M6 = {
    match:function radMatch(r){
      var ds = r.sample([30, 45, 60, 90, 120, 135, 150, 180, 210, 240, 270, 300, 315, 330, 360], 4);
      return Q('Match each angle in degrees with the same angle in radians.', match(r, ds.slice(0, 3).map(function(d){ return [d + '°', piStr(d, 180)]; }), [piStr(ds[3], 180)]), '<p>Nhân với π/180: ' + ds.slice(0, 3).map(function(d){ return d + '° = ' + piStr(d, 180); }).join('; ') + '.</p>');
    }
  };

  /* ================= 7. Pattern matching and unification ================= */
  var G7 = [
    function unify(r){
      var c = r.sample(['a', 'b', 'c', 'tom', 'fred', 'pizza', '5', '7'], 3), c1 = c[0], c2 = c[1], c3 = c[2], F = 'fail (no unifier)';
      var t = r.pick([
        ['likes(X, ' + c1 + ')', 'likes(' + c2 + ', Y)', 'X = ' + c2 + ', Y = ' + c1, ['X = ' + c1 + ', Y = ' + c2, F, 'X = Y'], 'Ghép từng tham số: X với ' + c2 + ', ' + c1 + ' với Y.'],
        ['X + ' + c1, c2 + ' + Y', 'X = ' + c2 + ', Y = ' + c1, ['X = ' + c1 + ', Y = ' + c2, F, 'X = ' + c2 + ' only'], 'Hai vế cùng dạng ? + ?, ghép từng vị trí.'],
        ['X + X', c1 + ' + ' + c2, F, ['X = ' + c1, 'X = ' + c2, 'X = ' + c1 + ' + ' + c2], 'X phải vừa bằng ' + c1 + ' vừa bằng ' + c2 + ', mâu thuẫn.'],
        ['X + X', c1 + ' + ' + c1, 'X = ' + c1, [F, 'X = ' + c1 + ' + ' + c1, 'X = Y'], 'Cả hai vị trí đều cho X = ' + c1 + ', không mâu thuẫn.'],
        ['f(X, ' + c1 + ')', 'f(' + c2 + ', ' + c3 + ')', F, ['X = ' + c2, 'X = ' + c3, 'X = ' + c2 + ', ' + c1 + ' = ' + c3], 'Hai hằng ' + c1 + ' và ' + c3 + ' khác nhau nên không khớp được.'],
        ['X + ' + c1, 'Y + ' + c1, 'X = Y', [F, 'X = ' + c1 + ', Y = ' + c1, 'X = ' + c1], 'Vị trí thứ hai đã giống nhau; chỉ cần X = Y.'],
        ['g(X, Y)', 'g(' + c1 + ', X)', 'X = ' + c1 + ', Y = ' + c1, ['X = ' + c1 + ' only', F, 'X = Y'], 'X = ' + c1 + ', rồi Y = X = ' + c1 + '.'],
        ['h(X, k(Y))', 'h(' + c1 + ', k(' + c2 + '))', 'X = ' + c1 + ', Y = ' + c2, ['X = ' + c1 + ', Y = k(' + c2 + ')', F, 'X = k(' + c1 + '), Y = ' + c2], 'Ghép từng tham số, rồi ghép k(Y) với k(' + c2 + ').']
      ]);
      return Q('Unify <code>' + t[0] + '</code> with <code>' + t[1] + '</code>. Upper-case letters are variables. What is the result?', mc(r, t[2], t[3]), '<p>' + t[4] + ' Kết quả: ' + t[2] + '.</p>');
    }
  ];

  /* ================= 8. Vectors and matrices ================= */
  function matMul(A, Bm){ return A.map(function(row){ return Bm[0].map(function(_, j){ return row.reduce(function(s, v, k){ return s + v * Bm[k][j]; }, 0); }); }); }
  function rmat(r, rows, cols){ var M = []; for (var i = 0; i < rows; i++){ M.push([]); for (var j = 0; j < cols; j++) M[i].push(r.i(-3, 5)); } return M; }
  function mapM(M, f){ return M.map(function(row, i){ return row.map(function(v, j){ return f(v, i, j); }); }); }
  var G8 = [
    function mul(r){
      var A = rmat(r, 2, 2), Bm = rmat(r, 2, r.f() < 0.6 ? 2 : 1), P = matMul(A, Bm), sq = Bm[0].length === 2;
      var terms = P.map(function(row, i){ return row.map(function(v, j){ return '(AB)' + sub(i + 1) + sub(j + 1) + ' = ' + A[i].map(function(a, k){ return m(a) + '×' + m(Bm[k][j]); }).join(' + ') + ' = ' + m(v); }).join('; '); }).join('; ');
      var wr = [mapM(P, function(v, i, j){ return sq ? matMul(Bm, A)[i][j] : v + 1; }), mapM(Bm, function(v, i, j){ return A[i][j] * v; }), mapM(P, function(v, i, j){ return i === 0 && j === 0 ? -v || 1 : v; }), mapM(P, function(v, i, j){ return v + (i === j ? 2 : 0); })];
      return Q('A = ' + matHTML(A) + ', B = ' + matHTML(Bm) + '. Find AB.', MX('AB =', P, matStr(P)), '<p>' + terms + '.</p>', {mc:matHTML(P), wrongs:wr.map(matHTML).filter(function(h){ return h !== matHTML(P); }), html:true});
    },
    function detInv(r){
      var A, det; do { A = rmat(r, 2, 2); det = A[0][0] * A[1][1] - A[0][1] * A[1][0]; } while (det === 0);
      var dstr = m(A[0][0]) + '×' + m(A[1][1]) + ' − ' + m(A[0][1]) + '×' + m(A[1][0]) + ' = ' + m(det);
      if (r.f() < 0.45) return Q('A = ' + matHTML(A) + '. Find det A.', N('det A =', det), '<p>det A = ad − bc = ' + dstr + '.</p>', {wrongs:[A[0][0] * A[1][1] + A[0][1] * A[1][0], -det, A[0][0] * A[1][1]]});
      var adj = [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]], inv = mapM(adj, function(v){ return v / det; }), fr = function(M, d){ return mapM(M, function(v){ return frac(v, d); }); };
      var cands = [fr([[A[1][1], A[0][1]], [A[1][0], A[0][0]]], det), fr(adj, -det), fr([[A[0][0], -A[0][1]], [-A[1][0], A[1][1]]], det), fr([[A[1][1], -A[1][0]], [-A[0][1], A[0][0]]], det)].map(matHTML);
      return Q('A = ' + matHTML(A) + '. Find A⁻¹.', MX('A⁻¹ =', inv, adj.map(function(row){ return row.map(function(v){ return frac(v, det); }).join(' '); }).join('; ')),
        '<p>det A = ' + dstr + '. A⁻¹ = (1/' + m(det) + ') ' + matHTML(adj) + ' = ' + matHTML(fr(adj, det)) + ': đổi chỗ hai phần tử đường chéo chính, đổi dấu hai phần tử còn lại, rồi chia cho det.</p>', {mc:matHTML(fr(adj, det)), wrongs:cands.filter(function(h){ return h !== matHTML(fr(adj, det)); }), html:true});
    },
    function dims(r){
      var a = r.i(1, 4), b = r.i(1, 4), c = r.f() < 0.5 ? b : r.i(1, 4), d = r.i(1, 4), ok = b === c, D = 'AB is defined and is ', U = 'AB is not defined';
      return Q('A is a ' + a + ' × ' + b + ' matrix and B is a ' + c + ' × ' + d + ' matrix. Which statement is correct?', mc(r, ok ? D + a + ' × ' + d : U, [ok ? U : D + a + ' × ' + d, D + b + ' × ' + c, D + d + ' × ' + a, D + c + ' × ' + b, D + a + ' × ' + b]), '<p>AB xác định khi số cột của A bằng số hàng của B (' + b + (ok ? ' = ' : ' ≠ ') + c + ').' + (ok ? ' Kết quả có cỡ ' + a + ' × ' + d + '.' : '') + '</p>');
    },
    function sys(r){
      var x = r.nz(-6, 6), y, a, b, c, d, det; do { y = r.nz(-6, 6); } while (y === x || y === -x);
      do { a = r.nz(-5, 6); b = r.nz(-5, 6); c = r.nz(-5, 6); d = r.nz(-5, 6); det = a * d - b * c; } while (det === 0);
      var e = a * x + b * y, f = c * x + d * y, pt = function(u, v){ return '(' + m(u) + ', ' + m(v) + ')'; };
      return Q('Use matrices to solve the simultaneous equations ' + lin2(a, b) + ' = ' + m(e) + ' and ' + lin2(c, d) + ' = ' + m(f) + '.', {t:'vec', l:'(x, y) =', a:[x, y], s:'x = ' + m(x) + ', y = ' + m(y), ph:'(x, y)'},
        '<p>' + matHTML([[a, b], [c, d]]) + matHTML([['x'], ['y']]) + ' = ' + matHTML([[e], [f]]) + '. det = ' + m(det) + ', nghịch đảo = (1/' + m(det) + ')' + matHTML([[d, -b], [-c, a]]) + '. Nhân ra: x = ' + m(x) + ', y = ' + m(y) + '.</p>',
        {mc:'x = ' + m(x) + ', y = ' + m(y), wrongs:['x = ' + m(y) + ', y = ' + m(x), 'x = ' + m(-x) + ', y = ' + m(y), 'x = ' + m(x) + ', y = ' + m(-y), 'x = ' + m(-x) + ', y = ' + m(-y)]});
    },
    function transform(r){
      var k = r.pick([2, 3, -2]), T = [[[[0, 1], [1, 0]], 'phản xạ qua đường y = x'], [[[0, -1], [1, 0]], 'quay 90° ngược chiều kim đồng hồ quanh O'], [[[1, 0], [0, -1]], 'phản xạ qua trục x'], [[[-1, 0], [0, 1]], 'phản xạ qua trục y'], [[[-1, 0], [0, -1]], 'quay 180° quanh O'], [[[k, 0], [0, k]], 'phóng to với hệ số ' + m(k) + ' tâm O']];
      var t = r.pick(T), x, y; do { x = r.nz(-6, 6); y = r.nz(-6, 6); } while (Math.abs(x) === Math.abs(y));
      var img = function(M){ return '(' + m(M[0][0] * x + M[0][1] * y) + ', ' + m(M[1][0] * x + M[1][1] * y) + ')'; }, M = t[0];
      return Q('The transformation matrix ' + matHTML(M) + ' is applied to the point (' + m(x) + ', ' + m(y) + '). Find the image.', {t:'vec', l:'Image', a:[M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y], s:img(M), ph:'(x, y)'},
        '<p>' + matHTML(M) + matHTML([[x], [y]]) + ' = ' + matHTML([[M[0][0] * x + M[0][1] * y], [M[1][0] * x + M[1][1] * y]]) + '. Đây là phép ' + t[1] + '.</p>', {wrongs:r.shuffle(T.filter(function(o){ return o !== t; }).map(function(o){ return img(o[0]); }))});
    }
  ];
  var M8 = {
    multi:function prodMulti(r){
      var dims, pool; do { dims = {A:[r.i(1, 4), r.i(1, 4)], B:[r.i(1, 4), r.i(1, 4)], C:[r.i(1, 4), r.i(1, 4)]}; pool = [['AB', 'A', 'B'], ['BA', 'B', 'A'], ['AC', 'A', 'C'], ['CA', 'C', 'A'], ['BC', 'B', 'C'], ['CB', 'C', 'B']].map(function(p){ return [p[0] + ' is defined', dims[p[1]][1] === dims[p[2]][0]]; }); } while (pool.filter(function(p){ return p[1]; }).length < 1 || pool.filter(function(p){ return !p[1]; }).length < 2);
      return Q('A is ' + dims.A.join(' × ') + ', B is ' + dims.B.join(' × ') + ' and C is ' + dims.C.join(' × ') + '. Which of the following products are defined? Select all that apply.', multi(r, pool), '<p>XY xác định khi số cột của X bằng số hàng của Y. ' + pool.map(function(p){ return p[0].slice(0, 2) + (p[1] ? ' được' : ' không'); }).join(', ') + '.</p>');
    }
  };

  /* ================= 9. Graph theory ================= */
  function circle(Vs, w, h){ var pos = {}, n = Vs.length; Vs.forEach(function(v, i){ var a = -Math.PI / 2 + 2 * Math.PI * i / n; pos[v] = [Math.round(w / 2 + (w / 2 - 30) * Math.cos(a)), Math.round(h / 2 + (h / 2 - 22) * Math.sin(a))]; }); return pos; }
  function uf(Vs, E){ var p = {}; Vs.forEach(function(v){ p[v] = v; }); function f(x){ while (p[x] !== x) x = p[x]; return x; } var cyc = false; E.forEach(function(e){ var a = f(e[0]), b = f(e[1]); if (a === b) cyc = true; else p[a] = b; }); var roots = {}; Vs.forEach(function(v){ roots[f(v)] = 1; }); return {parts:Object.keys(roots).length, cycle:cyc}; }
  var G9 = [
    function handshake(r){
      var n = r.i(5, 8), deg = range(1, n).map(function(){ return 0; }), E = 0;
      for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (r.f() < 0.45){ deg[i]++; deg[j]++; E++; }
      if (!E){ deg[0]++; deg[1]++; E = 1; }
      return Q('A simple graph has ' + n + ' vertices with degrees ' + deg.join(', ') + '. How many edges does it have?', N('Answer', E), '<p>Bổ đề bắt tay: tổng bậc = 2 × số cạnh. ' + deg.join(' + ') + ' = ' + (2 * E) + ', nên có ' + E + ' cạnh.</p>', {wrongs:[2 * E, E + n, n - 1 === E ? E + 2 : n - 1]});
    },
    function mst(r){
      var Vs = 'ABCDEF'.slice(0, r.i(5, 6)).split(''), keys = {}, edges = [], ws = r.sample(range(1, 20), 12), wi = 0;
      function add(a, b){ var k = a < b ? a + b : b + a; if (keys[k] || a === b) return; keys[k] = 1; edges.push([k[0], k[1], ws[wi++]]); }
      for (var i = 1; i < Vs.length; i++) add(Vs[i], Vs[r.i(0, i - 1)]);
      var extra = r.i(2, 4), guard = 0; while (extra > 0 && guard++ < 50){ var e = r.sample(Vs, 2), before = edges.length; add(e[0], e[1]); if (edges.length > before) extra--; }
      var sorted = edges.slice().sort(function(a, b){ return a[2] - b[2]; }), parent = {}, chosen = [], total = 0, steps = [];
      Vs.forEach(function(v){ parent[v] = v; }); function find(x){ while (parent[x] !== x) x = parent[x]; return x; }
      sorted.forEach(function(e){ var a = find(e[0]), b = find(e[1]); if (a !== b){ parent[a] = b; chosen.push(e[0] + e[1]); total += e[2]; steps.push(e[0] + e[1] + ' ' + e[2] + ' (chọn)'); } else if (chosen.length < Vs.length - 1) steps.push(e[0] + e[1] + ' ' + e[2] + ' (bỏ, tạo chu trình)'); });
      var naive = sorted.slice(0, Vs.length - 1).reduce(function(s, e){ return s + e[2]; }, 0), pos = circle(Vs, 300, 210);
      return Q('Find the total weight of a minimum spanning tree for the weighted graph shown (edges: ' + edges.map(function(e){ return e[0] + e[1] + ' = ' + e[2]; }).join(', ') + ').', N('Answer', total), '<p>Kruskal, xét cạnh theo trọng số tăng dần: ' + steps.join(', ') + '. Tổng = ' + total + '.</p><div class="figs"><figure>' + G.graph(pos, edges, {hl:chosen, w:300, h:210}) + '</figure></div>',
        {fig:'<div class="figs">' + G.graph(pos, edges, {w:300, h:210}) + '</div>', wrongs:[naive, total + sorted[Vs.length - 1][2] - sorted[0][2], edges.reduce(function(s, e){ return s + e[2]; }, 0)]});
    },
    function walks(r){
      var A, deg; do { A = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) if (r.f() < 0.55) A[i][j] = A[j][i] = 1; deg = A.map(function(row){ return row.reduce(function(s, v){ return s + v; }, 0); }); } while (deg.some(function(d){ return d === 0; }));
      var k = r.pick([2, 3]), a = r.i(0, 3), b = r.i(0, 3), A2 = matMul(A, A), A3 = matMul(A2, A), Ak = k === 2 ? A2 : A3;
      return Q('A graph with vertices v₁, v₂, v₃, v₄ has adjacency matrix ' + matHTML(A) + '. How many walks of length ' + k + ' are there from v' + sub(a + 1) + ' to v' + sub(b + 1) + '?', N('Answer', Ak[a][b]), '<p>Số walk độ dài k là phần tử (i, j) của Aᵏ. A' + sup(k) + ' = ' + matHTML(Ak) + ', phần tử (' + (a + 1) + ', ' + (b + 1) + ') = ' + Ak[a][b] + '.</p>', {wrongs:[(k === 2 ? A3 : A2)[a][b], A[a][b], Ak[a][b] + 1, deg[a]]});
    },
    function bst(r){
      var vals = r.sample(range(10, 99), r.i(7, 9)), t = {}, root = vals[0], depth = {}; t[root] = [null, null]; depth[root] = 0;
      vals.slice(1).forEach(function(v){ var n = root; for (;;){ var i = v < n ? 0 : 1; if (t[n][i] == null){ t[n][i] = v; t[v] = [null, null]; depth[v] = depth[n] + 1; break; } n = t[n][i]; } });
      var h = Math.max.apply(null, vals.map(function(v){ return depth[v]; })), leaves = vals.filter(function(v){ return t[v][0] == null && t[v][1] == null; }).length, askH = r.f() < 0.5;
      return Q('Insert ' + vals.join(', ') + ' (in this order) into a binary search tree. ' + (askH ? 'What is the height of the tree (number of edges on the longest path from the root to a leaf)?' : 'How many leaves does the tree have?'), N('Answer', askH ? h : leaves), '<p>' + (askH ? 'Chiều cao = ' + h + '.' : 'Số lá = ' + leaves + '.') + '</p>' + G.tree(t, root), {wrongs:askH ? [h + 1, h - 1, vals.length - 1] : [leaves + 1, leaves - 1, vals.length - leaves]});
    },
    function counts(r){
      var n = r.i(5, 12), v = r.i(0, 3);
      if (v === 0) return Q('How many edges does the complete graph K' + sub(n) + ' have?', N('Answer', n * (n - 1) / 2), '<p>Mỗi cặp đỉnh có một cạnh: n(n − 1)/2 = ' + n + '×' + (n - 1) + '/2 = ' + (n * (n - 1) / 2) + '.</p>', {wrongs:[n * (n - 1), n - 1, n * n]});
      if (v === 1) return Q('A tree has ' + n + ' vertices. How many edges does it have?', N('Answer', n - 1), '<p>Cây n đỉnh luôn có n − 1 = ' + (n - 1) + ' cạnh.</p>', {wrongs:[n, n + 1, n * (n - 1) / 2]});
      if (v === 2){ var e = r.i(6, 20); return Q('A graph has ' + e + ' edges. What is the sum of the degrees of its vertices?', N('Answer', 2 * e), '<p>Mỗi cạnh góp 2 vào tổng bậc: 2 × ' + e + ' = ' + (2 * e) + '.</p>', {wrongs:[e, e / 2 | 0 || e + 1, 2 * e + 2]}); }
      return Q('How many edges does a spanning tree of the complete graph K' + sub(n) + ' have?', N('Answer', n - 1), '<p>Cây khung giữ đủ ' + n + ' đỉnh nên có ' + (n - 1) + ' cạnh.</p>', {wrongs:[n, n * (n - 1) / 2, n - 2]});
    }
  ];
  var M9 = {
    multi:function graphMulti(r){
      var Vs = ['A', 'B', 'C', 'D', 'E'], E = [], keys = {};
      for (var i = 0; i < 5; i++) for (var j = i + 1; j < 5; j++) if (r.f() < 0.4){ E.push([Vs[i], Vs[j]]); keys[Vs[i] + Vs[j]] = 1; }
      if (E.length < 3){ E.push(['A', 'B'], ['B', 'C'], ['C', 'D']); }
      var u = uf(Vs, E), conn = u.parts === 1, tree = conn && !u.cycle, dA = E.filter(function(e){ return e[0] === 'A' || e[1] === 'A'; }).length, k = dA + r.pick([0, 1]);
      var pool = [['G is connected', conn], ['G contains a cycle', u.cycle], ['G is a tree', tree], ['deg(A) = ' + k, k === dA], ['G has ' + E.length + ' edges', true], ['G has ' + (E.length + 1) + ' edges', false]];
      return Q('A graph G has vertices A, B, C, D, E and edges ' + E.map(function(e){ return e[0] + e[1]; }).join(', ') + '. Which of the following statements are true? Select all that apply.', multi(r, pool),
        '<p>G có ' + E.length + ' cạnh, ' + u.parts + ' thành phần liên thông' + (u.cycle ? ', có chu trình' : ', không có chu trình') + '; deg(A) = ' + dA + '. Cây là đồ thị liên thông, không có chu trình.</p>', {fig:'<div class="figs">' + G.graph(circle(Vs, 260, 190), E, {w:260, h:190}) + '</div>'});
    },
    match:function edgeMatch(r){
      var a, b, c, d, items; do { a = r.i(4, 7); b = r.i(5, 9); c = r.i(4, 8); d = r.i(3, 6); items = [['the complete graph K' + sub(a), a * (a - 1) / 2], ['a tree with ' + b + ' vertices', b - 1], ['the cycle C' + sub(c), c], ['K' + sub(d), d * (d - 1) / 2]]; } while (!distinct(items.map(function(x){ return x[1]; })));
      return Q('Match each graph with its number of edges.', match(r, items.slice(0, 3).map(function(x){ return [x[0], String(x[1])]; }), [String(items[3][1])]), '<p>Kₙ có n(n − 1)/2 cạnh, cây n đỉnh có n − 1 cạnh, chu trình Cₙ có n cạnh: ' + items.slice(0, 3).map(function(x){ return x[0] + ' → ' + x[1]; }).join('; ') + '.</p>');
    }
  };

  /* ================= 10. Algorithms ================= */
  var TM = {'s0,0':['s1', '1', 1], 's0,1':['s1', '0', 1], 's0,B':['s1', '0', 1], 's1,0':['s2', '1', -1], 's1,1':['s1', '0', 1], 's1,B':['s2', '0', -1]};
  function spaced(s){ return s.split('').join(' '); }
  var G10 = [
    function search(r){
      var n = r.i(10, 2000);
      if (r.f() < 0.25) return Q('Linear search is used on an ordered list of ' + n + ' items. How many comparisons are needed in the worst case?', N('Answer', n), '<p>Trường hợp xấu nhất phải so sánh với mọi phần tử: ' + n + ' lần.</p>', {wrongs:[Math.floor(n / 2), Math.floor(Math.log2(n)) + 1, n - 1]});
      var c = Math.floor(Math.log2(n)) + 1;
      return Q('Binary search is used on an ordered list of ' + n + ' items. What is the maximum number of comparisons needed?', N('Answer', c), '<p>⌊log₂ ' + n + '⌋ + 1 = ' + (c - 1) + ' + 1 = ' + c + ' (vì 2' + sup(c - 1) + ' = ' + Math.pow(2, c - 1) + ' ≤ ' + n + ' &lt; 2' + sup(c) + ').</p>', {wrongs:[c - 1, c + 1, Math.floor(n / 2)]});
    },
    function trace(r){
      var v = r.i(0, 3), p, n, ans, src, why, wr;
      if (v === 0){ p = r.i(2, 5); n = r.i(2, 5); ans = Math.pow(p, n); src = 'READ ← p, n\ni ← 1\nAnswer ← 1\nDO\n  Answer ← Answer * p\n  i ← i + 1\nLOOP UNTIL i > n\nDISPLAY Answer'; return Q('Trace the algorithm with p = ' + p + ' and n = ' + n + '. What is displayed?' + code(src), N('Answer', ans), '<p>Nhân p đúng n lần: ' + p + sup(n) + ' = ' + ans + '.</p>', {wrongs:[Math.pow(p, n - 1), Math.pow(p, n + 1), p * n]}); }
      if (v === 1){ n = r.i(4, 12); ans = n * (n + 1) / 2; src = 'READ ← n\ns ← 0\ni ← 1\nDO\n  s ← s + i\n  i ← i + 1\nLOOP UNTIL i > n\nDISPLAY s'; why = '1 + 2 + … + ' + n + ' = ' + n + '×' + (n + 1) + '/2 = ' + ans + '.'; wr = [ans - n, ans + n + 1, n * n]; }
      else if (v === 2){ n = r.i(3, 7); ans = 1; for (var i = 2; i <= n; i++) ans *= i; src = 'READ ← n\nf ← 1\nFOR i ← 2 TO n\n  f ← f * i\nNEXT i\nDISPLAY f'; why = n + '! = ' + ans + '.'; wr = [ans / n, ans * (n + 1), n * (n + 1) / 2]; }
      else { n = r.i(6, 40); var dv = range(1, n).filter(function(j){ return n % j === 0; }); ans = dv.length; src = 'READ ← n\nc ← 0\nFOR i ← 1 TO n\n  IF n mod i = 0 THEN\n    c ← c + 1\n  ENDIF\nNEXT i\nDISPLAY c'; why = 'Đếm ước của ' + n + ': ' + dv.join(', ') + ', có ' + ans + ' ước.'; wr = [ans - 1, ans + 1, ans - 2 || ans + 2]; }
      return Q('Trace the algorithm with n = ' + n + '. What is displayed?' + code(src), N('Answer', ans), '<p>' + why + '</p>', {wrongs:wr});
    },
    function turing(r){
      var len = r.i(3, 5), s = ''; for (var i = 0; i < len; i++) s += r.pick(['0', '1']);
      if (r.f() < 0.35) s = s.slice(0, 2) + 'B' + s.slice(2);
      var tape = ('BB' + s + 'BBB').split(''), pos = 2, st = 's0', steps = [];
      for (var k = 0; k < 100; k++){ var rule = TM[st + ',' + tape[pos]]; if (!rule) break; steps.push('(' + st + ', ' + tape[pos] + ') → ghi ' + rule[1] + ', ' + (rule[2] > 0 ? 'phải' : 'trái') + ', ' + rule[0]); tape[pos] = rule[1]; st = rule[0]; pos += rule[2]; if (pos >= tape.length) tape.push('B'); }
      var core = function(t){ return t.replace(/^B+|B+$/g, ''); }, out = core(tape.join('')), start = core('BB' + s + 'BB'), flip = start.replace(/[01]/g, function(c){ return c === '0' ? '1' : '0'; });
      var wr = [start, flip, out.replace(/^./, function(c){ return c === '0' ? '1' : '0'; }), out + '0'].filter(function(w){ return w !== out; }).map(spaced);
      return Q('Turing machine T is defined by (s0,0,s1,1,R), (s0,1,s1,0,R), (s0,B,s1,0,R), (s1,0,s2,1,L), (s1,1,s1,0,R), (s1,B,s2,0,L). It starts in state s0 at the leftmost non-blank cell of the tape <b>' + spaced('BB' + s + 'BB') + '</b>. What is on the tape when it halts (ignoring blanks at either end)?', TAPE('Final tape', 'BB' + out + 'BB'), '<p>' + steps.join('; ') + '. Máy dừng ở s2 (không có luật cho s2). Băng còn lại: ' + spaced(out) + '.</p>', {mc:spaced(out), wrongs:wr});
    },
    function bigO(r){
      var all = [['for i ← 1 to n\n  total ← total + i', 'O(n)'], ['for i ← 1 to n\n  for j ← 1 to n\n    count ← count + 1', 'O(n²)'], ['i ← n\nwhile i > 1\n  i ← i div 2', 'O(log n)'], ['x ← A[1] + A[n]', 'O(1)'], ['for i ← 1 to n\n  for j ← 1 to n\n    for k ← 1 to n\n      s ← s + 1', 'O(n³)'], ['for i ← 1 to n\n  j ← n\n  while j > 1\n    j ← j div 2', 'O(n log n)']];
      var t = r.pick(all), labels = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'];
      return Q('What is the time complexity (big O) of this code in terms of n?' + code(t[0]), mc(r, t[1], r.sample(labels.filter(function(x){ return x !== t[1]; }), 3)), '<p>' + {'O(n)':'Một vòng lặp n lần.', 'O(n²)':'Hai vòng lặp lồng nhau, mỗi vòng n lần.', 'O(log n)':'Mỗi bước chia đôi i, nên số bước khoảng log₂ n.', 'O(1)':'Số bước không phụ thuộc n.', 'O(n³)':'Ba vòng lặp lồng nhau.', 'O(n log n)':'n lần lặp ngoài, mỗi lần một vòng chia đôi log n bước.'}[t[1]] + ' ' + t[1] + '.</p>');
    }
  ];
  var M10 = {
    match:function oMatch(r){
      var items = r.sample([['Linear search of n items (worst case)', 'O(n)'], ['Binary search of n sorted items (worst case)', 'O(log n)'], ['Two nested loops, each running n times', 'O(n²)'], ['Reading the first element of an array', 'O(1)'], ['Three nested loops, each running n times', 'O(n³)']], 4);
      return Q('Match each algorithm with its time complexity.', match(r, items.slice(0, 3), [items[3][1]]), '<p>' + items.slice(0, 3).map(function(x){ return x[0] + ': ' + x[1]; }).join('; ') + '.</p>');
    }
  };

  /* ================= 11. Data and statistics ================= */
  function stats(data){ var s = data.slice().sort(byNum), n = s.length, sum = s.reduce(function(a, b){ return a + b; }, 0), mean = sum / n, med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, cnt = {}; s.forEach(function(x){ cnt[x] = (cnt[x] || 0) + 1; }); var mode = +Object.keys(cnt).sort(function(a, b){ return cnt[b] - cnt[a]; })[0]; return {s:s, n:n, sum:sum, mean:mean, median:med, mode:mode, range:s[n - 1] - s[0]}; }
  function modeData(r){ var v = r.i(2, 20), others = r.sample(range(1, 25).filter(function(x){ return x !== v; }), r.i(4, 7)); return r.shuffle(others.concat([v, v, v])); }
  var G11 = [
    function mmm(r){
      var data = modeData(r), st = stats(data), ask = r.pick(['mean', 'median', 'mode', 'range']), ans = st[ask];
      var sol = {mean:'Tổng = ' + st.sum + ', chia ' + st.n + ': ' + trim(st.mean, 2) + '.', median:'Sắp xếp: ' + st.s.join(', ') + '. ' + (st.n % 2 ? 'Giá trị ở giữa: ' : 'Trung bình hai giá trị giữa: ') + st.median + '.', mode:st.mode + ' xuất hiện nhiều nhất (3 lần).', range:st.s[st.n - 1] + ' − ' + st.s[0] + ' = ' + st.range + '.'}[ask];
      var wr = ['mean', 'median', 'mode', 'range'].filter(function(k){ return k !== ask; }).map(function(k){ return trim(st[k], 2); }).concat([trim(ans + 1, 2)]);
      return Q('Data: ' + data.join(', ') + '. Find the <b>' + ask + '</b>' + (ask === 'mean' ? ' (2 decimal places if needed)' : '') + '.', N('Answer', ask === 'mean' ? +st.mean.toFixed(2) : ans, trim(ans, 2), {tol:ask === 'mean' ? 0.006 : 1e-9}), '<p>' + sol + '</p>', {wrongs:wr});
    },
    function grouped(r){
      var w = r.pick([5, 10]), lo = r.i(1, 4) * 10, rows = [], sf = 0, sfx = 0, sfl = 0;
      for (var i = 0; i < 5; i++){ var a = lo + i * w, b = a + w - 1, mk = (a + b) / 2, f = r.i(2, 20); rows.push([a + '–' + b, mk, f]); sf += f; sfx += f * mk; sfl += f * a; }
      var mean = sfx / sf;
      return Q('Estimate the mean of the grouped data (2 decimal places).<div class="scroll"><table class="grid mini"><tr><th>Class</th>' + rows.map(function(x){ return '<td>' + x[0] + '</td>'; }).join('') + '</tr><tr><th>Frequency</th>' + rows.map(function(x){ return '<td>' + x[2] + '</td>'; }).join('') + '</tr></table></div>', N('Mean', +mean.toFixed(2), mean.toFixed(2), {tol:0.011}),
        '<p>Class marks: ' + rows.map(function(x){ return x[1]; }).join(', ') + '. Σf = ' + sf + ', Σfx = ' + sfx + '. Mean = ' + sfx + '/' + sf + ' ≈ ' + mean.toFixed(2) + '.</p>', {wrongs:[(sfx / 5).toFixed(2), (sfl / sf).toFixed(2), ((sfx + sf * (w - 1) / 2) / sf).toFixed(2)]});
    },
    function sd(r){
      var n = r.i(5, 6), data = range(1, n).map(function(){ return r.i(1, 20); }), st = stats(data), ss = data.reduce(function(a, x){ return a + (x - st.mean) * (x - st.mean); }, 0), pop = Math.sqrt(ss / n), smp = Math.sqrt(ss / (n - 1));
      return Q('Find the population standard deviation (divide by n) of ' + data.join(', ') + ' to 2 decimal places.', N('σ =', +pop.toFixed(2), pop.toFixed(2), {tol:0.011}), '<p>Mean = ' + trim(st.mean, 3) + '. Σ(x − x̄)² = ' + trim(ss, 3) + '. σ = √(' + trim(ss, 3) + '/' + n + ') ≈ ' + pop.toFixed(2) + '. (Nếu chia n − 1 sẽ được ' + smp.toFixed(2) + ', là độ lệch chuẩn mẫu.)</p>',
        {wrongs:[smp.toFixed(2), (ss / n).toFixed(2), (data.reduce(function(a, x){ return a + Math.abs(x - st.mean); }, 0) / n).toFixed(2)]});
    }
  ];
  var M11 = {
    match:function statMatch(r){
      var st, keys; do { st = stats(modeData(r)); keys = ['Mean', 'Median', 'Mode', 'Range']; } while (!distinct(keys.map(function(k){ return trim(st[k.toLowerCase()], 2); })));
      var ks = r.shuffle(keys), data = st.s.slice();
      return Q('Data: ' + r.shuffle(data).join(', ') + '. Match each statistic with its value (2 decimal places where needed).', match(r, ks.slice(0, 3).map(function(k){ return [k, trim(st[k.toLowerCase()], 2)]; }), [trim(st[ks[3].toLowerCase()], 2)]),
        '<p>Sắp xếp: ' + st.s.join(', ') + '. Mean = ' + st.sum + '/' + st.n + ' ≈ ' + trim(st.mean, 2) + ', median = ' + st.median + ', mode = ' + st.mode + ', range = ' + st.range + '.</p>');
    }
  };

  /* ================= 12. Probability ================= */
  function nCr(n, k){ var v = 1; for (var i = 1; i <= k; i++) v = v * (n - k + i) / i; return Math.round(v); }
  function nPr(n, k){ var v = 1; for (var i = 0; i < k; i++) v *= n - i; return v; }
  function fact(n){ var v = 1; for (var i = 2; i <= n; i++) v *= i; return v; }
  function dice(pred){ var c = 0; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) if (pred(a, b)) c++; return c; }
  var G12 = [
    function jar(r){
      var cols = r.sample(['red', 'green', 'blue', 'yellow'], 3), cnt = cols.map(function(){ return r.i(2, 7); }), T = cnt[0] + cnt[1] + cnt[2], repl = r.f() < 0.5, same = r.f() < 0.4;
      var a = cnt[0], b = cnt[same ? 0 : 1], n2 = repl ? T : T - 1, b2 = repl || !same ? b : b - 1, num = a * b2, den = T * n2;
      var alt = repl ? frac(a * (same ? a - 1 : b), T * (T - 1)) : frac(a * b, T * T);
      return Q('A bag holds ' + cols.map(function(c, i){ return cnt[i] + ' ' + c; }).join(', ') + ' marbles. Two are drawn ' + (repl ? 'with' : 'without') + ' replacement. Find P(' + (same ? 'both ' + cols[0] : cols[0] + ' then ' + cols[1]) + ').',
        N('P =', num / den, frac(num, den), {tol:num / den * 0.002}), '<p>' + a + '/' + T + ' × ' + b2 + '/' + n2 + ' = ' + num + '/' + den + ' = ' + frac(num, den) + '.</p>', {wrongs:[alt, frac(a + b, T), frac(a + b2, T + n2)]});
    },
    function combi(r){
      var n = r.i(6, 15), k = r.i(2, 4);
      if (r.f() < 0.5) return Q('A committee of ' + k + ' is chosen from ' + n + ' students. How many different committees are possible?', N('Answer', nCr(n, k)), '<p>Không quan tâm thứ tự: ' + sup(n) + 'C' + sub(k) + ' = ' + n + '!/(' + k + '!(' + n + ' − ' + k + ')!) = ' + nCr(n, k) + '.</p>', {wrongs:[nPr(n, k), Math.pow(n, k), nCr(n, k - 1)]});
      return Q('In a race with ' + n + ' runners, in how many ways can the first ' + k + ' places be filled (in order)?', N('Answer', nPr(n, k)), '<p>Có thứ tự: ' + sup(n) + 'P' + sub(k) + ' = ' + range(0, k - 1).map(function(i){ return n - i; }).join(' × ') + ' = ' + nPr(n, k) + '.</p>', {wrongs:[nCr(n, k), Math.pow(n, k), nPr(n, k - 1)]});
    },
    function union(r){
      var a = r.i(20, 70), b = r.i(20, 70), lo = Math.max(1, a + b - 99), ab = r.i(lo, Math.min(a, b) - 1), u = a + b - ab, f2 = function(x){ return (x / 100).toFixed(2); };
      if (r.f() < 0.6) return Q('P(A) = ' + f2(a) + ', P(B) = ' + f2(b) + ' and P(A ∩ B) = ' + f2(ab) + '. Find P(A ∪ B).', N('P =', u / 100, f2(u), {tol:1e-6}), '<p>P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = ' + f2(a) + ' + ' + f2(b) + ' − ' + f2(ab) + ' = ' + f2(u) + '.</p>', {wrongs:[f2(a + b - 2 * ab), (a * b / 10000).toFixed(4), f2(Math.min(a + b, 99))]});
      return Q('P(A) = ' + f2(a) + ', P(B) = ' + f2(b) + ' and P(A ∪ B) = ' + f2(u) + '. Find P(A ∩ B).', N('P =', ab / 100, f2(ab), {tol:1e-6}), '<p>P(A ∩ B) = P(A) + P(B) − P(A ∪ B) = ' + f2(a) + ' + ' + f2(b) + ' − ' + f2(u) + ' = ' + f2(ab) + '.</p>', {wrongs:[(a * b / 10000).toFixed(4), f2(u - a), f2(Math.abs(a - b) + 1)]});
    },
    function ev(r){
      var faces = range(1, 6).map(function(){ return r.i(1, 9); }).sort(byNum), sum = faces.reduce(function(a, b){ return a + b; }, 0);
      return Q('A fair six-sided die has faces ' + faces.join(', ') + '. What is the expected value of a roll?', N('E(X) =', sum / 6, frac(sum, 6), {tol:0.006}), '<p>E(X) = Σx·P(x) = (' + faces.join(' + ') + ')/6 = ' + sum + '/6 = ' + frac(sum, 6) + (sum % 6 ? ' ≈ ' + (sum / 6).toFixed(2) : '') + '.</p>', {wrongs:[frac((faces[2] + faces[3]), 2), frac(faces[0] + faces[5], 2), frac(sum, 5)]});
    },
    function twoDice(r){
      var k = r.i(2, 12), kk = r.i(7, 11), t = r.pick([['the total is ' + k, function(a, b){ return a + b === k; }], ['the total is at least ' + kk, function(a, b){ return a + b >= kk; }], ['both dice show the same number', function(a, b){ return a === b; }], ['the product of the two numbers is even', function(a, b){ return (a * b) % 2 === 0; }]]);
      var c = dice(t[1]);
      return Q('Two fair dice are thrown. Find the probability that ' + t[0] + '.', N('P =', c / 36, frac(c, 36), {tol:c / 36 * 0.002}), '<p>Có 36 kết quả đồng khả năng, trong đó ' + c + ' kết quả thỏa mãn: ' + c + '/36 = ' + frac(c, 36) + '.</p>', {wrongs:[frac(c, 12), frac(36 - c, 36), frac(c + 1, 36)]});
    }
  ];
  var M12 = {
    multi:function diceMulti(r){
      var ev = r.sample([['P(total = 7)', function(a, b){ return a + b === 7; }], ['P(total = 2)', function(a, b){ return a + b === 2; }], ['P(total = 8)', function(a, b){ return a + b === 8; }], ['P(a double)', function(a, b){ return a === b; }], ['P(total ≥ 10)', function(a, b){ return a + b >= 10; }], ['P(product is even)', function(a, b){ return a * b % 2 === 0; }], ['P(total is odd)', function(a, b){ return (a + b) % 2 === 1; }], ['P(total = 12)', function(a, b){ return a + b === 12; }]], 6);
      var pool = ev.map(function(e, i){ var c = dice(e[1]), ok = i < 2 || r.f() < 0.4, shown = ok ? c : c + r.pick([1, -1, 2]); if (shown <= 0) shown = c + 2; return [e[0] + ' = ' + frac(shown, 36), frac(shown, 36) === frac(c, 36)]; });
      return Q('Two fair dice are thrown. Which of the following statements are true? Select all that apply.', multi(r, pool), '<p>Đếm trên 36 kết quả: ' + ev.map(function(e){ return e[0] + ' = ' + frac(dice(e[1]), 36); }).join('; ') + '.</p>');
    },
    match:function countMatch(r){
      var n, k, vals; do { n = r.i(5, 8); k = r.i(2, 3); vals = [nCr(n, k), nPr(n, k), fact(k + 2), Math.pow(n, k)]; } while (!distinct(vals));
      return Q('Match each expression with its value.', match(r, [[sup(n) + 'C' + sub(k), String(vals[0])], [sup(n) + 'P' + sub(k), String(vals[1])], [(k + 2) + '!', String(vals[2])]], [String(vals[3])]),
        '<p>' + sup(n) + 'C' + sub(k) + ' = ' + n + '!/(' + k + '!' + (n - k) + '!) = ' + vals[0] + '; ' + sup(n) + 'P' + sub(k) + ' = ' + n + '!/' + (n - k) + '! = ' + vals[1] + '; ' + (k + 2) + '! = ' + vals[2] + '.</p>');
    }
  };

  var GENS = [null, G1, G2, G3, G4, G5, G6, G7, G8, G9, G10, G11, G12];
  var SPECIAL = [null, M1, M2, M3, M4, M5, M6, {}, M8, M9, M10, M11, M12];
  var PLAN = {
    cw1:{name:'Coursework 1', weight:40, minutes:120, chs:{1:3, 2:3, 3:3, 4:3, 5:3}, match:4, multi:3},
    cw2:{name:'Coursework 2', weight:60, minutes:120, chs:{6:2, 7:1, 8:2, 9:3, 10:2, 11:2, 12:3}, match:4, multi:3}
  };
  var COUNT = 15, cache = {};
  function ids(){ var out = []; Object.keys(PLAN).forEach(function(t){ for (var i = 1; i <= COUNT; i++) out.push(t + '-' + i); }); return out; }
  function get(id){
    if (cache[id]) return cache[id];
    var mm = /^(cw1|cw2)-(\d+)$/.exec(id); if (!mm || +mm[2] < 1 || +mm[2] > COUNT) return null;
    var r = Rng(hash('math1179|' + id)), plan = PLAN[mm[1]], chs = Object.keys(plan.chs).map(Number).sort(byNum), qs = [];
    var matchChs = r.sample(chs.filter(function(c){ return SPECIAL[c].match; }), plan.match), multiChs = r.sample(chs.filter(function(c){ return SPECIAL[c].multi; }), plan.multi);
    chs.forEach(function(ch){
      var sp = SPECIAL[ch], list = [];
      if (matchChs.indexOf(ch) >= 0) list.push(sp.match2 && r.f() < 0.5 ? sp.match2 : sp.match);
      if (multiChs.indexOf(ch) >= 0) list.push(sp.multi);
      list = list.slice(0, plan.chs[ch]);
      var regular = r.sample(GENS[ch], plan.chs[ch] - list.length);
      list.concat(regular).forEach(function(g){ var q = g(r); q = toMC(r, q, r.f() < 0.6); q.ch = ch; qs.push(q); });
    });
    qs.forEach(function(q, i){ q.no = i + 1; q.part.id = id + '-q' + i; });
    return (cache[id] = {id:id, kind:mm[1], n:+mm[2], plan:plan, title:plan.name + ' · Đề ' + mm[2], chapters:chs, qs:qs, minutes:plan.minutes});
  }
  return {get:get, ids:ids, COUNT:COUNT, PLAN:PLAN};
})();
if (typeof module !== 'undefined') module.exports.EXAM = EXAM;
