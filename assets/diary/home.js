(() => {
  const list = document.getElementById('recent-posts');
  if (!list) return;
  const buttons = [...document.querySelectorAll('[data-topic-filter]')];
  const posts = [...list.querySelectorAll('.card')];
  const more = document.getElementById('load-more');
  const status = document.querySelector('.reader-status');
  const pageSize = 6;
  let topic = '', count = pageSize;
  function show(expand = false) {
    const matches = posts.filter(post => !topic || post.dataset.topic === topic);
    const visible = new Set(matches.slice(0, count));
    const firstNew = expand && matches.find(post => post.hidden && visible.has(post));
    for (const post of posts) post.hidden = !visible.has(post);
    for (const btn of buttons) btn.setAttribute('aria-pressed', String(btn.dataset.topicFilter === topic));
    more.hidden = visible.size >= matches.length;
    status.textContent = (topic || '전체') + ' 글 ' + matches.length + '편 중 ' + visible.size + '편 표시';
    if (firstNew) firstNew.querySelector('a').focus({preventScroll: true});
  }
  buttons.forEach(btn => {
    btn.hidden = !!btn.dataset.topicFilter && !posts.some(post => post.dataset.topic === btn.dataset.topicFilter);
    btn.addEventListener('click', () => {
      topic = btn.dataset.topicFilter;
      count = pageSize;
      show();
    });
  });
  more.addEventListener('click', () => { count += pageSize; show(true); });
  show();
  document.querySelector('.topics').hidden = false;
})();
