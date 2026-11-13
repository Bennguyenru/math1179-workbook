/* ===== Exam UI: Moodle-quiz style attempt, summary and review pages ===== */
var EXAMUI = (function(){
  var KEY = 'math1179-exams-v1', DUR = EXAM.MINUTES * 60000, MARK = 0.5;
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
  function filled(v){ return v != null && String(v).trim() !== ''; }
  function best(r){ return r.att.length ? Math.max.apply(null, r.att.map(function(a){ return a.score; })) : null; }
  function left(r){ return r.cur ? r.cur.start + DUR - Date.now() : 0; }
  var ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 9.2l1.6 1.6L11.5 8M7 15.2l1.6 1.6 2.9-2.8M13.5 9.5h4M13.5 15.5h4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var FLAG = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 14V2.5M3.5 3h8l-1.8 2.8L11.5 8.5h-8" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>';
  function chList(ex){ return ex.chapters.map(function(c){ return c + '. ' + CH[c - 1].title; }).join(', '); }
  function optText(p, v){ if (p.t === 'choice') return p.opts[+v] != null ? p.opts[+v] : ''; if (p.t === 'tf') return v === 'T' ? 'True' : v === 'F' ? 'False' : ''; return v; }
  function setTop(){ var t = $('.top'); if (t) document.documentElement.style.setProperty('--toph', t.offsetHeight + 'px'); }

  /* ---------- pages ---------- */
  function listHTML(){
    var h = '<header class="chhead"><p class="eyebrow">Kiểm tra thử · ' + EXAM.ids().length + ' đề</p><h2>Bài kiểm tra</h2><p class="vi">20 câu · 45 phút · tự chấm điểm</p>';
    h += '<p class="intro">Mỗi đề có 20 câu, mỗi câu 0.50 điểm, tổng 10 điểm. Đồng hồ 45 phút chạy từ lúc bấm Bắt đầu và vẫn chạy khi bạn rời trang; hết giờ bài tự nộp. Nộp xong bạn xem ngay điểm, đáp án đúng và lời giải từng câu. Kiến thức tương đương workbook; mỗi đề cố định, ai mở cũng thấy cùng một bộ câu hỏi.</p></header>';
    [['mid', 'Giữa kỳ', 'Chương 1 đến 6: Sets, Numbers, Algebra, Logic, Functions, Trigonometry'], ['fin', 'Cuối kỳ', 'Toàn bộ 12 chương của workbook']].forEach(function(s){
      h += '<section class="xsec"><h3>' + s[1] + '</h3><p class="muted">' + s[2] + '</p><div class="xlist">';
      for (var i = 1; i <= EXAM.COUNT; i++){
        var id = s[0] + '-' + i, r = db[id] && rec(id), st = 'Chưa làm', cls = '';
        if (r && r.cur){ var l = left(r); st = l > 0 ? 'Đang làm · còn ' + hms(l).replace(/^0:/, '') : 'Hết giờ, mở để nộp'; cls = ' run'; }
        else if (r && r.att.length){ var b = best(r); st = 'Cao nhất ' + f2(b) + ' / 10'; cls = b >= 5 ? ' pass' : ' low'; }
        h += '<a class="xrow" href="#' + id + '"><span class="xico">' + ICON + '</span><span class="xname">' + (s[0] === 'mid' ? 'Đề giữa kỳ ' : 'Đề cuối kỳ ') + i + '</span><span class="xstat' + cls + '">' + st + '</span></a>';
      }
      h += '</div></section>';
    });
    return h;
  }
  function head(ex, sub){ return '<header class="chhead"><p class="eyebrow"><a href="#exams">Bài kiểm tra</a> › ' + ex.title + (sub ? ' › ' + sub : '') + '</p><h2>' + ex.title + (sub ? ': ' + sub : '') + '</h2></header>'; }
  function startHTML(ex, r){
    var h = head(ex) + '<div class="xinfo"><p>Phạm vi: ' + chList(ex) + '.</p><p>Gồm 20 câu, mỗi câu 0.50 điểm.</p><p><b>Giới hạn thời gian:</b> 45 phút</p><p><b>Cách tính điểm:</b> Điểm cao nhất</p></div>';
    if (r.att.length){
      h += '<h3 class="xh3">Tóm tắt các lần làm trước</h3><div class="scroll"><table class="xtable"><thead><tr><th>Lần</th><th>Trạng thái</th><th>Điểm / 10.00</th><th>Xem lại</th></tr></thead><tbody>';
      r.att.forEach(function(a, i){ h += '<tr><td>' + (i + 1) + '</td><td>Đã hoàn thành<br><span class="muted">Nộp lúc ' + when(a.end) + (a.auto ? ' (tự nộp khi hết giờ)' : '') + '</span></td><td class="num">' + f2(a.score) + '</td><td><button type="button" class="linkbtn" data-x="review" data-i="' + i + '">Xem lại</button></td></tr>'; });
      h += '</tbody></table></div><p class="xbest">Điểm cao nhất của bạn: <b>' + f2(best(r)) + ' / 10.00</b></p>';
    }
    h += '<div class="xgo"><button type="button" class="btn primary" data-x="start">' + (r.cur ? 'Tiếp tục làm bài' : r.att.length ? 'Làm lại bài kiểm tra' : 'Bắt đầu làm bài') + '</button>' + (r.cur ? '<span class="muted">Còn <b class="xclock">' + hms(left(r)) + '</b></span>' : '<span class="muted">Đồng hồ bắt đầu chạy khi bạn bấm nút.</span>') + '</div>';
    return h;
  }
  function fieldHTML(q, i, v, lock){
    var p = q.part, dis = lock ? ' disabled' : '';
    if (p.t === 'choice' || p.t === 'tf'){
      var opts = p.t === 'tf' ? [['T', 'True'], ['F', 'False']] : p.opts.map(function(o, j){ return [String(j), o]; });
      return '<fieldset class="xchoice"><legend>Chọn một:</legend>' + opts.map(function(o, j){
        var on = v === o[0], mark = lock ? (o[0] === p.a ? ' right' : on ? ' wrong' : '') : '';
        return '<label class="xradio' + (on ? ' on' : '') + mark + '"><input type="radio" name="xr-' + i + '" value="' + o[0] + '" data-qi="' + i + '"' + (on ? ' checked' : '') + dis + '><span class="xl">' + 'abcd'[j] + '.</span><span>' + esc(o[1]) + '</span></label>';
      }).join('') + '</fieldset>';
    }
    var wide = /matrix|pairs|pts|fn|formula|logic|set|roots|vec/.test(p.t) ? ' wide' : '';
    return '<div class="xansrow"><label class="xlab" for="xa-' + i + '">' + (p.l === 'Answer' ? 'Trả lời:' : esc(p.l)) + '</label><input class="xans' + wide + '" id="xa-' + i + '" data-qi="' + i + '" autocomplete="off" spellcheck="false" value="' + esc(v || '') + '" placeholder="' + esc(p.ph || '') + '"' + dis + '></div>';
  }
  function qBlock(ex, q, i, v, opt){
    opt = opt || {};
    var cls = 'xq', info;
    if (opt.review){
      var st = opt.res.ok === true ? 'correct' : filled(v) ? 'incorrect' : 'notans';
      cls += ' ' + st;
      info = '<p class="xst">' + {correct:'Đúng', incorrect:'Sai', notans:'Chưa trả lời'}[st] + '</p><p>Đạt ' + f2(opt.res.ok === true ? MARK : 0) + ' trên ' + f2(MARK) + '</p>';
    } else info = '<p class="xst">' + (filled(v) ? 'Đã lưu câu trả lời' : 'Chưa trả lời') + '</p><p>Điểm tối đa ' + f2(MARK) + '</p><button type="button" class="xflag" data-flag="' + i + '" aria-pressed="' + !!opt.flag + '">' + FLAG + '<span>' + (opt.flag ? 'Bỏ đánh dấu' : 'Đánh dấu') + '</span></button>';
    var h = '<section class="' + cls + '" id="xq-' + i + '" data-qi="' + i + '"><div class="xqinfo"><h3>Câu <b>' + (i + 1) + '</b></h3>' + info + '<p class="xtopic">Ch. ' + q.ch + ' · ' + CH[q.ch - 1].title + '</p></div>';
    h += '<div class="xqbody"><div class="xform"><div class="xqtext"><p>' + q.p + '</p>' + (q.fig || '') + '</div>' + fieldHTML(q, i, v, opt.review) + '</div>';
    if (opt.review){
      var p = q.part;
      h += '<div class="xfb"><p>Đáp án đúng là: <b>' + esc(p.t === 'choice' ? p.opts[+p.a] : p.t === 'tf' ? (p.a === 'T' ? 'True' : 'False') : p.s) + '</b></p>' + (opt.res.msg && filled(v) && opt.res.ok !== true ? '<p class="xnote">Ghi chú: ' + esc(opt.res.msg) + '</p>' : '') + '<div class="xsol"><b>Lời giải.</b> ' + q.sol + '</div></div>';
    }
    return h + '</div></section>';
  }
  function navHTML(ex, a, review){
    var h = '<aside class="xnav" aria-label="Điều hướng bài làm"><div class="xnavh">Điều hướng bài làm</div>';
    if (!review) h += '<div class="xclockbox">Thời gian còn lại <b class="xclock">' + hms(a.start + DUR - Date.now()) + '</b></div>';
    h += '<div class="xgrid">' + ex.qs.map(function(q, i){
      var c = 'xbox';
      if (review) c += a.ok[i] ? ' correct' : filled(a.ans[i]) ? ' incorrect' : ' notans';
      else { if (filled(a.ans[i])) c += ' ans'; if (a.flags && a.flags[i]) c += ' flag'; }
      return '<button type="button" class="' + c + '" data-goto="' + i + '" aria-label="Câu ' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('') + '</div>';
    h += review ? '<button type="button" class="xfinish" data-x="back">Hoàn tất xem lại</button>' : '<button type="button" class="xfinish" data-x="summary">Kết thúc bài làm…</button>';
    return h + '</aside>';
  }
  function attemptHTML(ex, r){
    var a = r.cur, h = '<div class="xatt"><div class="xmain">' + head(ex);
    h += ex.qs.map(function(q, i){ return qBlock(ex, q, i, a.ans[i], {flag:a.flags && a.flags[i]}); }).join('');
    h += '<div class="xend"><button type="button" class="btn primary" data-x="summary">Kết thúc bài làm…</button></div></div>' + navHTML(ex, a, false) + '</div>';
    return h;
  }
  function summaryHTML(ex, r){
    var a = r.cur, miss = ex.qs.filter(function(q, i){ return !filled(a.ans[i]); }).length;
    var h = head(ex, 'Tóm tắt bài làm') + '<div class="scroll"><table class="xtable"><thead><tr><th>Câu</th><th>Trạng thái</th></tr></thead><tbody>';
    ex.qs.forEach(function(q, i){ h += '<tr><td><button type="button" class="linkbtn" data-goto="' + i + '">' + (i + 1) + '</button>' + (a.flags && a.flags[i] ? ' <span class="xflagmini">' + FLAG + '</span>' : '') + '</td><td>' + (filled(a.ans[i]) ? 'Đã lưu câu trả lời' : '<span class="xmiss">Chưa trả lời</span>') + '</td></tr>'; });
    h += '</tbody></table></div><div class="xsumact"><button type="button" class="btn" data-x="resume">Quay lại bài làm</button><p class="muted">Thời gian còn lại <b class="xclock">' + hms(left(r)) + '</b>. Hết giờ bài sẽ tự nộp.</p><button type="button" class="btn primary" data-x="submitask">Nộp bài và kết thúc</button></div>';
    h += '<div class="xconfirm" id="xconfirm" hidden role="alertdialog" aria-labelledby="xconfirm-t"><p id="xconfirm-t"><b>Xác nhận nộp bài</b></p><p>Sau khi nộp, bạn không thể sửa câu trả lời của lần làm này.' + (miss ? ' Bạn còn <b>' + miss + '</b> câu chưa trả lời.' : '') + '</p><div class="xsumact"><button type="button" class="btn" data-x="cancel">Hủy</button><button type="button" class="btn primary" data-x="submit">Nộp bài và kết thúc</button></div></div>';
    return h;
  }
  function reviewHTML(ex, r, idx){
    var a = r.att[idx]; if (!a) return startHTML(ex, r);
    var res = ex.qs.map(function(q, i){ return checkPart(q.part, a.ans[i]); }), c = a.ok.filter(Boolean).length;
    var h = '<div class="xatt"><div class="xmain">' + head(ex, 'Xem lại lần ' + (idx + 1));
    h += '<div class="scroll"><table class="xtable xsumm"><tbody><tr><th>Bắt đầu lúc</th><td>' + when(a.start) + '</td></tr><tr><th>Trạng thái</th><td>Đã hoàn thành' + (a.auto ? ' (tự nộp khi hết giờ)' : '') + '</td></tr><tr><th>Hoàn thành lúc</th><td>' + when(a.end) + '</td></tr><tr><th>Thời gian làm</th><td>' + took(a.end - a.start) + '</td></tr><tr><th>Số câu đúng</th><td>' + c + ' / 20</td></tr><tr><th>Điểm</th><td><b>' + f2(a.score) + '</b> trên 10.00 (<b>' + Math.round(a.score * 10) + '%</b>)</td></tr></tbody></table></div>';
    var by = {}; ex.qs.forEach(function(q, i){ by[q.ch] = by[q.ch] || [0, 0]; by[q.ch][1]++; if (a.ok[i]) by[q.ch][0]++; });
    h += '<h3 class="xh3">Kết quả theo chương</h3><div class="scroll"><table class="xtable"><thead><tr><th>Chương</th><th>Đúng</th><th></th></tr></thead><tbody>' + Object.keys(by).map(function(ch){ var v = by[ch]; return '<tr><td>' + ch + '. ' + CH[ch - 1].title + '</td><td class="num">' + v[0] + ' / ' + v[1] + '</td><td>' + (v[0] < v[1] ? '<a href="#ch' + ch + '">Ôn lại chương</a>' : '<span class="xokmini">Đạt hết</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>';
    h += ex.qs.map(function(q, i){ return qBlock(ex, q, i, a.ans[i], {review:true, res:res[i]}); }).join('');
    var all = EXAM.ids(), nx = all[all.indexOf(ex.id) + 1];
    h += '<div class="xend"><button type="button" class="btn" data-x="back">Hoàn tất xem lại</button>' + (nx ? '<a class="btn primary" href="#' + nx + '">' + EXAM.get(nx).title + ' →</a>' : '') + '</div></div>' + navHTML(ex, a, true) + '</div>';
    return h;
  }

  /* ---------- state changes ---------- */
  function submit(auto){
    var ex = EXAM.get(curId), r = rec(curId), a = r.cur; if (!a) return;
    var ok = ex.qs.map(function(q, i){ return checkPart(q.part, a.ans[i]).ok === true; });
    r.att.push({start:a.start, end:auto ? Math.min(Date.now(), a.start + DUR) : Date.now(), ans:a.ans, ok:ok, score:ok.filter(Boolean).length * MARK, auto:!!auto});
    r.cur = null; save();
    view = {mode:'review', idx:r.att.length - 1};
    draw(true);
  }
  function tick(){
    if (!curId) return stop();
    var r = rec(curId); if (!r.cur) return stop();
    var l = left(r);
    $$('.xclock').forEach(function(el){ el.textContent = hms(l); });
    $$('.xclockbox, .xclock').forEach(function(el){ el.classList.toggle('low', l < 5 * 60000); });
    if (l <= 0) submit(true);
  }
  function stop(){ if (timer){ clearInterval(timer); timer = null; } }
  function draw(scroll){
    var main = $('#main'); stop(); setTop();
    if (!curId){ main.innerHTML = listHTML(); return; }
    var ex = EXAM.get(curId), r = rec(curId);
    if (r.cur && left(r) <= 0 && !(view && view.mode === 'review')){ submit(true); return; }
    if (view && view.mode === 'review') main.innerHTML = reviewHTML(ex, r, view.idx);
    else if (r.cur && view && view.mode === 'summary') main.innerHTML = summaryHTML(ex, r);
    else if (r.cur && view && view.mode === 'attempt') main.innerHTML = attemptHTML(ex, r);
    else main.innerHTML = startHTML(ex, r);
    if (r.cur){ timer = setInterval(tick, 1000); tick(); }
    if (scroll) window.scrollTo(0, 0);
  }
  function render(h){
    stop(); view = null;
    curId = h === 'exams' ? null : h;
    if (curId && !EXAM.get(curId)){ curId = null; }
    draw(false);
  }
  function statusUpdate(i){
    var r = rec(curId); if (!r.cur) return;
    var v = r.cur.ans[i], q = $('#xq-' + i), box = $('.xbox[data-goto="' + i + '"]');
    if (q) $('.xst', q).textContent = filled(v) ? 'Đã lưu câu trả lời' : 'Chưa trả lời';
    if (box) box.classList.toggle('ans', filled(v));
  }
  function goto(i){
    var el = $('#xq-' + i); if (!el) return;
    el.scrollIntoView({block:'start'});
    var f = $('input:not([disabled])', el); if (f) try { f.focus({preventScroll:true}); } catch (e) { f.focus(); }
  }

  /* ---------- events (scoped to the exam pages) ---------- */
  document.addEventListener('click', function(e){
    if (!$('#main') || !e.target.closest('#main')) return;
    var b = e.target.closest('[data-x],[data-goto],[data-flag]'); if (!b || curId == null) return;
    var r = rec(curId), x = b.dataset.x;
    if (b.dataset.goto != null){ var gi = +b.dataset.goto; if (view && view.mode === 'summary'){ view = {mode:'attempt'}; draw(false); } goto(gi); return; }
    if (b.dataset.flag != null && r.cur){ var fi = +b.dataset.flag; r.cur.flags = r.cur.flags || {}; r.cur.flags[fi] = !r.cur.flags[fi]; save(); b.setAttribute('aria-pressed', r.cur.flags[fi]); $('span', b).textContent = r.cur.flags[fi] ? 'Bỏ đánh dấu' : 'Đánh dấu'; var bx = $('.xbox[data-goto="' + fi + '"]'); if (bx) bx.classList.toggle('flag', r.cur.flags[fi]); return; }
    if (x === 'start'){ if (!r.cur){ r.cur = {start:Date.now(), ans:{}, flags:{}}; save(); } view = {mode:'attempt'}; draw(true); }
    else if (x === 'summary'){ view = {mode:'summary'}; draw(true); }
    else if (x === 'resume'){ view = {mode:'attempt'}; draw(true); }
    else if (x === 'submitask'){ var c = $('#xconfirm'); c.hidden = false; $('[data-x="submit"]', c).focus(); }
    else if (x === 'cancel'){ $('#xconfirm').hidden = true; }
    else if (x === 'submit'){ submit(false); }
    else if (x === 'review'){ view = {mode:'review', idx:+b.dataset.i}; draw(true); }
    else if (x === 'back'){ view = null; draw(true); }
  });
  function onAnswer(e){
    var t = e.target; if (!t.closest || !t.closest('#main .xq') || curId == null) return;
    if (!(t.matches('input.xans') || t.matches('input[type="radio"][data-qi]'))) return;
    var r = rec(curId); if (!r.cur || t.disabled) return;
    var i = +t.dataset.qi; r.cur.ans[i] = t.value; save(); statusUpdate(i);
    if (t.type === 'radio') $$('.xradio', t.closest('.xchoice')).forEach(function(l){ l.classList.toggle('on', $('input', l).checked); });
  }
  document.addEventListener('input', onAnswer);
  document.addEventListener('change', onAnswer);
  window.addEventListener('resize', setTop);
  return {render:render, leave:function(){ stop(); curId = null; view = null; }, isRoute:function(h){ return /^exams$|^(mid|fin)-\d+$/.test(h); }};
})();
