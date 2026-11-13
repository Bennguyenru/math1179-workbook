/* ===== Exam papers: 15 mid-term (chapters 1-6) + 15 final (chapters 1-12), 20 questions each =====
   Every paper is generated from a fixed seed, so paper "mid-3" is identical for every student and every visit.
   Answers are computed in code, never typed by hand. */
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
  function fixed(x, k){ var s = Math.abs(x).toFixed(k); return (x < 0 && +s !== 0 ? '−' : '') + s; }
  function trim(x, k){ return m(+x.toFixed(k == null ? 4 : k)); }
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
  function lin2(a, b, x, y){ return poly([a, 0], x || 'x').replace(/ \+ 0$/, '') + (b < 0 ? ' − ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + (y || 'y'); }
  function piStr(n, d){ var g = gcd(n, d); n /= g; d /= g; return (n === 1 ? '' : n) + 'π' + (d === 1 ? '' : '/' + d); }
  function matHTML(M){ return '<span class="mat"><span class="mb">' + M.map(function(row){ return '<span class="mr">' + row.map(function(v){ return '<span>' + (typeof v === 'number' ? m(v) : v) + '</span>'; }).join('') + '</span>'; }).join('') + '</span></span>'; }
  function matStr(M){ return M.map(function(row){ return row.map(function(v){ return typeof v === 'number' ? m(v) : v; }).join(' '); }).join('; '); }
  function mc(r, correct, wrongs, label){
    var opts = [correct]; wrongs.forEach(function(w){ if (opts.indexOf(w) < 0 && opts.length < 4) opts.push(w); });
    opts = r.shuffle(opts); return CHO(label || 'Answer', opts, opts.indexOf(correct));
  }
  function Q(p, part, sol, fig){ return {p:p, part:part, sol:sol, fig:fig || ''}; }
  function code(s){ return '<pre class="code">' + s + '</pre>'; }

  /* ================= 1. Sets ================= */
  var U10 = [1,2,3,4,5,6,7,8,9,10];
  function byNum(a, b){ return a - b; }
  var G1 = [
    function setOps(r){
      var A = r.sample(U10, r.i(4, 6)).sort(byNum), B = r.sample(U10, r.i(4, 6)).sort(byNum);
      var op = r.pick([['A ∪ B', function(a, b){ return a || b; }], ['A ∩ B', function(a, b){ return a && b; }], ['A′ ∩ B', function(a, b){ return !a && b; }], ['A \\ B', function(a, b){ return a && !b; }], ['(A ∪ B)′', function(a, b){ return !(a || b); }], ['A′ ∪ B′', function(a, b){ return !a || !b; }]]);
      function inS(S, x){ return S.indexOf(x) >= 0; }
      var ans = U10.filter(function(x){ return op[1](inS(A, x), inS(B, x)); });
      var Ac = U10.filter(function(x){ return !inS(A, x); }), Bc = U10.filter(function(x){ return !inS(B, x); });
      return Q('U = {1, 2, …, 10}, A = ' + setStr(A) + ' and B = ' + setStr(B) + '. List the elements of <b>' + op[0] + '</b>.',
        S('Answer', ans, setStr(ans), {numeric:true, ph:'{1, 2, 3} hoặc ∅'}),
        '<p>A′ = ' + setStr(Ac) + ', B′ = ' + setStr(Bc) + ', A ∩ B = ' + setStr(A.filter(function(x){ return inS(B, x); })) + '. Vậy ' + op[0] + ' = ' + setStr(ans) + '.</p>');
    },
    function venn2(r){
      var ctx = r.pick([['students', 'play football', 'play tennis'], ['customers', 'bought a laptop', 'bought a phone'], ['employees', 'speak French', 'speak German'], ['children', 'have a cat', 'have a dog']]);
      var both = r.i(3, 12), oa = r.i(4, 18), ob = r.i(4, 18), none = r.i(2, 10), n = both + oa + ob + none;
      var askBoth = r.f() < 0.55, uni = n - none;
      var p = 'In a group of ' + n + ' ' + ctx[0] + ', ' + (oa + both) + ' ' + ctx[1] + ' and ' + (ob + both) + ' ' + ctx[2] + '. ' + none + ' do neither. ' + (askBoth ? 'How many do both?' : 'How many ' + ctx[1] + ' but not the other (only the first)?');
      var sol = '<p>|A ∪ B| = ' + n + ' − ' + none + ' = ' + uni + '. |A ∩ B| = |A| + |B| − |A ∪ B| = ' + (oa + both) + ' + ' + (ob + both) + ' − ' + uni + ' = ' + both + '.' + (askBoth ? '' : ' Chỉ thuộc A: ' + (oa + both) + ' − ' + both + ' = ' + oa + '.') + '</p>';
      return Q(p, N('Answer', askBoth ? both : oa), sol);
    },
    function venn3(r){
      var a = r.i(2, 15), b = r.i(2, 15), c = r.i(2, 15), ab = r.i(1, 10), bc = r.i(1, 10), ac = r.i(1, 10), abc = r.i(1, 9), none = r.i(0, 8);
      var W = a + ab + ac + abc, C = b + ab + bc + abc, T = c + bc + ac + abc, uni = a + b + c + ab + bc + ac + abc, n = uni + none, WT = ac + abc;
      var p = n + ' staff recorded how they travel to work. ' + uni + ' used at least one of walking (W), car (C) or train (T). ' + W + ' walked, ' + C + ' used a car and ' + T + ' took the train. ' + (ab + abc) + ' used both walking and car, ' + (bc + abc) + ' used car and train, and ' + abc + ' used all three. How many walked and took the train but did not use a car?';
      var sol = '<p>|W ∩ T| = |W| + |C| + |T| − |W ∩ C| − |C ∩ T| + |W ∩ C ∩ T| − |W ∪ C ∪ T| = ' + W + ' + ' + C + ' + ' + T + ' − ' + (ab + abc) + ' − ' + (bc + abc) + ' + ' + abc + ' − ' + uni + ' = ' + WT + '. Bỏ những người dùng cả ba: ' + WT + ' − ' + abc + ' = ' + ac + '.</p>';
      return Q(p, N('Answer', ac), sol);
    },
    function counting(r){
      if (r.f() < 0.5){
        var k = r.i(1, 3), d = r.i(2, 4), L = 'abcdefghijklmnopqrstuvwxyz', ex = '';
        for (var i = 0; i < k; i++) ex += r.pick(L.split(''));
        for (i = 0; i < d; i++) ex += r.i(0, 9);
        var ans = Math.pow(26, k) * Math.pow(10, d);
        return Q('A username is ' + k + ' lower-case letter' + (k > 1 ? 's' : '') + ' followed by ' + d + ' digits, e.g. "' + ex + '". So the set of usernames is ' + Array(k + 1).join('L × ') + Array(d + 1).join('D × ').replace(/ × $/, '') + '. How many usernames are possible?',
          N('Answer', ans), '<p>|L| = 26, |D| = 10. Số phần tử của tích Descartes bằng tích số phần tử: 26' + sup(k) + ' × 10' + sup(d) + ' = ' + ans + '.</p>');
      }
      var x = r.i(2, 6), y = r.i(2, 6), z = r.i(2, 5);
      return Q('|A| = ' + x + ', |B| = ' + y + ' and |C| = ' + z + '. How many elements does A × B × C have?', N('Answer', x * y * z), '<p>|A × B × C| = |A| × |B| × |C| = ' + x + ' × ' + y + ' × ' + z + ' = ' + (x * y * z) + '.</p>');
    },
    function tf(r){
      var A = r.sample([1,2,3,4,5,6,7,8,9,10,11,12], 5).sort(byNum), x = r.i(1, 12), y, k = r.pick([4, 5, 6]), z = r.pick(A);
      var a1 = r.pick(A); do { y = r.f() < 0.5 ? r.pick(A) : r.i(1, 12); } while (y === a1);
      var opts = [
        [x + ' ∈ A', A.indexOf(x) >= 0, x + (A.indexOf(x) >= 0 ? ' có' : ' không có') + ' trong A.'],
        ['{' + a1 + ', ' + y + '} ⊆ A', A.indexOf(y) >= 0, A.indexOf(y) >= 0 ? 'Cả hai phần tử đều thuộc A.' : y + ' không thuộc A, nên tập này không là tập con của A.'],
        ['∅ ⊆ A', true, 'Tập rỗng là tập con của mọi tập.'],
        ['A ⊂ A', false, 'A ⊂ A (tập con thật sự) đòi hỏi A ≠ A, nên sai. A ⊆ A thì đúng.'],
        ['A ∩ ∅ = A', false, 'A ∩ ∅ = ∅, không bằng A (vì A khác rỗng).'],
        ['A ∪ ∅ = A', true, 'Luật đồng nhất: A ∪ ∅ = A.'],
        ['|A| = ' + k, k === 5, 'A có 5 phần tử.'],
        ['{' + z + '} ∈ A', false, '{' + z + '} là một tập, không phải phần tử của A. Đúng phải viết ' + z + ' ∈ A hoặc {' + z + '} ⊆ A.']
      ];
      var s = r.pick(opts);
      return Q('A = ' + setStr(A) + '. True or false: <b>' + s[0] + '</b>', TF('Answer', s[1]), '<p>' + s[2] + '</p>');
    },
    function builder(r){
      var a = r.i(2, 9), b = a + r.i(5, 14);
      if (r.f() < 0.5){
        var els = []; for (var i = a; i < b; i++) els.push(i);
        return Q('A = {n : n ∈ ℕ, ' + a + ' ≤ n &lt; ' + b + '}. Find |A|.', N('Answer', b - a), '<p>A = ' + setStr(els.length > 8 ? [els[0], els[1], els[2], '…', els[els.length - 1]] : els) + ', gồm ' + (b - a) + ' phần tử (không lấy ' + b + ').</p>');
      }
      var k = r.pick([2, 3, 4, 5]), list = []; for (var j = a; j <= b; j++) if (j % k === 0) list.push(j);
      return Q('A = {n ∈ ℕ : ' + a + ' ≤ n ≤ ' + b + ' and n is a multiple of ' + k + '}. Find |A|.', N('Answer', list.length), '<p>A = ' + setStr(list) + ', nên |A| = ' + list.length + '.</p>');
    }
  ];

  /* ================= 2. Numbers ================= */
  var G2 = [
    function toDec(r){
      var base = r.pick([2, 5, 8, 16]), v = base === 2 ? r.i(9, 63) : base === 5 ? r.i(13, 300) : base === 8 ? r.i(20, 511) : r.i(30, 4000);
      var d = v.toString(base).toUpperCase(), n = d.length;
      return Q('Convert ' + d + sub(base) + ' to base 10.', N('Answer', v), '<p>' + d.split('').map(function(c, i){ return parseInt(c, base) + '×' + base + sup(n - 1 - i); }).join(' + ') + ' = ' + v + '.</p>');
    },
    function fromDec(r){
      var base = r.pick([2, 8, 16]), v = r.i(20, 250), bin = v.toString(2), ans = v.toString(base).toUpperCase(), g = base === 8 ? 3 : 4, groups = [];
      for (var i = bin.length; i > 0; i -= g) groups.unshift(bin.slice(Math.max(0, i - g), i));
      return Q('Write ' + v + ' in base ' + base + '.', B('Answer', v, base), base === 2 ? '<p>Chia liên tiếp cho 2 rồi đọc số dư từ dưới lên: ' + v + ' = ' + bin + '₂.</p>' : '<p>' + v + ' = ' + bin + '₂. Nhóm ' + g + ' bit từ phải: ' + groups.join(' | ') + ' → ' + ans + sub(base) + '.</p>');
    },
    function binArith(r){
      var a = r.i(9, 60), b = r.i(5, 40), plus = r.f() < 0.5;
      if (!plus && a <= b){ var t = a; a = b + 1; b = t; }
      var A = a.toString(2), Bs = b.toString(2), ans = plus ? a + b : a - b, sol;
      if (plus) sol = '<p>Kiểm tra bằng hệ 10: ' + a + ' + ' + b + ' = ' + ans + ' = ' + ans.toString(2) + '₂.</p>';
      else {
        var pad = Bs; while (pad.length < A.length) pad = '0' + pad;
        var inv = pad.split('').map(function(c){ return c === '0' ? '1' : '0'; }).join(''), two = (parseInt(inv, 2) + 1).toString(2);
        while (two.length < A.length) two = '0' + two;
        sol = '<p>Bù 2: đệm ' + Bs + ' thành ' + pad + ', đảo bit được ' + inv + ', cộng 1 được ' + two + '. ' + A + ' + ' + two + ' = ' + (a + parseInt(two, 2)).toString(2) + ', bỏ bit tràn bên trái: ' + ans.toString(2) + '. Kiểm tra: ' + a + ' − ' + b + ' = ' + ans + '.</p>';
      }
      return Q('Work out in binary: ' + A + ' ' + (plus ? '+' : '−') + ' ' + Bs + ' (answer in binary).', B('Answer', ans, 2), sol);
    },
    function fracArith(r){
      var a = r.i(1, 9), b = r.i(2, 9), c = r.i(1, 9), d = r.i(2, 9), op = r.pick(['+', '−', '×', '÷']), n, q;
      if (op === '+'){ n = a * d + c * b; q = b * d; } else if (op === '−'){ n = a * d - c * b; q = b * d; } else if (op === '×'){ n = a * c; q = b * d; } else { n = a * d; q = b * c; }
      var steps = op === '+' || op === '−' ? a + '×' + d + ' ' + op + ' ' + c + '×' + b + ' trên ' + b + '×' + d + ' = ' + m(n) + '/' + q : op === '×' ? '(' + a + '×' + c + ')/(' + b + '×' + d + ') = ' + n + '/' + q : a + '/' + b + ' × ' + d + '/' + c + ' = ' + n + '/' + q;
      return Q('Calculate ' + a + '/' + b + ' ' + op + ' ' + c + '/' + d + ', giving the answer as a fraction.', N('Answer', n / q, frac(n, q), {ph:'VD: 5/12'}), '<p>' + steps + ' = ' + frac(n, q) + '.</p>');
    },
    function sci(r){
      var e1 = r.i(-8, 12), e2 = r.i(-8, 12), b = r.i(11, 99) / 10, mant, exp, a, p;
      if (r.f() < 0.5){
        a = r.i(11, 99) / 10; mant = +(a * b).toFixed(6); exp = e1 + e2;
        p = 'Calculate (' + a + ' × 10' + sup(e1) + ') × (' + b + ' × 10' + sup(e2) + '). Give the answer in standard form.';
      } else {
        var qm = r.i(11, 99) / 10, prod = +(qm * b).toFixed(6), ea = e1;
        if (prod >= 10){ prod = +(prod / 10).toFixed(6); ea += 1; }
        mant = qm; exp = ea - e2;
        p = 'Calculate (' + prod + ' × 10' + sup(ea) + ') ÷ (' + b + ' × 10' + sup(e2) + '). Give the answer in standard form.';
      }
      if (mant >= 10){ mant = +(mant / 10).toFixed(6); exp += 1; }
      if (mant < 1){ mant = +(mant * 10).toFixed(6); exp -= 1; }
      var val = mant * Math.pow(10, exp);
      return Q(p, N('Answer', val, mant + ' × 10^' + exp, {form:'sci', ph:'VD: 4.62 × 10^16'}), '<p>Nhân (hoặc chia) hai hệ số, cộng (hoặc trừ) số mũ, rồi đưa hệ số về khoảng 1 ≤ a &lt; 10: ' + mant + ' × 10' + sup(exp) + '.</p>');
    },
    function rounding(r){
      if (r.f() < 0.5){
        var x = r.pick([r.i(10000, 999999), r.i(100, 9999) / 1e6, r.i(1000, 99999) / 10]), k = r.pick([2, 3]);
        var ans = Number(x.toPrecision(k)), s = Math.abs(ans) < 1 ? x.toPrecision(k) : String(ans);
        return Q('Round ' + x + ' to ' + k + ' significant figures.', N('Answer', ans, s), '<p>Đếm từ chữ số khác 0 đầu tiên, giữ ' + k + ' chữ số và làm tròn: ' + s + '.</p>');
      }
      var y; do { y = r.i(1000, 99999) / 1000; } while (Math.round(y * 1000) % 10 === 5);
      return Q('Round ' + y + ' to 2 decimal places.', N('Answer', +y.toFixed(2), y.toFixed(2), {dp:2}), '<p>Xét chữ số thập phân thứ ba (' + String(Math.round(y * 1000) % 10) + '): ' + y.toFixed(2) + '.</p>');
    },
    function modArith(r){
      var md = r.pick([5, 6, 7, 8, 9, 12]);
      if (r.f() < 0.5){
        var a = r.i(1, md + 6), b = r.i(1, md + 6), c = r.i(1, md + 6), s = a + b + c;
        return Q('Work out ' + a + ' + ' + b + ' + ' + c + ' in arithmetic modulo ' + md + '.', N('Answer', s % md), '<p>' + a + ' + ' + b + ' + ' + c + ' = ' + s + ' = ' + Math.floor(s / md) + '×' + md + ' + ' + (s % md) + ', nên kết quả là ' + (s % md) + '.</p>');
      }
      var x = r.i(2, md + 5), y = r.i(2, md + 5);
      return Q('Work out ' + x + ' × ' + y + ' (mod ' + md + ').', N('Answer', (x * y) % md), '<p>' + x + ' × ' + y + ' = ' + (x * y) + ', chia ' + md + ' dư ' + ((x * y) % md) + '.</p>');
    },
    function hexAdd(r){
      var a = r.i(100, 900), b = r.i(20, 250), A = a.toString(16).toUpperCase(), Bh = b.toString(16).toUpperCase();
      return Q('What is ' + A + ' + ' + Bh + ' if the numbers are in hexadecimal? (answer in hexadecimal)', B('Answer', a + b, 16), '<p>' + A + '₁₆ = ' + a + ', ' + Bh + '₁₆ = ' + b + '. Tổng ' + (a + b) + ' = ' + (a + b).toString(16).toUpperCase() + '₁₆. Cũng có thể cộng theo cột, nhớ 1 khi tổng một cột ≥ 16.</p>');
    }
  ];

  /* ================= 3. Algebra ================= */
  var G3 = [
    function linear(r){
      var x = r.nz(-9, 9), a = r.i(2, 7), b = r.nz(-6, 6), c; do { c = r.i(1, 9); } while (c === a);
      var d = a * (x + b) - c * x;
      var lhs = a + '(x ' + (b < 0 ? '− ' : '+ ') + Math.abs(b) + ')', rhs = poly([c, d]);
      return Q('Solve ' + lhs + ' = ' + rhs + '.', N('x =', x), '<p>' + poly([a, a * b]) + ' = ' + rhs + ' ⇒ ' + poly([a - c, 0]).replace(/ \+ 0$/, '') + ' = ' + m(d - a * b) + ' ⇒ x = ' + m(x) + '.</p>');
    },
    function quad(r){
      var r1 = r.i(-7, 7), r2 = r.i(-7, 7), k = r.pick([1, 1, 1, 2]);
      function fac(t){ return t === 0 ? 'x' : '(x ' + (t < 0 ? '+ ' : '− ') + Math.abs(t) + ')'; }
      var roots = r1 === r2 ? [r1] : [r1, r2];
      return Q('Solve ' + poly([k, -k * (r1 + r2), k * r1 * r2]) + ' = 0.', RT('x =', roots, roots.map(m).join(', ')),
        '<p>' + (k === 1 ? '' : k) + (r1 === r2 ? fac(r1) + '²' : fac(r1) + fac(r2)) + ' = 0 ⇒ x = ' + roots.map(m).join(' hoặc x = ') + (r1 === r2 ? ' (nghiệm kép)' : '') + '.</p>');
    },
    function tax(r){
      var A = r.pick([6000, 8000, 10000, 12500]), rate = r.pick([10, 20, 25, 40]), S = A + r.i(4, 40) * 1000, T = rate / 100 * (S - A);
      var intro = 'Everyone has a personal allowance of £' + A + ' and tax is charged at ' + rate + '% on income above it. ';
      if (r.f() < 0.5) return Q(intro + 'Find the tax paid on a salary of £' + S + '.', N('£', T), '<p>T = ' + (rate / 100) + '(S − ' + A + ') = ' + (rate / 100) + ' × ' + (S - A) + ' = ' + T + '.</p>');
      return Q(intro + 'Someone pays £' + T + ' in tax. What is their salary?', N('£', S), '<p>' + T + ' = ' + (rate / 100) + '(S − ' + A + ') ⇒ S − ' + A + ' = ' + (S - A) + ' ⇒ S = ' + S + '.</p>');
    },
    function interest(r){
      if (r.f() < 0.65){
        var P = r.pick([1000, 2000, 5000, 10000]), rate = r.i(2, 7), n = r.i(2, 10), amt = P * Math.pow(1 + rate / 100, n);
        return Q('£' + P + ' is invested for ' + n + ' years at ' + rate + '% compound interest. Using A(1 + r/100)ⁿ, find the final amount to the nearest penny.', N('£', +amt.toFixed(2), amt.toFixed(2), {tol:0.011}), '<p>' + P + ' × ' + (1 + rate / 100) + sup(n) + ' = ' + amt.toFixed(2) + '.</p>');
      }
      var yrs = r.i(3, 12), rr = 100 * (Math.pow(2, 1 / yrs) - 1);
      return Q('What annual interest rate r (in %) doubles an investment in exactly ' + yrs + ' years? Give r to 2 decimal places.', N('r =', +rr.toFixed(2), rr.toFixed(2), {tol:0.011}), '<p>(1 + r/100)' + sup(yrs) + ' = 2 ⇒ r = 100(2^(1/' + yrs + ') − 1) ≈ ' + rr.toFixed(2) + '%.</p>');
    },
    function rearr(r){
      var a = r.i(2, 7), b = r.nz(-9, 9), c = r.i(2, 5);
      var ans = 'x = (' + c + 'y ' + (b < 0 ? '+ ' : '− ') + Math.abs(b) + ')/' + a;
      return Q('Make x the subject of y = (' + poly([a, b]) + ')/' + c + '.', FM('x =', function(e){ return (c * e.y - b) / a; }, ['y'], ans, 'x = …'), '<p>Nhân hai vế với ' + c + ': ' + c + 'y = ' + poly([a, b]) + ' ⇒ ' + a + 'x = ' + c + 'y ' + (b < 0 ? '+ ' : '− ') + Math.abs(b) + ' ⇒ ' + ans + '.</p>');
    },
    function ineq(r){
      var per = r.i(4, 9), shared = r.i(10, 30), total = per * r.i(4, 12) + shared + r.i(1, per - 1), mx = Math.floor((total - shared) / per);
      return Q('A flat needs at least ' + per + ' m² per person plus ' + shared + ' m² of shared space. What is the maximum number of people allowed in a flat of ' + total + ' m²?', N('Answer', mx), '<p>' + per + 'n + ' + shared + ' ≤ ' + total + ' ⇒ n ≤ ' + (total - shared) + '/' + per + ' ≈ ' + ((total - shared) / per).toFixed(2) + '. Làm tròn xuống: ' + mx + ' người.</p>');
    }
  ];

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
  var G4 = [
    function evalT(r){
      var e = r.pick(['(p ∧ q) → r', '¬p ∨ (q ∧ r)', '(p → q) ∧ (q → r)', '(p ∨ q) ↔ ¬r', 'p ⊕ (q ∨ r)', '¬(p ∧ ¬q) ∨ r', '(p → ¬q) ∨ (r ∧ p)', '¬(p ↔ q) ∧ r']);
      var env = {p:r.f() < 0.5, q:r.f() < 0.5, r:r.f() < 0.5}, v = evalBool(e, env);
      return Q('If p is ' + TFs(env.p) + ', q is ' + TFs(env.q) + ' and r is ' + TFs(env.r) + ', what is the truth value of <b>' + e + '</b>?', TF('Answer', v), '<p>Thay giá trị: ' + e.replace(/[pqr]/g, function(c){ return TFs(env[c]); }) + ' = ' + TFs(v) + '. Nhớ: a → b chỉ sai khi a = T, b = F; a ↔ b đúng khi hai vế cùng giá trị; ⊕ đúng khi đúng một vế.</p>');
    },
    function equiv(r){
      var g = r.pick(EQ_GROUPS), pair = r.sample(g, 2), target = pair[0], correct = pair[1];
      var pool = []; EQ_GROUPS.forEach(function(gg){ gg.forEach(function(f){ if (!boolEquiv(f, target, ['p', 'q'])) pool.push(f); }); });
      return Q('Which formula is logically equivalent to <b>' + target + '</b>?', mc(r, correct, r.sample(pool, 3)), '<p>Lập bảng chân trị (hoặc dùng De Morgan, a → b ≡ ¬a ∨ b): ' + target + ' ≡ ' + correct + '. Các phương án còn lại khác ít nhất một dòng của bảng chân trị.</p>');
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
      var t = r.pick([
        ['If ' + P + ', then it is not the case that ' + Qs + '.', 'p → ¬q'], [cap(P) + ', but it is not the case that ' + Qs + '.', 'p ∧ ¬q'],
        ['It is neither true that ' + P + ' nor that ' + Qs + '.', '¬p ∧ ¬q'], [cap(P) + ' only if ' + Qs + '.', 'p → q'], [cap(P) + ' if and only if ' + Qs + '.', 'p ↔ q'],
        ['Either ' + P + ' or ' + Qs + ', but not both.', 'p ⊕ q'], ['It is not true that both ' + P + ' and ' + Qs + '.', '¬(p ∧ q)'], ['If it is not the case that ' + P + ', then ' + Qs + '.', '¬p → q']
      ]);
      return Q('Let p: "' + P + '" and q: "' + Qs + '". Write in symbols: <i>' + t[0] + '</i>', LG('Formula', t[1], ['p', 'q'], t[1]), '<p>' + t[1] + '. Lưu ý "p only if q" là p → q; "neither … nor" là ¬p ∧ ¬q; "but" là ∧. Mọi biểu thức tương đương đều được chấm đúng.</p>');
    },
    function rows(r){
      var e = r.pick(['p → (q ∨ r)', '(p ∧ q) ∨ r', '¬p ∧ (q → r)', '(p ⊕ q) ∧ r', '(p ↔ q) ∨ ¬r', 'p ∨ q', 'p → q', 'p ↔ ¬q', '¬(p ∨ q)']);
      var vars = e.indexOf('r') >= 0 ? ['p', 'q', 'r'] : ['p', 'q'], tr = TFrows(vars).filter(function(env){ return evalBool(e, env); });
      return Q('In the full truth table of <b>' + e + '</b> (variables ' + vars.join(', ') + '; ' + (1 << vars.length) + ' rows), how many rows give T?', N('Answer', tr.length), '<p>Các dòng cho T (' + vars.join(', ') + '): ' + tr.map(function(env){ return '(' + vars.map(function(v){ return TFs(env[v]); }).join(', ') + ')'; }).join(', ') + '. Có ' + tr.length + ' dòng.</p>');
    },
    function pred(r){
      var n = r.i(4, 9), D = []; for (var i = 1; i <= n; i++) D.push(i);
      var k = r.i(n - 2, n + 2), sq = r.f() < 0.5 ? Math.pow(r.i(1, n), 2) : r.i(2, n * n), ev = r.i(2, 2 * n + 3), kk = r.i(1, 5), mm = r.i(2, 9);
      var t = r.pick([
        ['∀', '∀x (x &lt; ' + k + ')', function(x){ return x < k; }], ['∃', '∃x (x² = ' + sq + ')', function(x){ return x * x === sq; }], ['∃', '∃x (2x = ' + ev + ')', function(x){ return 2 * x === ev; }],
        ['∀', '∀x (x² ≥ x)', function(x){ return x * x >= x; }], ['∃', '∃x (x > ' + k + ')', function(x){ return x > k; }], ['∀', '∀x (x + ' + kk + ' > ' + mm + ')', function(x){ return x + kk > mm; }]
      ]);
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

  /* ================= 5. Functions ================= */
  var G5 = [
    function comp(r){
      var a = r.pick([2, 3, 4, 5, -2, -3]), b = r.nz(-6, 6), c = r.nz(-5, 5), k = r.nz(-4, 4), fog = r.f() < 0.5;
      var f = function(x){ return a * x + b; }, g = function(x){ return x * x + c; }, inner = fog ? g(k) : f(k), v = fog ? f(inner) : g(inner);
      return Q('f(x) = ' + poly([a, b]) + ' and g(x) = ' + poly([1, 0, c]) + '. Find (' + (fog ? 'f ∘ g' : 'g ∘ f') + ')(' + m(k) + ').', N('Answer', v),
        '<p>(' + (fog ? 'f ∘ g' : 'g ∘ f') + ')(' + m(k) + ') = ' + (fog ? 'f(g(' : 'g(f(') + m(k) + ')) = ' + (fog ? 'f(' : 'g(') + m(inner) + ') = ' + m(v) + '. Hàm viết bên phải được làm trước.</p>');
    },
    function inv(r){
      var a = r.pick([2, 3, 4, 5, -2, -3]), b = r.nz(-9, 9), k = r.i(-10, 15);
      return Q('f(x) = ' + poly([a, b]) + '. Find f⁻¹(' + m(k) + ').', N('Answer', (k - b) / a, frac(k - b, a)), '<p>y = ' + poly([a, b], 'x') + ' ⇒ x = (y ' + (b < 0 ? '+ ' : '− ') + Math.abs(b) + ')/' + m(a) + '. Thay y = ' + m(k) + ': f⁻¹(' + m(k) + ') = ' + frac(k - b, a) + '.</p>');
    },
    function logq(r){
      if (r.f() < 0.3){
        var x; do { x = r.i(3, 30); } while ((x & (x - 1)) === 0);
        var l = Math.log2(x);
        return Q('Find log₂ ' + x + ' to 3 decimal places.', N('Answer', +l.toFixed(3), l.toFixed(3), {tol:0.0011}), '<p>log₂ ' + x + ' = ln ' + x + ' / ln 2 ≈ ' + l.toFixed(3) + '. Kiểm tra: 2' + sup(Math.floor(l)) + ' &lt; ' + x + ' &lt; 2' + sup(Math.ceil(l)) + '.</p>');
      }
      var base = r.pick([2, 3, 5, 10]), rng = {2:[-4, 8], 3:[-3, 5], 5:[-2, 4], 10:[-3, 6]}[base], k = r.i(rng[0], rng[1]);
      var arg = k >= 0 ? String(Math.pow(base, k)) : (base === 10 ? (Math.pow(10, k)).toFixed(-k) : '1/' + Math.pow(base, -k));
      return Q('Evaluate log' + sub(base) + '(' + arg + ').', N('Answer', k), '<p>' + base + sup(k) + ' = ' + arg + ', nên log' + sub(base) + '(' + arg + ') = ' + m(k) + '.</p>');
    },
    function inj(r){
      var nA = r.i(3, 4), nB = r.i(3, 4), A = ['a', 'b', 'c', 'd'].slice(0, nA), Bs = [1, 2, 3, 4].slice(0, nB), img = A.map(function(){ return r.i(1, nB); });
      var distinct = img.filter(function(v, i){ return img.indexOf(v) === i; }), one = distinct.length === nA, onto = distinct.length === nB;
      var opts = ['One-one and onto', 'One-one but not onto', 'Onto but not one-one', 'Neither one-one nor onto'], idx = one && onto ? 0 : one ? 1 : onto ? 2 : 3;
      var why = (one ? 'Các ảnh đều khác nhau nên f là one-one. ' : 'Có hai phần tử cùng ảnh nên f không one-one. ') + (onto ? 'Mọi phần tử của B đều là ảnh nên f là onto.' : 'Range = ' + setStr(distinct.slice().sort(byNum)) + ' ≠ B nên f không onto.');
      return Q('f: A → B with A = ' + setStr(A) + ', B = ' + setStr(Bs) + ' and ' + A.map(function(x, i){ return 'f(' + x + ') = ' + img[i]; }).join(', ') + '. Which describes f?', CHO('Answer', opts, idx), '<p>' + why + '</p>');
    },
    function minq(r){
      var h = r.nz(-5, 5), k = r.i(-9, 9);
      return Q('f(x) = ' + poly([1, -2 * h, h * h + k]) + ' for x ∈ ℝ. The range of f is f(x) ≥ c. Find c.', N('c =', k), '<p>Hoàn thành bình phương: f(x) = (x ' + (h < 0 ? '+ ' : '− ') + Math.abs(h) + ')² ' + (k < 0 ? '− ' : '+ ') + Math.abs(k) + '. Giá trị nhỏ nhất ' + m(k) + ' đạt tại x = ' + m(h) + '.</p>');
    },
    function wave(r){
      var a = r.i(2, 9), b = r.pick([[1, 1], [2, 1], [3, 1], [4, 1], [1, 2], [1, 3]]), per = frac(2 * b[1], b[0]), fr = frac(b[0], 2 * b[1]);
      var arg = b[1] === 1 ? (b[0] === 1 ? '' : b[0]) + 'πt' : 'πt/' + b[1], askP = r.f() < 0.5;
      return Q('For y = ' + a + ' sin(' + arg + '), find the ' + (askP ? 'period' : 'frequency') + '.', N('Answer', askP ? 2 * b[1] / b[0] : b[0] / (2 * b[1]), askP ? per : fr), '<p>ω = ' + (b[1] === 1 ? (b[0] === 1 ? '' : b[0]) + 'π' : 'π/' + b[1]) + '. Chu kỳ T = 2π/ω = ' + per + ', tần số f = 1/T = ' + fr + ', biên độ ' + a + '.</p>');
    }
  ];

  /* ================= 6. Trigonometry ================= */
  var EXACT = {sin:[['1/2', .5], ['−1/2', -.5], ['√3/2', Math.sqrt(3) / 2], ['−√3/2', -Math.sqrt(3) / 2], ['1/√2', Math.SQRT1_2], ['−1/√2', -Math.SQRT1_2]], tan:[['1', 1], ['−1', -1], ['√3', Math.sqrt(3)], ['−√3', -Math.sqrt(3)], ['1/√3', 1 / Math.sqrt(3)], ['−1/√3', -1 / Math.sqrt(3)]]};
  EXACT.cos = EXACT.sin;
  var DEG = Math.PI / 180;
  function solveTrig(fn, v){
    var a, s;
    if (fn === 'sin'){ a = Math.asin(v) / DEG; s = [a, 180 - a]; } else if (fn === 'cos'){ a = Math.acos(v) / DEG; s = [a, 360 - a]; } else { a = Math.atan(v) / DEG; s = [a, a + 180]; }
    s = s.map(function(x){ x = ((x % 360) + 360) % 360; return +x.toFixed(6); });
    return s.filter(function(x, i){ return s.indexOf(x) === i; }).sort(byNum);
  }
  var G6 = [
    function d2r(r){ var deg = 15 * r.i(1, 48); return Q('Convert ' + deg + '° to radians (leave π in your answer or give 3 decimal places).', N('Answer', deg * DEG, piStr(deg, 180), {tol:0.002}), '<p>' + deg + ' × π/180 = ' + piStr(deg, 180) + ' ≈ ' + (deg * DEG).toFixed(3) + '.</p>'); },
    function r2d(r){ var deg = 15 * r.i(1, 48), s = piStr(deg, 180); return Q('Convert ' + s + ' radians to degrees.', N('Answer', deg, deg + '°'), '<p>Thay π bằng 180°: ' + s + ' = ' + deg + '°.</p>'); },
    function sector(r){
      var rad = r.i(2, 15), th = r.i(5, 30) / 10, v = r.i(0, 2);
      if (v === 0) return Q('A sector has radius ' + rad + ' cm and angle ' + th + ' radians. Find the arc length.', N('cm', +(rad * th).toFixed(4), trim(rad * th, 2), {tol:0.011}), '<p>Cung = rθ = ' + rad + ' × ' + th + ' = ' + trim(rad * th, 2) + ' cm.</p>');
      var area = 0.5 * rad * rad * th;
      if (v === 1) return Q('A sector has radius ' + rad + ' cm and angle ' + th + ' radians. Find its area.', N('cm²', +area.toFixed(4), trim(area, 2), {tol:0.011}), '<p>Diện tích = ½r²θ = ½ × ' + (rad * rad) + ' × ' + th + ' = ' + trim(area, 2) + ' cm².</p>');
      return Q('A sector of radius ' + rad + ' cm has area ' + trim(area, 3) + ' cm². Find the angle θ in radians.', N('θ =', th, String(th), {tol:0.011}), '<p>½ × ' + (rad * rad) + ' × θ = ' + trim(area, 3) + ' ⇒ θ = ' + th + ' rad.</p>');
    },
    function trigSolve(r){
      var fn, sols, p;
      if (r.f() < 0.5){
        fn = r.pick(['sin', 'cos', 'tan']); var e = r.pick(EXACT[fn]); sols = solveTrig(fn, e[1]);
        p = 'Solve ' + fn + ' x = ' + e[0] + ' for 0° ≤ x &lt; 360°.';
      } else {
        fn = r.pick(['sin', 'cos']); var k = r.i(2, 5), mm = r.nz(-k + 1, k - 1); sols = solveTrig(fn, mm / k).map(function(x){ return +x.toFixed(1); });
        p = 'Solve ' + k + ' ' + fn + ' x = ' + m(mm) + ' for 0° ≤ x &lt; 360°, giving answers to 1 decimal place.';
      }
      var s = sols.map(function(x){ return String(+x.toFixed(1)); }).join(', ');
      return Q(p, RT('x (degrees)', sols, s, 0.06, 'VD: 30, 150'), '<p>' + (fn === 'sin' ? 'Nghiệm thứ hai là 180° − x₁.' : fn === 'cos' ? 'Nghiệm thứ hai là 360° − x₁.' : 'tan có chu kỳ 180°: nghiệm thứ hai là x₁ + 180°.') + ' Đáp án: ' + s + '.</p>');
    },
    function exactVal(r){
      var th = r.pick([120, 135, 150, 210, 225, 240, 300, 315, 330]), fn = r.pick(['sin', 'cos', 'tan']), q = th < 180 ? 2 : th < 270 ? 3 : 4, ref = q === 2 ? 180 - th : q === 3 ? th - 180 : 360 - th;
      var base = {sin:{30:'1/2', 45:'1/√2', 60:'√3/2'}, cos:{30:'√3/2', 45:'1/√2', 60:'1/2'}, tan:{30:'1/√3', 45:'1', 60:'√3'}}[fn][ref], v = Math[fn](th * DEG), s = (v < 0 ? '−' : '') + base;
      return Q('Without a calculator, find the exact value of ' + fn + ' ' + th + '°.', N('Answer', v, s, {tol:0.002}), '<p>' + th + '° ở góc phần tư ' + ['', '', 'II', 'III', 'IV'][q] + ', góc tham chiếu ' + ref + '°. Theo CAST, ' + fn + (v < 0 ? ' âm' : ' dương') + ' ở góc phần tư này: ' + fn + ' ' + th + '° = ' + s + '.</p>');
    },
    function segment(r){
      var rad = r.i(3, 20), th = r.i(8, 30) / 10;
      if (r.f() < 0.6){
        var A = 0.5 * rad * rad * (th - Math.sin(th));
        return Q('A circle has radius ' + rad + ' cm. A chord cuts off a minor segment with angle ' + th + ' radians at the centre. Find the area of the segment to 2 decimal places.', N('cm²', +A.toFixed(2), A.toFixed(2), {tol:Math.max(0.02, A * 0.002)}), '<p>Diện tích viên phân = ½r²(θ − sin θ) = ½ × ' + (rad * rad) + ' × (' + th + ' − ' + Math.sin(th).toFixed(4) + ') ≈ ' + A.toFixed(2) + ' cm² (máy tính đặt chế độ radian).</p>');
      }
      var c = 2 * rad * Math.sin(th / 2);
      return Q('Find the length of the chord that subtends ' + th + ' radians at the centre of a circle of radius ' + rad + ' cm (2 decimal places).', N('cm', +c.toFixed(2), c.toFixed(2), {tol:0.011}), '<p>Dây cung = 2r sin(θ/2) = 2 × ' + rad + ' × sin(' + (th / 2) + ') ≈ ' + c.toFixed(2) + ' cm.</p>');
    }
  ];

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
  var G8 = [
    function mul(r){
      var A = rmat(r, 2, 2), Bm = rmat(r, 2, r.f() < 0.6 ? 2 : 1), P = matMul(A, Bm);
      var terms = P.map(function(row, i){ return row.map(function(v, j){ return '(AB)' + sub(i + 1) + sub(j + 1) + ' = ' + A[i].map(function(a, k){ return m(a) + '×' + m(Bm[k][j]); }).join(' + ') + ' = ' + m(v); }).join('; '); }).join('; ');
      return Q('A = ' + matHTML(A) + ', B = ' + matHTML(Bm) + '. Find AB.', MX('AB =', P, matStr(P)), '<p>' + terms + '.</p>');
    },
    function detInv(r){
      var A, det; do { A = rmat(r, 2, 2); det = A[0][0] * A[1][1] - A[0][1] * A[1][0]; } while (det === 0);
      var dstr = m(A[0][0]) + '×' + m(A[1][1]) + ' − ' + m(A[0][1]) + '×' + m(A[1][0]) + ' = ' + m(det);
      if (r.f() < 0.45) return Q('A = ' + matHTML(A) + '. Find det A.', N('det A =', det), '<p>det A = ad − bc = ' + dstr + '.</p>');
      var adj = [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]], inv = adj.map(function(row){ return row.map(function(v){ return v / det; }); }), s = adj.map(function(row){ return row.map(function(v){ return frac(v, det); }).join(' '); }).join('; ');
      return Q('A = ' + matHTML(A) + '. Find A⁻¹ (fractions allowed).', MX('A⁻¹ =', inv, s), '<p>det A = ' + dstr + '. A⁻¹ = (1/' + m(det) + ') ' + matHTML(adj) + ' = ' + matHTML(adj.map(function(row){ return row.map(function(v){ return frac(v, det); }); })) + '.</p>');
    },
    function dims(r){
      var a = r.i(1, 4), b = r.i(1, 4), c = r.f() < 0.5 ? b : r.i(1, 4), d = r.i(1, 4), ok = b === c, D = 'AB is defined and is ', U = 'AB is not defined';
      var correct = ok ? D + a + ' × ' + d : U, wrongs = [ok ? U : D + a + ' × ' + d, D + b + ' × ' + c, D + d + ' × ' + a, D + c + ' × ' + b, D + a + ' × ' + b];
      return Q('A is a ' + a + ' × ' + b + ' matrix and B is a ' + c + ' × ' + d + ' matrix. Which statement is correct?', mc(r, correct, wrongs), '<p>AB xác định khi số cột của A bằng số hàng của B (' + b + (ok ? ' = ' : ' ≠ ') + c + ').' + (ok ? ' Kết quả có cỡ ' + a + ' × ' + d + '.' : '') + '</p>');
    },
    function sys(r){
      var x = r.nz(-6, 6), y = r.nz(-6, 6), a, b, c, d, det;
      do { a = r.nz(-5, 6); b = r.nz(-5, 6); c = r.nz(-5, 6); d = r.nz(-5, 6); det = a * d - b * c; } while (det === 0);
      var e = a * x + b * y, f = c * x + d * y;
      return Q('Use matrices to solve the simultaneous equations ' + lin2(a, b) + ' = ' + m(e) + ' and ' + lin2(c, d) + ' = ' + m(f) + '.', {t:'vec', l:'(x, y) =', a:[x, y], s:'(' + m(x) + ', ' + m(y) + ')', ph:'(x, y)'},
        '<p>' + matHTML([[a, b], [c, d]]) + matHTML([['x'], ['y']]) + ' = ' + matHTML([[e], [f]]) + '. det = ' + m(det) + ', nghịch đảo = (1/' + m(det) + ')' + matHTML([[d, -b], [-c, a]]) + '. Nhân ra: x = ' + m(x) + ', y = ' + m(y) + '.</p>');
    },
    function transform(r){
      var k = r.pick([2, 3, -2]), t = r.pick([[[[0, 1], [1, 0]], 'phản xạ qua đường y = x'], [[[0, -1], [1, 0]], 'quay 90° ngược chiều kim đồng hồ quanh O'], [[[1, 0], [0, -1]], 'phản xạ qua trục x'], [[[-1, 0], [0, 1]], 'phản xạ qua trục y'], [[[-1, 0], [0, -1]], 'quay 180° quanh O'], [[[k, 0], [0, k]], 'phóng to với hệ số ' + m(k) + ' tâm O']]);
      var x = r.nz(-6, 6), y = r.nz(-6, 6), M = t[0], X = M[0][0] * x + M[0][1] * y, Y = M[1][0] * x + M[1][1] * y;
      return Q('The transformation matrix ' + matHTML(M) + ' is applied to the point (' + m(x) + ', ' + m(y) + '). Find the image.', {t:'vec', l:'Image', a:[X, Y], s:'(' + m(X) + ', ' + m(Y) + ')', ph:'(x, y)'}, '<p>' + matHTML(M) + matHTML([[x], [y]]) + ' = ' + matHTML([[X], [Y]]) + '. Đây là phép ' + t[1] + '.</p>');
    }
  ];

  /* ================= 9. Graph theory ================= */
  function circle(Vs, w, h){ var pos = {}, n = Vs.length; Vs.forEach(function(v, i){ var a = -Math.PI / 2 + 2 * Math.PI * i / n; pos[v] = [Math.round(w / 2 + (w / 2 - 30) * Math.cos(a)), Math.round(h / 2 + (h / 2 - 22) * Math.sin(a))]; }); return pos; }
  var G9 = [
    function handshake(r){
      var n = r.i(5, 8), deg = [], E = 0; for (var i = 0; i < n; i++) deg.push(0);
      for (i = 0; i < n; i++) for (var j = i + 1; j < n; j++) if (r.f() < 0.45){ deg[i]++; deg[j]++; E++; }
      if (!E){ deg[0]++; deg[1]++; E = 1; }
      return Q('A simple graph has ' + n + ' vertices with degrees ' + deg.join(', ') + '. How many edges does it have?', N('Answer', E), '<p>Bổ đề bắt tay: tổng bậc = 2 × số cạnh. ' + deg.join(' + ') + ' = ' + (2 * E) + ', nên có ' + E + ' cạnh.</p>');
    },
    function mst(r){
      var Vs = 'ABCDEF'.slice(0, r.i(5, 6)).split(''), keys = {}, edges = [], ws = r.sample([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20], 12), wi = 0;
      function add(a, b){ var k = a < b ? a + b : b + a; if (keys[k] || a === b) return; keys[k] = 1; edges.push([k[0], k[1], ws[wi++]]); }
      for (var i = 1; i < Vs.length; i++) add(Vs[i], Vs[r.i(0, i - 1)]);
      var extra = r.i(2, 4), guard = 0; while (extra > 0 && guard++ < 50){ var e = r.sample(Vs, 2); var before = edges.length; add(e[0], e[1]); if (edges.length > before) extra--; }
      var sorted = edges.slice().sort(function(a, b){ return a[2] - b[2]; }), parent = {}, chosen = [], total = 0, steps = [];
      Vs.forEach(function(v){ parent[v] = v; }); function find(x){ while (parent[x] !== x) x = parent[x]; return x; }
      sorted.forEach(function(e){ var a = find(e[0]), b = find(e[1]); if (a !== b){ parent[a] = b; chosen.push(e[0] + e[1]); total += e[2]; steps.push(e[0] + e[1] + ' ' + e[2] + ' (chọn)'); } else if (chosen.length < Vs.length - 1) steps.push(e[0] + e[1] + ' ' + e[2] + ' (bỏ, tạo chu trình)'); });
      var pos = circle(Vs, 300, 210);
      return Q('Find the total weight of a minimum spanning tree for this weighted graph: ' + edges.map(function(e){ return e[0] + e[1] + ' = ' + e[2]; }).join(', ') + '.', N('Answer', total), '<p>Kruskal, xét cạnh theo trọng số tăng dần: ' + steps.join(', ') + '. Tổng = ' + total + '.</p><div class="figs"><figure>' + G.graph(pos, edges, {hl:chosen, w:300, h:210}) + '</figure></div>', '<div class="figs">' + G.graph(pos, edges, {w:300, h:210}) + '</div>');
    },
    function walks(r){
      var A, deg; do { A = [[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]]; for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) if (r.f() < 0.55){ A[i][j] = A[j][i] = 1; } deg = A.map(function(row){ return row.reduce(function(s, v){ return s + v; }, 0); }); } while (deg.some(function(d){ return d === 0; }));
      var k = r.pick([2, 3]), a = r.i(0, 3), b = r.i(0, 3), A2 = matMul(A, A), Ak = k === 2 ? A2 : matMul(A2, A);
      return Q('A graph with vertices v₁, v₂, v₃, v₄ has adjacency matrix ' + matHTML(A) + '. How many walks of length ' + k + ' are there from v' + sub(a + 1) + ' to v' + sub(b + 1) + '?', N('Answer', Ak[a][b]), '<p>Số walk độ dài k là phần tử (i, j) của Aᵏ. A' + sup(k) + ' = ' + matHTML(Ak) + ', phần tử (' + (a + 1) + ', ' + (b + 1) + ') = ' + Ak[a][b] + '.</p>');
    },
    function bst(r){
      var vals = r.sample(Array.apply(null, Array(90)).map(function(_, i){ return i + 10; }), r.i(7, 9)), t = {}, root = vals[0], depth = {};
      t[root] = [null, null]; depth[root] = 0;
      vals.slice(1).forEach(function(v){ var n = root; for (;;){ var i = v < n ? 0 : 1; if (t[n][i] == null){ t[n][i] = v; t[v] = [null, null]; depth[v] = depth[n] + 1; break; } n = t[n][i]; } });
      var h = Math.max.apply(null, vals.map(function(v){ return depth[v]; })), leaves = vals.filter(function(v){ return t[v][0] == null && t[v][1] == null; }).length, askH = r.f() < 0.5;
      return Q('Insert ' + vals.join(', ') + ' (in this order) into a binary search tree. ' + (askH ? 'What is the height of the tree (number of edges on the longest path from the root to a leaf)?' : 'How many leaves does the tree have?'), N('Answer', askH ? h : leaves), '<p>' + (askH ? 'Chiều cao = ' + h + '.' : 'Số lá = ' + leaves + '.') + '</p>' + G.tree(t, root));
    },
    function counts(r){
      var n = r.i(5, 12), v = r.i(0, 3);
      if (v === 0) return Q('How many edges does the complete graph K' + sub(n) + ' have?', N('Answer', n * (n - 1) / 2), '<p>Mỗi cặp đỉnh có một cạnh: n(n − 1)/2 = ' + n + '×' + (n - 1) + '/2 = ' + (n * (n - 1) / 2) + '.</p>');
      if (v === 1) return Q('A tree has ' + n + ' vertices. How many edges does it have?', N('Answer', n - 1), '<p>Cây n đỉnh luôn có n − 1 = ' + (n - 1) + ' cạnh.</p>');
      if (v === 2){ var e = r.i(6, 20); return Q('A graph has ' + e + ' edges. What is the sum of the degrees of its vertices?', N('Answer', 2 * e), '<p>Mỗi cạnh góp 2 vào tổng bậc: 2 × ' + e + ' = ' + (2 * e) + '.</p>'); }
      return Q('How many edges does a spanning tree of the complete graph K' + sub(n) + ' have?', N('Answer', n - 1), '<p>Cây khung giữ đủ ' + n + ' đỉnh nên có ' + (n - 1) + ' cạnh.</p>');
    }
  ];

  /* ================= 10. Algorithms ================= */
  var TM = {'s0,0':['s1', '1', 1], 's0,1':['s1', '0', 1], 's0,B':['s1', '0', 1], 's1,0':['s2', '1', -1], 's1,1':['s1', '0', 1], 's1,B':['s2', '0', -1]};
  var G10 = [
    function search(r){
      var n = r.i(10, 2000);
      if (r.f() < 0.25) return Q('Linear search is used on an ordered list of ' + n + ' items. How many comparisons are needed in the worst case?', N('Answer', n), '<p>Trường hợp xấu nhất phải so sánh với mọi phần tử: ' + n + ' lần.</p>');
      var c = Math.floor(Math.log2(n)) + 1;
      return Q('Binary search is used on an ordered list of ' + n + ' items. What is the maximum number of comparisons needed?', N('Answer', c), '<p>⌊log₂ ' + n + '⌋ + 1 = ' + Math.floor(Math.log2(n)) + ' + 1 = ' + c + ' (vì 2' + sup(c - 1) + ' = ' + Math.pow(2, c - 1) + ' ≤ ' + n + ' &lt; 2' + sup(c) + ').</p>');
    },
    function trace(r){
      var v = r.i(0, 3), p, n, ans, src, why;
      if (v === 0){ p = r.i(2, 5); n = r.i(2, 5); ans = Math.pow(p, n); src = 'READ ← p, n\ni ← 1\nAnswer ← 1\nDO\n  Answer ← Answer * p\n  i ← i + 1\nLOOP UNTIL i > n\nDISPLAY Answer'; why = 'Nhân p đúng n lần: ' + p + sup(n) + ' = ' + ans + '.'; return Q('Trace the algorithm with p = ' + p + ' and n = ' + n + '. What is displayed?' + code(src), N('Answer', ans), '<p>' + why + '</p>'); }
      if (v === 1){ n = r.i(4, 12); ans = n * (n + 1) / 2; src = 'READ ← n\ns ← 0\ni ← 1\nDO\n  s ← s + i\n  i ← i + 1\nLOOP UNTIL i > n\nDISPLAY s'; why = '1 + 2 + … + ' + n + ' = ' + n + '×' + (n + 1) + '/2 = ' + ans + '.'; }
      else if (v === 2){ n = r.i(3, 7); ans = 1; for (var i = 2; i <= n; i++) ans *= i; src = 'READ ← n\nf ← 1\nFOR i ← 2 TO n\n  f ← f * i\nNEXT i\nDISPLAY f'; why = n + '! = ' + ans + '.'; }
      else { n = r.i(6, 40); var dv = []; for (var j = 1; j <= n; j++) if (n % j === 0) dv.push(j); ans = dv.length; src = 'READ ← n\nc ← 0\nFOR i ← 1 TO n\n  IF n mod i = 0 THEN\n    c ← c + 1\n  ENDIF\nNEXT i\nDISPLAY c'; why = 'Đếm ước của ' + n + ': ' + dv.join(', ') + ', có ' + ans + ' ước.'; }
      return Q('Trace the algorithm with n = ' + n + '. What is displayed?' + code(src), N('Answer', ans), '<p>' + why + '</p>');
    },
    function turing(r){
      var len = r.i(3, 5), s = ''; for (var i = 0; i < len; i++) s += r.pick(['0', '1']);
      if (r.f() < 0.35) s = s.slice(0, 2) + 'B' + s.slice(2);
      var tape = ('BB' + s + 'BBB').split(''), pos = 2, st = 's0', steps = [];
      for (var k = 0; k < 100; k++){ var rule = TM[st + ',' + tape[pos]]; if (!rule) break; steps.push('(' + st + ', ' + tape[pos] + ') → ghi ' + rule[1] + ', ' + (rule[2] > 0 ? 'phải' : 'trái') + ', ' + rule[0]); tape[pos] = rule[1]; st = rule[0]; pos += rule[2]; if (pos >= tape.length) tape.push('B'); }
      var out = tape.join('');
      return Q('Turing machine T is defined by (s0,0,s1,1,R), (s0,1,s1,0,R), (s0,B,s1,0,R), (s1,0,s2,1,L), (s1,1,s1,0,R), (s1,B,s2,0,L). It starts in state s0 at the leftmost non-blank cell of the tape <b>' + ('BB' + s + 'BB').split('').join(' ') + '</b>. What is on the tape when it halts?', TAPE('Final tape', out), '<p>' + steps.join('; ') + '. Máy dừng ở s2 (không có luật cho s2).</p>');
    },
    function bigO(r){
      var all = [['for i ← 1 to n\n  total ← total + i', 'O(n)'], ['for i ← 1 to n\n  for j ← 1 to n\n    count ← count + 1', 'O(n²)'], ['i ← n\nwhile i > 1\n  i ← i div 2', 'O(log n)'], ['x ← A[1] + A[n]', 'O(1)'], ['for i ← 1 to n\n  for j ← 1 to n\n    for k ← 1 to n\n      s ← s + 1', 'O(n³)'], ['for i ← 1 to n\n  j ← n\n  while j > 1\n    j ← j div 2', 'O(n log n)']];
      var t = r.pick(all), labels = ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'];
      return Q('What is the time complexity (big O) of this code in terms of n?' + code(t[0]), mc(r, t[1], r.sample(labels.filter(function(x){ return x !== t[1]; }), 3)), '<p>' + {'O(n)':'Một vòng lặp n lần.', 'O(n²)':'Hai vòng lặp lồng nhau, mỗi vòng n lần.', 'O(log n)':'Mỗi bước chia đôi i, nên số bước khoảng log₂ n.', 'O(1)':'Số bước không phụ thuộc n.', 'O(n³)':'Ba vòng lặp lồng nhau.', 'O(n log n)':'n lần lặp ngoài, mỗi lần một vòng chia đôi log n bước.'}[t[1]] + ' ' + t[1] + '.</p>');
    }
  ];

  /* ================= 11. Data and statistics ================= */
  var G11 = [
    function mmm(r){
      var v = r.i(2, 20), others = r.sample(Array.apply(null, Array(25)).map(function(_, i){ return i + 1; }).filter(function(x){ return x !== v; }), r.i(4, 7)), data = r.shuffle(others.concat([v, v, v]));
      var s = data.slice().sort(byNum), n = s.length, mean = s.reduce(function(a, b){ return a + b; }, 0) / n, med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2, ask = r.pick(['mean', 'median', 'mode', 'range']);
      var ans = {mean:mean, median:med, mode:v, range:s[n - 1] - s[0]}[ask];
      var sol = {mean:'Tổng = ' + (mean * n) + ', chia ' + n + ': ' + trim(mean, 2) + '.', median:'Sắp xếp: ' + s.join(', ') + '. ' + (n % 2 ? 'Giá trị ở giữa: ' + med : 'Trung bình hai giá trị giữa: ' + med) + '.', mode:v + ' xuất hiện nhiều nhất (3 lần).', range:s[n - 1] + ' − ' + s[0] + ' = ' + (s[n - 1] - s[0]) + '.'}[ask];
      return Q('Data: ' + data.join(', ') + '. Find the <b>' + ask + '</b>' + (ask === 'mean' ? ' (2 decimal places if needed)' : '') + '.', N('Answer', ask === 'mean' ? +mean.toFixed(2) : ans, trim(ans, 2), {tol:ask === 'mean' ? 0.006 : 1e-9}), '<p>' + sol + '</p>');
    },
    function grouped(r){
      var w = r.pick([5, 10]), lo = r.i(1, 4) * 10, rows = [], sf = 0, sfx = 0;
      for (var i = 0; i < 5; i++){ var a = lo + i * w, b = a + w - 1, mk = (a + b) / 2, f = r.i(2, 20); rows.push([a + '–' + b, mk, f]); sf += f; sfx += f * mk; }
      var mean = sfx / sf;
      return Q('Estimate the mean of the grouped data (2 decimal places).<div class="scroll"><table class="grid mini"><tr><th>Class</th>' + rows.map(function(x){ return '<td>' + x[0] + '</td>'; }).join('') + '</tr><tr><th>Frequency</th>' + rows.map(function(x){ return '<td>' + x[2] + '</td>'; }).join('') + '</tr></table></div>', N('Mean', +mean.toFixed(2), mean.toFixed(2), {tol:0.011}),
        '<p>Class marks: ' + rows.map(function(x){ return x[1]; }).join(', ') + '. Σf = ' + sf + ', Σfx = ' + sfx + '. Mean = ' + sfx + '/' + sf + ' ≈ ' + mean.toFixed(2) + '.</p>');
    },
    function sd(r){
      var data = []; for (var i = 0, n = r.i(5, 6); i < n; i++) data.push(r.i(1, 20));
      var mean = data.reduce(function(a, b){ return a + b; }, 0) / n, ss = data.reduce(function(a, x){ return a + (x - mean) * (x - mean); }, 0), pop = Math.sqrt(ss / n), smp = Math.sqrt(ss / (n - 1));
      var part = FN('σ =', function(raw){ var v = parseNum(raw); return {ok: Math.abs(v - pop) <= 0.011 || Math.abs(v - smp) <= 0.011}; }, pop.toFixed(2) + ' (chia n) hoặc ' + smp.toFixed(2) + ' (chia n − 1)', 'VD: 4.27');
      part.ex = pop.toFixed(2);
      return Q('Find the standard deviation of ' + data.join(', ') + ' to 2 decimal places.', part, '<p>Mean = ' + trim(mean, 3) + '. Σ(x − x̄)² = ' + trim(ss, 3) + '. σ = √(' + trim(ss, 3) + '/' + n + ') ≈ ' + pop.toFixed(2) + ' (hoặc chia n − 1: ' + smp.toFixed(2) + ', cả hai đều được chấp nhận).</p>');
    }
  ];

  /* ================= 12. Probability ================= */
  function nCr(n, k){ var v = 1; for (var i = 1; i <= k; i++) v = v * (n - k + i) / i; return Math.round(v); }
  function nPr(n, k){ var v = 1; for (var i = 0; i < k; i++) v *= n - i; return v; }
  var G12 = [
    function jar(r){
      var cols = r.sample(['red', 'green', 'blue', 'yellow'], 3), cnt = cols.map(function(){ return r.i(2, 7); }), T = cnt[0] + cnt[1] + cnt[2], repl = r.f() < 0.5, same = r.f() < 0.4;
      var i1 = 0, i2 = same ? 0 : 1, a = cnt[i1], b = cnt[i2], n2 = repl ? T : T - 1, b2 = repl || !same ? b : b - 1, num = a * b2, den = T * n2;
      return Q('A bag holds ' + cols.map(function(c, i){ return cnt[i] + ' ' + c; }).join(', ') + ' marbles. Two are drawn ' + (repl ? 'with' : 'without') + ' replacement. Find P(' + (same ? 'both ' + cols[0] : cols[0] + ' then ' + cols[1]) + ').',
        N('P =', num / den, frac(num, den), {tol:num / den * 0.002}), '<p>' + a + '/' + T + ' × ' + b2 + '/' + n2 + ' = ' + num + '/' + den + ' = ' + frac(num, den) + '.</p>');
    },
    function combi(r){
      var n = r.i(6, 15), k = r.i(2, 4);
      if (r.f() < 0.5) return Q('A committee of ' + k + ' is chosen from ' + n + ' students. How many different committees are possible?', N('Answer', nCr(n, k)), '<p>Không quan tâm thứ tự: ' + sup(n) + 'C' + sub(k) + ' = ' + n + '!/(' + k + '!(' + n + ' − ' + k + ')!) = ' + nCr(n, k) + '.</p>');
      return Q('In a race with ' + n + ' runners, in how many ways can the first ' + k + ' places be filled (in order)?', N('Answer', nPr(n, k)), '<p>Có thứ tự: ' + sup(n) + 'P' + sub(k) + ' = ' + Array.apply(null, Array(k)).map(function(_, i){ return n - i; }).join(' × ') + ' = ' + nPr(n, k) + '.</p>');
    },
    function union(r){
      var a = r.i(20, 70), b = r.i(20, 70), lo = Math.max(1, a + b - 99), ab = r.i(lo, Math.min(a, b) - 1), u = a + b - ab, f2 = function(x){ return (x / 100).toFixed(2); };
      if (r.f() < 0.6) return Q('P(A) = ' + f2(a) + ', P(B) = ' + f2(b) + ' and P(A ∩ B) = ' + f2(ab) + '. Find P(A ∪ B).', N('P =', u / 100, f2(u), {tol:1e-6}), '<p>P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = ' + f2(a) + ' + ' + f2(b) + ' − ' + f2(ab) + ' = ' + f2(u) + '.</p>');
      return Q('P(A) = ' + f2(a) + ', P(B) = ' + f2(b) + ' and P(A ∪ B) = ' + f2(u) + '. Find P(A ∩ B).', N('P =', ab / 100, f2(ab), {tol:1e-6}), '<p>P(A ∩ B) = P(A) + P(B) − P(A ∪ B) = ' + f2(a) + ' + ' + f2(b) + ' − ' + f2(u) + ' = ' + f2(ab) + '.</p>');
    },
    function ev(r){
      var faces = []; for (var i = 0; i < 6; i++) faces.push(r.i(1, 9)); faces.sort(byNum);
      var sum = faces.reduce(function(a, b){ return a + b; }, 0);
      return Q('A fair six-sided die has faces ' + faces.join(', ') + '. What is the expected value of a roll (2 decimal places if needed)?', N('E(X) =', sum / 6, frac(sum, 6), {tol:0.006}), '<p>E(X) = Σx·P(x) = (' + faces.join(' + ') + ')/6 = ' + sum + '/6 = ' + frac(sum, 6) + (sum % 6 ? ' ≈ ' + (sum / 6).toFixed(2) : '') + '.</p>');
    },
    function dice(r){
      var k = r.i(2, 12), kk = r.i(7, 11), t = r.pick([['the total is ' + k, function(a, b){ return a + b === k; }], ['the total is at least ' + kk, function(a, b){ return a + b >= kk; }], ['both dice show the same number', function(a, b){ return a === b; }], ['the product of the two numbers is even', function(a, b){ return (a * b) % 2 === 0; }]]);
      var c = 0; for (var a = 1; a <= 6; a++) for (var b = 1; b <= 6; b++) if (t[1](a, b)) c++;
      return Q('Two fair dice are thrown. Find the probability that ' + t[0] + '.', N('P =', c / 36, frac(c, 36), {tol:c / 36 * 0.002}), '<p>Có 36 kết quả đồng khả năng, trong đó ' + c + ' kết quả thỏa mãn: ' + c + '/36 = ' + frac(c, 36) + '.</p>');
    }
  ];

  var GENS = [null, G1, G2, G3, G4, G5, G6, G7, G8, G9, G10, G11, G12];
  var PLAN = {mid:{1:4, 2:4, 3:3, 4:4, 5:2, 6:3}, fin:{1:2, 2:2, 3:1, 4:2, 5:1, 6:1, 7:1, 8:2, 9:2, 10:2, 11:2, 12:2}};
  var COUNT = 15, cache = {};
  function ids(){ var out = []; ['mid', 'fin'].forEach(function(t){ for (var i = 1; i <= COUNT; i++) out.push(t + '-' + i); }); return out; }
  function get(id){
    if (cache[id]) return cache[id];
    var mm = /^(mid|fin)-(\d+)$/.exec(id); if (!mm || +mm[2] < 1 || +mm[2] > COUNT) return null;
    var r = Rng(hash('math1179|' + id)), plan = PLAN[mm[1]], qs = [];
    Object.keys(plan).map(Number).sort(byNum).forEach(function(ch){ r.sample(GENS[ch], plan[ch]).forEach(function(g){ var q = g(r); q.ch = ch; qs.push(q); }); });
    qs.forEach(function(q, i){ q.no = i + 1; q.part.id = id + '-q' + i; });
    return (cache[id] = {id:id, kind:mm[1], n:+mm[2], title:(mm[1] === 'mid' ? 'Đề giữa kỳ ' : 'Đề cuối kỳ ') + mm[2], chapters:Object.keys(plan).map(Number), qs:qs});
  }
  return {get:get, ids:ids, COUNT:COUNT, MINUTES:45, PLAN:PLAN};
})();
if (typeof module !== 'undefined') module.exports.EXAM = EXAM;
