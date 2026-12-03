/* ===== Exam UI: quiz-style attempt (one question per page), summary and review pages ===== */
var EXAMUI = (function(){
  var KEY = 'math1179-exams-v2', MARK = 1;
  var db = {};
  try { db = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { db = {}; }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) {} }
  function rec(id){ var r = db[id]; if (!r || typeof r !== 'object') r = db[id] = {cur:null, att:[]}; if (!Array.isArray(r.att)) r.att = []; return r; }
  var timer = null, curId = null, view = null;
  function $(s, root){ return (root || document).querySelector(s); }
  function $$(s, root){ return Array.prototype.slice.call((root || document).querySelectorAll(s)); }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pad(n){ return (n < 10 ? '0' : '') + n; }
  function hms(ms){ var s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 3600) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60); }
  function took(ms){ var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ' phút ' + (s % 60) + ' giây'; }
  function when(ts){ try { return new Date(ts).toLocaleString('vi-VN', {weekday:'long', day:'numeric', month:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit'}); } catch (e) { return new Date(ts).toString(); } }
  function f2(x){ return x.toFixed(2); }
  function filled(v){ return v != null && String(v).replace(/,/g, '').trim() !== ''; }
  function dur(ex){ return ex.minutes * 60000; }
  function left(ex, r){ return r.cur ? r.cur.start + dur(ex) - Date.now() : 0; }
  function maxMarks(ex){ return ex.qs.length * MARK; }
  function grade(ex, marks){ return marks / maxMarks(ex) * 100; }
  function best(r){ return r.att.length ? Math.max.apply(null, r.att.map(function(a){ return a.grade; })) : null; }
  function opt(p, o){ return p.html ? o : esc(o); }
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 9.2l1.6 1.6L11.5 8M7 15.2l1.6 1.6 2.9-2.8M13.5 9.5h4M13.5 15.5h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var FLAG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 14V2.5M3.5 3h8l-1.8 2.8L11.5 8.5h-8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  function chList(ex){ return ex.chapters.map(function(c){ return c + '. ' + CH[c - 1].title; }).join(', '); }
  function setTop(){ var t = $('.top'); if (t) document.documentElement.style.setProperty('--toph', t.offsetHeight + 'px'); }
  function score(q, v){ var res = checkPart(q.part, v); return {res:res, sc:res.ok === true ? 1 : (res.frac || 0)}; }

  /* ---------- list ---------- */
  function listHTML(){
    var h = '<header class="chhead"><p class="eyebrow">Kiểm tra thử · ' + EXAM.ids().length + ' đề</p><h2>Bài kiểm tra</h2><p class="vi">Mô phỏng hai bài Coursework của MATH1179, ưu tiên bài cuối kỳ</p>';
    h += '<p class="intro">Theo module handbook, môn có hai bài đánh giá, cả hai làm online trên Moodle: <b>Coursework 1</b> (40%) và <b>Coursework 2</b> (60%); qua môn khi tổng điểm từ 40 trở lên. Theo mô tả trên Moodle, <b>Coursework 2 có 25 câu, làm trong 1 giờ, chỉ được làm 1 lần</b>; được dùng Moodle, ghi chú và máy tính. Đề cuối kỳ thử ở đây gồm 25 câu phủ cả 12 chương và được làm khó hơn bộ đề Coursework 1 khoảng 20%, vì đề thật Coursework 1 khó hơn đề ôn tập cũ cỡ đó: khoảng 70% số câu là câu nhiều bước, trắc nghiệm có 5 phương án, phần lớn câu tính toán phải tự gõ đáp án, và trung bình chỉ có 2,4 phút cho mỗi câu. Bộ đề Coursework 1 (đã thi) vẫn để lại bên dưới để ôn phần 1. Dạng câu giống quiz trên Moodle: chọn một đáp án, chọn tất cả đáp án đúng, điền số và ghép cặp.</p></header>';
    Object.keys(EXAM.PLAN).forEach(function(k){
      var P = EXAM.PLAN[k], chs = Object.keys(P.chs).map(Number);
      h += '<section class="xsec"><h3>' + P.name + ' <span class="xw">' + P.weight + '%</span></h3><p class="muted">' + (k === 'cw1' ? 'Đã thi, dùng để ôn lại. Phạm vi: ' : 'Toàn bộ 12 chương: ') + chs.map(function(c){ return CH[c - 1].title; }).join(', ') + ' · ' + chs.reduce(function(s, c){ return s + P.chs[c]; }, 0) + ' câu · ' + P.minutes + ' phút</p><div class="xlist">';
      for (var i = 1; i <= P.count; i++){
        var id = k + '-' + i, r = db[id] && rec(id), st = 'Chưa làm', cls = '';
        if (r && r.cur){ var l = r.cur.start + P.minutes * 60000 - Date.now(); st = l > 0 ? 'Đang làm · còn ' + hms(l) : 'Hết giờ, mở để nộp'; cls = ' run'; }
        else if (r && r.att.length){ var b = best(r); st = 'Cao nhất ' + f2(b) + ' / 100'; cls = b >= 40 ? ' pass' : ' low'; }
        h += '<a class="xrow" href="#' + id + '"><span class="xico">' + ICON + '</span><span class="xname">' + P.short + ' · Đề ' + i + '</span><span class="xstat' + cls + '">' + st + '</span></a>';
      }
      h += '</div></section>';
    });
    return h;
  }
  function head(ex, sub){ return '<header class="chhead"><p class="eyebrow"><a href="#exams">Bài kiểm tra</a> › ' + ex.title + (sub ? ' › ' + sub : '') + '</p><h2>' + ex.title + (sub ? ': ' + sub : '') + '</h2></header>'; }
  function startHTML(ex, r){
    var cw1 = ex.kind === 'cw1';
    var h = head(ex) + '<div class="xinfo"><p>Bài thử mô phỏng ' + ex.plan.name + ' (' + ex.plan.weight + '% điểm học phần). Phạm vi: ' + chList(ex) + '.</p><p>Gồm ' + ex.qs.length + ' câu, mỗi câu 1 điểm; câu ghép cặp được tính điểm từng phần. Điểm quy về thang 100, đạt từ 40.</p>' + (cw1 ? '<p>Như đề thật, bạn được dùng workbook, ghi chú và máy tính cầm tay.</p>' : '<p>Như đề thật: 1 giờ cho 25 câu, được dùng Moodle, ghi chú và máy tính. Đề thật chỉ cho làm 1 lần, nên hãy coi lần làm đầu tiên của mỗi đề là lần tính điểm và chỉ bấm bắt đầu khi đã có đủ 1 giờ liền.</p><p>Nhịp gợi ý: khoảng 2 phút 20 giây một câu. Câu nào quá 4 phút thì đánh dấu (Flag) rồi làm câu khác, cuối giờ mới quay lại.</p>') + '<p><b>Giới hạn thời gian:</b> ' + (ex.minutes / 60) + ' giờ</p><p><b>Cách tính điểm:</b> Điểm cao nhất</p></div>';
    if (r.att.length){
      h += '<h3 class="xh3">Tóm tắt các lần làm trước</h3><div class="scroll"><table class="xtable"><thead><tr><th>Lần</th><th>Trạng thái</th><th>Điểm / ' + f2(maxMarks(ex)) + '</th><th>Điểm / 100.00</th><th>Xem lại</th></tr></thead><tbody>';
      r.att.forEach(function(a, i){ h += '<tr><td>' + (i + 1) + '</td><td>Đã hoàn thành<br><span class="muted">Nộp lúc ' + when(a.end) + (a.auto ? ' (tự nộp khi hết giờ)' : '') + '</span></td><td class="num">' + f2(a.marks) + '</td><td class="num">' + f2(a.grade) + '</td><td><button type="button" class="linkbtn" data-x="review" data-i="' + i + '">Xem lại</button></td></tr>'; });
      h += '</tbody></table></div><p class="xbest">Điểm cao nhất của bạn: <b>' + f2(best(r)) + ' / 100.00</b></p>';
    }
    h += '<div class="xgo"><button type="button" class="btn primary" data-x="start">' + (r.cur ? 'Tiếp tục làm bài' : r.att.length ? 'Làm lại bài kiểm tra' : 'Bắt đầu làm bài') + '</button>' + (r.cur ? '<span class="muted">Còn <b class="xclock">' + hms(left(ex, r)) + '</b></span>' : '<span class="muted">Đồng hồ bắt đầu chạy khi bạn bấm nút.</span>') + '</div>';
    return h;
  }

  /* ---------- question rendering ---------- */
  function fieldHTML(q, i, v, lock){
    var p = q.part, dis = lock ? ' disabled' : '';
    if (p.t === 'choice' || p.t === 'tf'){
      var opts = p.t === 'tf' ? [['T', 'True'], ['F', 'False']] : p.opts.map(function(o, j){ return [String(j), o]; });
      return '<fieldset class="xchoice"><legend>Chọn một:</legend>' + opts.map(function(o, j){
        var on = v === o[0], mark = lock ? (o[0] === String(p.a) ? ' right' : on ? ' wrong' : '') : '';
        return '<label class="xradio' + (on ? ' on' : '') + mark + '"><input type="radio" name="xr-' + i + '" value="' + o[0] + '" data-qi="' + i + '"' + (on ? ' checked' : '') + dis + '><span class="xl">' + 'abcdefgh'[j] + '.</span><span>' + (p.t === 'tf' ? o[1] : opt(p, o[1])) + '</span></label>';
      }).join('') + '</fieldset>';
    }
    if (p.t === 'multi'){
      var sel = String(v || '').split(',');
      return '<fieldset class="xchoice"><legend>Chọn một hoặc nhiều:</legend>' + p.opts.map(function(o, j){
        var on = sel.indexOf(String(j)) >= 0, right = p.a.indexOf(j) >= 0, mark = lock ? (right ? ' right' : on ? ' wrong' : '') : '';
        return '<label class="xradio' + (on ? ' on' : '') + mark + '"><input type="checkbox" value="' + j + '" data-qi="' + i + '"' + (on ? ' checked' : '') + dis + '><span class="xl">' + 'abcdefgh'[j] + '.</span><span>' + opt(p, o) + '</span></label>';
      }).join('') + '</fieldset>';
    }
    if (p.t === 'match'){
      var got = String(v || '').split(',');
      return '<div class="xmatch">' + p.items.map(function(it, k){
        var cur = got[k] != null ? got[k] : '', ok = lock ? (cur === String(p.a[k]) ? ' right' : ' wrong') : '';
        return '<div class="xmrow' + ok + '"><span class="xmitem">' + esc(it) + '</span><select class="xsel" data-qi="' + i + '" data-k="' + k + '" aria-label="' + esc(it) + '"' + dis + '><option value="">Chọn…</option>' + p.choices.map(function(c, j){ return '<option value="' + j + '"' + (cur === String(j) ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>' + (lock && cur !== String(p.a[k]) ? '<span class="xmfix">Đúng: ' + esc(p.choices[p.a[k]]) + '</span>' : '') + '</div>';
      }).join('') + '</div>';
    }
    return '<div class="xansrow"><label class="xlab" for="xa-' + i + '">' + (p.l === 'Answer' ? 'Trả lời:' : esc(p.l)) + '</label><input class="xans" id="xa-' + i + '" data-qi="' + i + '" autocomplete="off" spellcheck="false" value="' + esc(v || '') + '" placeholder="' + esc(p.ph || '') + '"' + dis + '></div>';
  }
  function correctText(p){
    if (p.t === 'choice') return opt(p, p.opts[+p.a]);
    if (p.t === 'tf') return p.a === 'T' ? 'True' : 'False';
    if (p.t === 'multi') return p.a.map(function(j){ return opt(p, p.opts[j]); }).join('; ');
    if (p.t === 'match') return p.items.map(function(it, k){ return esc(it) + ' → ' + esc(p.choices[p.a[k]]); }).join('; ');
    return esc(p.s);
  }
  function qBlock(ex, q, i, v, o){
    o = o || {};
    var cls = 'xq', info;
    if (o.review){
      var st = o.sc === 1 ? 'correct' : o.sc > 0 ? 'partial' : filled(v) ? 'incorrect' : 'notans';
      cls += ' ' + st;
      info = '<p class="xst">' + {correct:'Đúng', partial:'Đúng một phần', incorrect:'Sai', notans:'Chưa trả lời'}[st] + '</p><p>Đạt ' + f2(o.sc * MARK) + ' trên ' + f2(MARK) + '</p><p class="xtopic">Ch. ' + q.ch + ' · ' + CH[q.ch - 1].title + '</p>';
    } else info = '<p class="xst">' + (filled(v) ? 'Đã lưu câu trả lời' : 'Chưa trả lời') + '</p><p>Điểm tối đa ' + f2(MARK) + '</p><button type="button" class="xflag" data-flag="' + i + '" aria-pressed="' + !!o.flag + '">' + FLAG + '<span>' + (o.flag ? 'Bỏ đánh dấu' : 'Đánh dấu câu') + '</span></button>';
    var h = '<section class="' + cls + '" id="xq-' + i + '" data-qi="' + i + '"><div class="xqinfo"><h3>Câu <b>' + (i + 1) + '</b></h3>' + info + '</div>';
    h += '<div class="xqbody"><div class="xform"><div class="xqtext"><p>' + q.p + '</p>' + (q.fig || '') + '</div>' + fieldHTML(q, i, v, o.review) + '</div>';
    if (o.review) h += '<div class="xfb"><p>Đáp án đúng là: <b>' + correctText(q.part) + '</b></p>' + (o.res.msg && filled(v) && o.res.ok !== true ? '<p class="xnote">Ghi chú: ' + esc(o.res.msg) + '</p>' : '') + '<div class="xsol"><b>Lời giải.</b> ' + q.sol + '</div></div>';
    return h + '</div></section>';
  }
  function navHTML(ex, a, review, page){
    var h = '<aside class="xnav" aria-label="Điều hướng bài làm"><div class="xnavh">Điều hướng bài làm</div>';
    if (!review) h += '<div class="xclockbox">Thời gian còn lại <b class="xclock">' + hms(a.start + dur(ex) - Date.now()) + '</b></div>';
    h += '<div class="xgrid">' + ex.qs.map(function(q, i){
      var c = 'xbox';
      if (review){ var s = a.sc[i]; c += s === 1 ? ' correct' : s > 0 ? ' partial' : filled(a.ans[i]) ? ' incorrect' : ' notans'; }
      else { if (filled(a.ans[i])) c += ' ans'; if (a.flags && a.flags[i]) c += ' flag'; if (i === page) c += ' cur'; }
      return '<button type="button" class="' + c + '" data-goto="' + i + '" aria-label="Câu ' + (i + 1) + '"' + (i === page ? ' aria-current="step"' : '') + '>' + (i + 1) + '</button>';
    }).join('') + '</div>';
    h += review ? '<button type="button" class="xfinish" data-x="back">Hoàn tất xem lại</button>' : '<button type="button" class="xfinish" data-x="summary">Kết thúc bài làm…</button>';
    return h + '</aside>';
  }
  function attemptHTML(ex, r, page){
    var a = r.cur, n = ex.qs.length, q = ex.qs[page];
    var h = '<div class="xatt"><div class="xmain">' + head(ex) + qBlock(ex, q, page, a.ans[page], {flag:a.flags && a.flags[page]});
    h += '<div class="xpager">' + (page > 0 ? '<button type="button" class="btn" data-goto="' + (page - 1) + '">Trang trước</button>' : '<span></span>') + (page < n - 1 ? '<button type="button" class="btn primary" data-goto="' + (page + 1) + '">Trang sau</button>' : '<button type="button" class="btn primary" data-x="summary">Kết thúc bài làm…</button>') + '</div>';
    return h + '</div>' + navHTML(ex, a, false, page) + '</div>';
  }
  function summaryHTML(ex, r){
    var a = r.cur, miss = ex.qs.filter(function(q, i){ return !filled(a.ans[i]); }).length;
    var h = head(ex, 'Tóm tắt bài làm') + '<div class="scroll"><table class="xtable"><thead><tr><th>Câu</th><th>Trạng thái</th></tr></thead><tbody>';
    ex.qs.forEach(function(q, i){ h += '<tr><td><button type="button" class="linkbtn" data-goto="' + i + '">' + (i + 1) + '</button>' + (a.flags && a.flags[i] ? ' <span class="xflagmini">' + FLAG + '</span>' : '') + '</td><td>' + (filled(a.ans[i]) ? 'Đã lưu câu trả lời' : '<span class="xmiss">Chưa trả lời</span>') + '</td></tr>'; });
    h += '</tbody></table></div><div class="xsumact"><button type="button" class="btn" data-x="resume">Quay lại bài làm</button><p class="muted">Thời gian còn lại <b class="xclock">' + hms(left(ex, r)) + '</b>. Hết giờ bài sẽ tự nộp.</p><button type="button" class="btn primary" data-x="submitask">Nộp bài và kết thúc</button></div>';
    h += '<div class="xconfirm" id="xconfirm" hidden role="alertdialog" aria-labelledby="xconfirm-t"><p id="xconfirm-t"><b>Xác nhận nộp bài</b></p><p>Sau khi nộp, bạn không thể sửa câu trả lời của lần làm này.' + (miss ? ' Bạn còn <b>' + miss + '</b> câu chưa trả lời.' : '') + '</p><div class="xsumact"><button type="button" class="btn" data-x="cancel">Hủy</button><button type="button" class="btn primary" data-x="submit">Nộp bài và kết thúc</button></div></div>';
    return h;
  }
  function reviewHTML(ex, r, idx){
    var a = r.att[idx]; if (!a) return startHTML(ex, r);
    var rs = ex.qs.map(function(q, i){ return score(q, a.ans[i]); }), right = a.sc.filter(function(s){ return s === 1; }).length;
    var h = '<div class="xatt"><div class="xmain">' + head(ex, 'Xem lại lần ' + (idx + 1));
    h += '<div class="scroll"><table class="xtable xsumm"><tbody><tr><th>Bắt đầu lúc</th><td>' + when(a.start) + '</td></tr><tr><th>Trạng thái</th><td>Đã hoàn thành' + (a.auto ? ' (tự nộp khi hết giờ)' : '') + '</td></tr><tr><th>Hoàn thành lúc</th><td>' + when(a.end) + '</td></tr><tr><th>Thời gian làm</th><td>' + took(a.end - a.start) + '</td></tr><tr><th>Điểm</th><td>' + f2(a.marks) + ' / ' + f2(maxMarks(ex)) + ' (' + right + ' câu đúng hoàn toàn)</td></tr><tr><th>Điểm quy đổi</th><td><b>' + f2(a.grade) + '</b> trên 100.00 · ' + (a.grade >= 40 ? '<span class="xokmini">Đạt mốc 40</span>' : '<span class="xmiss">Chưa đạt mốc 40</span>') + '</td></tr></tbody></table></div>';
    var by = {}; ex.qs.forEach(function(q, i){ by[q.ch] = by[q.ch] || [0, 0]; by[q.ch][1] += MARK; by[q.ch][0] += a.sc[i] * MARK; });
    h += '<h3 class="xh3">Kết quả theo chương</h3><div class="scroll"><table class="xtable"><thead><tr><th>Chương</th><th>Điểm</th><th></th></tr></thead><tbody>' + Object.keys(by).map(function(ch){ var v = by[ch]; return '<tr><td>' + ch + '. ' + CH[ch - 1].title + '</td><td class="num">' + f2(v[0]) + ' / ' + f2(v[1]) + '</td><td>' + (v[0] < v[1] ? '<a href="#ch' + ch + '">Ôn lại chương</a>' : '<span class="xokmini">Đạt hết</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    h += ex.qs.map(function(q, i){ return qBlock(ex, q, i, a.ans[i], {review:true, res:rs[i].res, sc:a.sc[i]}); }).join('');
    var all = EXAM.ids(), nx = all[all.indexOf(ex.id) + 1];
    h += '<div class="xend"><button type="button" class="btn" data-x="back">Hoàn tất xem lại</button>' + (nx ? '<a class="btn primary" href="#' + nx + '">' + EXAM.get(nx).title + ' →</a>' : '') + '</div></div>' + navHTML(ex, a, true) + '</div>';
    return h;
  }

  /* ---------- state changes ---------- */
  function submit(auto){
    var ex = EXAM.get(curId), r = rec(curId), a = r.cur; if (!a) return;
    var sc = ex.qs.map(function(q, i){ return score(q, a.ans[i]).sc; }), marks = sc.reduce(function(s, x){ return s + x * MARK; }, 0);
    r.att.push({start:a.start, end:auto ? Math.min(Date.now(), a.start + dur(ex)) : Date.now(), ans:a.ans, sc:sc, marks:marks, grade:grade(ex, marks), auto:!!auto});
    r.cur = null; save();
    view = {mode:'review', idx:r.att.length - 1};
    draw(true);
  }
  function stop(){ if (timer){ clearInterval(timer); timer = null; } }
  function tick(){
    if (!curId) return stop();
    var ex = EXAM.get(curId), r = rec(curId); if (!r.cur) return stop();
    var l = left(ex, r);
    $$('.xclock').forEach(function(el){ el.textContent = hms(l); el.classList.toggle('low', l < 5 * 60000); });
    $$('.xclockbox').forEach(function(el){ el.classList.toggle('low', l < 5 * 60000); });
    if (l <= 0) submit(true);
  }
  function draw(scroll){
    var main = $('#main'); stop(); setTop();
    if (!curId){ main.innerHTML = listHTML(); return; }
    var ex = EXAM.get(curId), r = rec(curId);
    if (r.cur && left(ex, r) <= 0 && !(view && view.mode === 'review')){ submit(true); return; }
    if (view && view.mode === 'review') main.innerHTML = reviewHTML(ex, r, view.idx);
    else if (r.cur && view && view.mode === 'summary') main.innerHTML = summaryHTML(ex, r);
    else if (r.cur && view && view.mode === 'attempt') main.innerHTML = attemptHTML(ex, r, view.page || 0);
    else main.innerHTML = startHTML(ex, r);
    if (r.cur){ timer = setInterval(tick, 1000); tick(); }
    if (scroll) window.scrollTo(0, 0);
  }
  function render(h){ stop(); view = null; curId = h === 'exams' ? null : h; if (curId && !EXAM.get(curId)) curId = null; draw(false); }
  function statusUpdate(i){
    var r = rec(curId); if (!r.cur) return;
    var v = r.cur.ans[i], q = $('#xq-' + i), box = $('.xbox[data-goto="' + i + '"]');
    if (q) $('.xst', q).textContent = filled(v) ? 'Đã lưu câu trả lời' : 'Chưa trả lời';
    if (box) box.classList.toggle('ans', filled(v));
  }

  /* ---------- events (scoped to the exam pages) ---------- */
  document.addEventListener('click', function(e){
    if (!e.target.closest || !e.target.closest('#main') || curId == null) return;
    var b = e.target.closest('[data-x],[data-goto],[data-flag]'); if (!b) return;
    var r = rec(curId), x = b.dataset.x;
    if (b.dataset.goto != null){
      var gi = +b.dataset.goto;
      if (view && view.mode === 'review'){ var el = $('#xq-' + gi); if (el) el.scrollIntoView({block:'start'}); return; }
      view = {mode:'attempt', page:gi}; draw(true); return;
    }
    if (b.dataset.flag != null && r.cur){ var fi = +b.dataset.flag; r.cur.flags = r.cur.flags || {}; r.cur.flags[fi] = !r.cur.flags[fi]; save(); b.setAttribute('aria-pressed', r.cur.flags[fi]); $('span', b).textContent = r.cur.flags[fi] ? 'Bỏ đánh dấu' : 'Đánh dấu câu'; var bx = $('.xbox[data-goto="' + fi + '"]'); if (bx) bx.classList.toggle('flag', r.cur.flags[fi]); return; }
    if (x === 'start'){ if (!r.cur){ r.cur = {start:Date.now(), ans:{}, flags:{}}; save(); } view = {mode:'attempt', page:0}; draw(true); }
    else if (x === 'summary'){ view = {mode:'summary'}; draw(true); }
    else if (x === 'resume'){ view = {mode:'attempt', page:0}; draw(true); }
    else if (x === 'submitask'){ var c = $('#xconfirm'); c.hidden = false; $('[data-x="submit"]', c).focus(); }
    else if (x === 'cancel'){ $('#xconfirm').hidden = true; }
    else if (x === 'submit'){ submit(false); }
    else if (x === 'review'){ view = {mode:'review', idx:+b.dataset.i}; draw(true); }
    else if (x === 'back'){ view = null; draw(true); }
  });
  function onAnswer(e){
    var t = e.target; if (!t.closest || !t.closest('#main .xq') || curId == null || t.disabled) return;
    if (!t.matches('input.xans, input[type="radio"][data-qi], input[type="checkbox"][data-qi], select.xsel')) return;
    var r = rec(curId); if (!r.cur) return;
    var i = +t.dataset.qi, q = t.closest('.xq'), v;
    if (t.type === 'checkbox') v = $$('input[type="checkbox"]', q).filter(function(c){ return c.checked; }).map(function(c){ return c.value; }).join(',');
    else if (t.tagName === 'SELECT') v = $$('select.xsel', q).map(function(s){ return s.value; }).join(',');
    else v = t.value;
    r.cur.ans[i] = v; save(); statusUpdate(i);
    if (t.type === 'radio' || t.type === 'checkbox') $$('.xradio', q).forEach(function(l){ l.classList.toggle('on', $('input', l).checked); });
  }
  document.addEventListener('input', onAnswer);
  document.addEventListener('change', onAnswer);
  window.addEventListener('resize', setTop);
  return {render:render, leave:function(){ stop(); curId = null; view = null; }, isRoute:function(h){ return /^exams$|^(cw1|final)-\d+$/.test(h); }};
})();
