/* ==========================================================================
   Сватбено изложение Хоризонт 2027: поведение на лендинга. Ванилия JS, без библиотеки.
   Работи само вътре в .hz-expo (може да има и няколко на страницата).

   Правилата (по Apple, „Designing Fluid Interfaces“, и cohera-motion-ui):
   - Скролът е на устройството. Нищо не изглажда, не закача и не кара скрола.
   - Нищо не е вързано за позицията. Съдържанието се появява веднъж при влизане и остава.
   - Реакция при натискане, не при пускане.
   ========================================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  function $$(s, c) { return Array.prototype.slice.call(c.querySelectorAll(s)); }

  $$('.hz-expo', document).forEach(function (root) {
    root.classList.add('hz-js');

    /* ---- Появяване веднъж при влизане ------------------------------------- */
    if (hasIO && !reduce) {
      var io = new IntersectionObserver(function (es) {
        var n = 0;
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.style.setProperty('--hz-delay', Math.min(n++, 5) * 70 + 'ms');
          e.target.classList.add('is-in'); io.unobserve(e.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      $$('[data-hz-rise]', root).forEach(function (el) { io.observe(el); });
    } else {
      $$('[data-hz-rise]', root).forEach(function (el) { el.classList.add('is-in'); });
    }
    window.addEventListener('beforeprint', function () { $$('[data-hz-rise]', root).forEach(function (el) { el.classList.add('is-in'); }); });

    /* ---- Сватбеният чеклист: отметките се пазят в този браузър ------------ */
    (function () {
      var list = root.querySelector('[data-hz-check]'); if (!list) return;
      var boxes = $$('input[type="checkbox"]', list), KEY = 'hz-expo-cheklist-2027', mem = {};
      var outDone = root.querySelector('[data-hz-done]'), outTotal = root.querySelector('[data-hz-total]');
      var lbl = root.querySelector('[data-hz-meter-lbl]'), bar = root.querySelector('[data-hz-bar]');
      var lbl0 = lbl ? lbl.textContent : '';
      function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return mem; } }
      function save(o) { mem = o; try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
      function render() {
        var n = boxes.filter(function (b) { return b.checked; }).length, t = boxes.length;
        if (outDone) outDone.textContent = n;
        if (outTotal) outTotal.textContent = t;
        if (bar) bar.style.setProperty('--p', t ? n / t : 0);
        if (lbl) lbl.textContent = n === t ? 'Отбелязахте всичко.' : lbl0;
      }
      var st = load();
      boxes.forEach(function (b) {
        b.checked = !!st[b.value];
        b.addEventListener('change', function () { var o = load(); o[b.value] = b.checked; save(o); render(); });
      });
      var mine = root.querySelector('[data-hz-mylist]');
      function picked() { return boxes.filter(function (b) { return b.checked; }).map(function (b) { var t = b.closest('label').querySelector('.hz-list__t'); return t ? t.textContent.trim() : b.value; }); }
      root.__hzPicked = picked;
      var render0 = render;
      render = function () { render0(); if (mine) { var p = picked(); mine.hidden = !p.length; mine.textContent = p.length ? 'Вашият списък: ' + p.join(', ') + '.' : ''; } };
      var reset = root.querySelector('[data-hz-reset]');
      if (reset) reset.addEventListener('click', function () { boxes.forEach(function (b) { b.checked = false; }); save({}); render(); });
      render();
    })();

    /* ---- Формата: праща направо до event@horizont.bg (FormSubmit) ---------- */
    (function () {
      var f = root.querySelector('[data-hz-form]'); if (!f) return;
      var done = f.querySelector('[data-hz-done-box]'), copy = f.querySelector('[data-hz-copy]'), last = '';
      var TO = 'event@horizont.bg';
      function field(name) { return f.querySelector('[name="' + name + '"]'); }
      function bad(el, on) {
        var w = el.closest('.hz-field'), err = w && w.querySelector('.hz-err');
        if (w) w.classList.toggle('is-bad', on);
        if (err) err.hidden = !on;
        el.setAttribute('aria-invalid', on ? 'true' : 'false');
      }
      ['name', 'tel'].forEach(function (n) {
        var el = field(n);
        el.addEventListener('input', function () { if (el.value.trim()) bad(el, false); });
      });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = field('name'), tel = field('tel'), msg = field('msg');
        var who = f.querySelector('[name="hz-who"]:checked');
        var miss = [name, tel].filter(function (el) { return !el.value.trim(); });
        [name, tel].forEach(function (el) { bad(el, !el.value.trim()); });
        if (miss.length) { miss[0].focus(); return; }
        var pro = who && who.value === 'izlozhitel';
        var subj = pro ? 'Изложител: Сватбено изложение 2027' : 'Въпрос: Сватбено изложение 2027';
        last = 'Име: ' + name.value.trim() + '\nТелефон: ' + tel.value.trim() + '\n' +
          (pro ? 'Предлагам услуги за сватби' : 'Планирам сватба') + '\n\n' + msg.value.trim();
        var btn = f.querySelector('[type="submit"]'), note = done && done.querySelector('p');
        function show(t) { if (note) note.textContent = t; if (done) done.hidden = false; }
        if (window.__hzNoNav) { window.__hzNav = 'send'; show('Получихме съобщението ви. Благодарим!'); return; }
        if (btn) btn.disabled = true;
        fetch('https://formsubmit.co/ajax/' + TO, {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ _subject: subj, _template: 'table', _captcha: 'false',
            'Име': name.value.trim(), 'Телефон': tel.value.trim(),
            'Имейл': (field('mail') && field('mail').value.trim()) || '-', 'Кой пише': pro ? 'Предлагам услуги за сватби' : 'Планирам сватба',
            'Списък от чеклиста': (root.__hzPicked ? root.__hzPicked().join(', ') : '') || '-', 'Съобщение': msg.value.trim() || '-' })
        }).then(function (r) { return r.json(); }).then(function (d) {
          if (String(d.success) !== 'true') throw new Error('x');
          show('Получихме съобщението ви. Благодарим!'); f.reset(); if (copy) copy.hidden = true;
        }).catch(function () {
          show('Съобщението не се изпрати. Обадете се на 0884 754 075 или пишете на event@horizont.bg.'); if (copy) copy.hidden = false;
        }).then(function () { if (btn) btn.disabled = false; });
      });
      if (copy) copy.addEventListener('click', function () {
        var t = 'До: ' + TO + '\n\n' + last;
        try { navigator.clipboard.writeText(t).then(function () { copy.textContent = 'Текстът е копиран'; }, function () {}); } catch (err) {}
      });
    })();

    /* ---- Лентата с двата бутона: след хирото, скрита при формата ---------- */
    (function () {
      var dock = root.querySelector('[data-hz-dock]'), hero = root.querySelector('.hz-hero'), ask = root.querySelector('#hz-kontakt');
      if (!dock || !hero || !hasIO) return;
      var pastHero = false, atAsk = false;
      function upd() { dock.classList.toggle('is-on', pastHero && !atAsk); }
      new IntersectionObserver(function (es) { es.forEach(function (e) { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; }); upd(); }).observe(hero);
      if (ask) new IntersectionObserver(function (es) { es.forEach(function (e) { atAsk = e.isIntersecting; }); upd(); }, { threshold: 0.15 }).observe(ask);
    })();

    /* ---- Живи кадри: кратки тихи цикли, само докато се виждат ------------- */
    (function () {
      var conn = navigator.connection || {};
      if (reduce || conn.saveData || !hasIO) return;
      $$('video[data-hz-live]', root).forEach(function (v) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) { if (!v.getAttribute('src')) v.src = v.dataset.hzLive; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
            else if (v.getAttribute('src')) v.pause();
          });
        }, { rootMargin: '15% 15% 15% 15%' }).observe(v);
      });
    })();

    /* ---- бутоните към формата избират кой пише ---------------------------- */
    $$('[data-hz-who]', root).forEach(function (a) {
      a.addEventListener('click', function () {
        var r = root.querySelector('[name="hz-who"][value="' + a.getAttribute('data-hz-who') + '"]'); if (r) r.checked = true;
      });
    });
    /* всяка връзка към формата я показва сама и слага курсора в „Име“ (темата на сайта не пипа скрола) */
    $$('a[href="#hz-kontakt"]', root).forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var f = root.querySelector('[data-hz-form]'), n = f && f.querySelector('[name="name"]');
        if (!f) return;
        f.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(function () { try { n.focus({ preventScroll: true }); } catch (err) {} }, 700);
      });
    });

    /* ---- „Ще присъствам“: докато адресът на FB събитието е „#“, кликът не мести страницата ---- */
    $$('[data-hz-fb]', root).forEach(function (a) {
      a.addEventListener('click', function (e) { if (a.getAttribute('href') === '#') e.preventDefault(); });
    });

    /* ---- Двата филма: пускат се само с натискане, със звук ---------------- */
    $$('[data-hz-film]', root).forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        $$('.hz-film video', root).forEach(function (o) { o.pause(); });
        var img = a.querySelector('img');
        var v = document.createElement('video');
        v.src = a.dataset.hzFilm; v.controls = true; v.playsInline = true; v.preload = 'auto';
        v.width = 720; v.height = 1280;
        if (img) v.poster = img.currentSrc || img.src;
        v.setAttribute('aria-label', a.getAttribute('aria-label').replace(/^Пуснете: /, ''));
        a.replaceWith(v);
        var p = v.play(); if (p && p.catch) p.catch(function () {});
        v.focus();
      });
    });

    /* ---- За гости / за изложители: табове, които следват адреса ----------- */
    (function () {
      var bar = root.querySelector('[data-hz-tabs]'); if (!bar) return;
      var tabs = $$('.hz-tab', bar), panels = $$('[data-panel]', root);
      bar.hidden = false; bar.setAttribute('role', 'tablist'); bar.setAttribute('aria-label', 'За гости и за изложители');
      tabs.forEach(function (t) {
        var p = root.querySelector('[data-panel="' + t.dataset.for + '"]');
        t.id = 'hz-tab-' + t.dataset.for; t.setAttribute('role', 'tab');
        p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', t.id);
      });
      function select(key, focus) {
        if (!root.querySelector('[data-panel="' + key + '"]')) return false;
        tabs.forEach(function (t) {
          var on = t.dataset.for === key;
          t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
          if (on && focus) t.focus();
        });
        panels.forEach(function (p) {
          p.hidden = p.dataset.panel !== key;
          /* панелът има свое влизане; скритите досега кадри не чакат скрола */
          if (!p.hidden) $$('[data-hz-rise]', p).forEach(function (el) { el.classList.add('is-in'); });
        });
        return true;
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { select(t.dataset.for); history.replaceState(null, '', '#hz-' + t.dataset.for); });
        t.addEventListener('keydown', function (e) {
          var k = e.key, j = null;
          if (k === 'ArrowRight') j = (i + 1) % tabs.length;
          if (k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
          if (k === 'Home') j = 0; if (k === 'End') j = tabs.length - 1;
          if (j !== null) { e.preventDefault(); select(tabs[j].dataset.for, true); history.replaceState(null, '', '#hz-' + tabs[j].dataset.for); }
        });
      });
      function fromHash(scroll) {
        var m = /^#hz-(gosti|izlozhiteli)$/.exec(location.hash);
        select(m ? m[1] : 'gosti');
        if (m && scroll) root.querySelector('#hz-pateki').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      }
      /* връзките към двете пътеки (хиро и лентата под него) отварят своя таб */
      $$('[data-hz-path]', root).forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var key = a.dataset.hzPath; select(key);
          history.pushState(null, '', '#hz-' + key);
          root.querySelector('#hz-pateki').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        });
      });
      window.addEventListener('hashchange', function () { fromHash(true); });
      fromHash(true);
    })();
  });
})();
