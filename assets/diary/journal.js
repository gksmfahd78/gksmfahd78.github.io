(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const root = document.documentElement;
  const mode = $('#theme');
  function theme(dark) {
    root.dataset.theme = dark ? 'dark' : 'light';
    mode.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon');
    mode.setAttribute('aria-label', dark ? '라이트 모드로 전환' : '다크 모드로 전환');
    mode.title = mode.getAttribute('aria-label');
  }
  theme(root.dataset.theme === 'dark');
  mode.onclick = () => {
    theme(root.dataset.theme !== 'dark');
    try { localStorage.setItem('journal-theme', root.dataset.theme); } catch {}
  };

  const panel = $('#finder'), box = $('#term'), label = $('#matches');
  const rows = [...document.querySelectorAll('#results a')];
  const normalize = s => s.normalize('NFC').toLowerCase().replace(/\s+/g,'');
  const text = rows.map(a => normalize(a.textContent + a.dataset.body));
  function update() {
    const query = normalize(box.value);
    let n = 0;
    rows.forEach((a, i) => {
      a.hidden = !text[i].includes(query);
      if (!a.hidden) n++;
    });
    label.textContent = !query ? '최근 글' : n ? '검색 결과 '+n+'개' : '일치하는 글이 없습니다. 다른 단어로 검색해 보세요.';
  }
  function open() {
    if (!panel.open) panel.showModal();
    box.value = ''; update(); box.focus();
  }
  $('#search-launch').onclick = open;
  box.oninput = update;
  box.onkeydown = e => {
    if (e.isComposing) return;
    const first = rows.find(a => !a.hidden);
    if (e.key === 'Enter') { e.preventDefault(); if(first) first.click(); }
    if (e.key === 'ArrowDown' && first) { e.preventDefault(); first.focus(); }
  };
  panel.addEventListener('keydown', e => {
    if (!['ArrowUp','ArrowDown'].includes(e.key) || e.target === box) return;
    const links = rows.filter(a => !a.hidden);
    const next = links.indexOf(e.target)+(e.key==='ArrowUp' ? -1 : 1);
    e.preventDefault(); (links[next] || box).focus();
  });
  panel.onclick = e => { if (e.target === panel) panel.close(); };
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (panel.open) panel.close();
      else {
        $('#photo-viewer[open]')?.close();
        open();
      }
    }
  });

  // Preserve ordinary image links when dialog support is unavailable.
  for (const demo of document.querySelectorAll('.road-demo')) {
    const video = demo.querySelector('video');
    const chapters = [...demo.querySelectorAll('[data-video-time]')];
    if (!video?.canPlayType('video/mp4')) continue;
    for (const link of chapters) {
      link.addEventListener('click', event => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || video.error) return;
        event.preventDefault();
        video.currentTime = Number(link.dataset.videoTime);
        video.play().catch(error => {
          if (error.name !== 'AbortError') video.focus();
        });
      });
    }
    const showChapter = () => {
      const active = chapters.filter(link => Number(link.dataset.videoTime) <= video.currentTime).pop();
      for (const link of chapters) {
        if (link === active && !video.ended) link.setAttribute('aria-current', 'time');
        else link.removeAttribute('aria-current');
      }
    };
    video.addEventListener('timeupdate', showChapter);
    video.addEventListener('ended', showChapter);
  }

  const photos = document.querySelectorAll('[data-award-photo], [data-project-image]');
  if (photos.length && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const viewer = document.createElement('dialog');
    viewer.id = 'photo-viewer';
    viewer.innerHTML = '<img alt=""><button type="button" aria-label="이미지 닫기"><svg aria-hidden="true"><use href="#close"></use></svg></button>';
    document.body.append(viewer);
    const image = viewer.querySelector('img');
    viewer.addEventListener('click', () => viewer.close());
    for (const link of photos) {
      link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        viewer.setAttribute('aria-label', link.getAttribute('aria-label'));
        image.alt = link.querySelector('img').alt;
        image.src = link.href;
        viewer.showModal();
      });
    }
  }

  const filters = [...document.querySelectorAll('[data-filter]')];
  if (filters.length) {
    const cards = [...document.querySelectorAll('#posts article, .worklist .work')];
    filters[0].closest('.filters').hidden = false;
    function filter() {
      const param = new URL(location.href).searchParams.get('kind');
      const target = cards.find(card => card.id && location.hash === '#' + card.id);
      const value = filters.some(b => b.dataset.filter === param) && (!target || target.dataset.kind === param) ? param : '';
      filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === value)));
      cards.forEach(a => { a.hidden = !!value && a.dataset.kind !== value; });
      $('.shelf h1 small').textContent = String(cards.filter(a => !a.hidden).length);
    }
    filters.forEach(b => b.onclick = () => {
      const url = new URL(location.href);
      url.hash = '';
      if (b.dataset.filter) url.searchParams.set('kind', b.dataset.filter);
      else url.searchParams.delete('kind');
      if(url.href !== location.href) history.pushState(null, '', url.href);
      filter();
    });
    window.addEventListener('popstate',filter);
    window.addEventListener('hashchange',filter);
    filter();
  }

  const copy = $('#copy-link');
  if (copy) {
    let timer;
    copy.onclick = async () => {
      const url = location.href.split('#')[0];
      try {
        await navigator.clipboard.writeText(url);
        copy.querySelector('span').textContent='복사 완료';
        clearTimeout(timer);
        timer=setTimeout(() => copy.querySelector('span').textContent='링크 복사',2000);
      } catch { window.prompt('이 주소를 복사하세요.', url); }
    };
    const top = $('#to-top'), track = $('.track');
    top.onclick = () => window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
    const progress = () => {
      const range = Math.max(1,root.scrollHeight-window.innerHeight);
      track.style.transform='scaleX('+Math.max(0, Math.min(1, window.scrollY/range))+')';
      top.hidden = window.scrollY < 450;
    };
    window.addEventListener('scroll',progress,{passive:true});
    window.addEventListener('resize',progress); progress();
  }
})();
