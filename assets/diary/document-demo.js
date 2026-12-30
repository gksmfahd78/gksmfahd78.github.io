(() => {
  const demo = document.getElementById('document-demo');
  if (!demo || !window.DOMMatrix || !window.ResizeObserver) return;
  const source = demo.querySelector('.doc-source');
  const paper = source.querySelector('.doc-paper');
  const overlay = source.querySelector('.doc-points');
  const result = demo.querySelector('.doc-crop svg');
  const controls = demo.querySelector('.doc-controls');
  const caption = demo.querySelector('figcaption');
  const slider = controls.querySelector('input');
  const buttons = controls.querySelectorAll('button');
  const original = [[28, 50], [264, 21], [292, 148], [40, 163]];

  // Project a 248 × 120 ticket onto the four corners, clockwise from top left.
  // The bottom row (g, h, 1) accounts for the varying depth of the plane.
  function project([[x0,y0], [x1,y1], [x2,y2], [x3,y3]], scale) {
    const dx = x0 - x1 + x2 - x3, dy = y0 - y1 + y2 - y3;
    const a = x1 - x2, b = x3 - x2, c = y1 - y2, d = y3 - y2;
    const det = a*d - b*c;
    const g = (dx*d - b*dy)/det, h = (a*dy - dx*c)/det;
    return new DOMMatrix([
      (x1-x0+g*x1)/248, (y1-y0+g*y1)/248, 0, g/(248*scale),
      (x3-x0+h*x3)/120, (y3-y0+h*y3)/120, 0, h/(120*scale),
      0, 0, 1, 0,
      x0*scale, y0*scale, 0, 1
    ]);
  }
  function render() {
    const scale = source.getBoundingClientRect().width / 320;
    if (!scale) return;
    const error = Number(slider.value);
    const points = original.slice();
    // The 3–4–5 ratio keeps the slider value equal to the actual displacement.
    points[1] = [264 - error*0.8, 21 + error*0.6];
    const photo = project(original, scale);
    paper.style.left = paper.style.top = '0';
    paper.style.transform = photo.toString();
    result.style.transform = error ? project(points, scale).inverse().multiply(photo).toString() : 'none';
    overlay.querySelector('polygon').setAttribute('points',points.join(' '));
    overlay.querySelector('.doc-handle').setAttribute('cx',points[1][0]);
    overlay.querySelector('.doc-handle').setAttribute('cy',points[1][1]);
    controls.querySelector('output').value = error + 'px';
    slider.setAttribute('aria-valuetext',error + '픽셀');
    buttons.forEach(button => button.setAttribute('aria-pressed',String(Number(button.dataset.error) === error)));
    const effect = !error
      ? '파란 점이 영화표 모서리에 맞아 좌석 번호 ‘A열 12번’이 온전히 보입니다.'
      : error < 24
        ? '오른쪽 위 점을 안쪽으로 옮기면 보정한 영화표의 가로선이 오른쪽으로 갈수록 올라갑니다.'
        : '좌석 번호 끝이 잘렸습니다. 네 점이 둘러싼 영역 밖의 글자는 보정한 이미지에 남지 않습니다.';
    if (caption.textContent !== effect) caption.textContent = effect;
  }
  buttons.forEach(button => button.addEventListener('click',() => {
    slider.value = button.dataset.error;
    render();
  }));
  slider.addEventListener('input',render);
  overlay.removeAttribute('hidden');
  controls.hidden = false;
  render();
  new ResizeObserver(render).observe(source);
})();
