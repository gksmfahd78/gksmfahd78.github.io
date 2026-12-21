(() => {
  'use strict';
  // Keep the native heading anchors Jekyll provides. Supply a fallback in previews.
  const toc = document.querySelector('.contents');
  const headings = [...document.querySelectorAll('.entry .text h2')];
  if (toc && headings.length > 1) {
    const list = toc.querySelector('ol');
    headings.forEach((heading, i) => {
      if (!heading.id) heading.id = 'part-' + (i+1);
      const link = document.createElement('a');
      link.textContent = heading.textContent;
      link.href = '#' + encodeURIComponent(heading.id);
      const item = document.createElement('li');
      item.append(link);
      list.append(item);
    });
    toc.querySelector('summary span').textContent = headings.length + '개 항목';
    toc.hidden = false;
  }

  // A small, fixed example from the bus-position unit test, not a live map.
  function busDemo(box) {
    box.innerHTML = `
      <div class="lab-caption">모두의 길 · 가상 노선</div>
      <div class="lab-title">마지막 정류장을 알면 어느 길일까?</div>
      <div class="buttons" role="group" aria-label="마지막 정류장 정보">
        <button type="button" aria-pressed="false">정보 없음</button>
        <button type="button" aria-pressed="true">1001번 통과</button>
      </div>
      <svg viewBox="0 0 360 156" role="img" aria-label="서쪽으로 가는 위쪽 길과 동쪽으로 가는 아래쪽 길의 중간에 GPS가 찍힌 모습">
        <text x="15" y="19">← 서쪽</text>
        <text x="15" y="145">동쪽 →</text>
        <path class="road" d="M20 42H340M20 114H340"/>
        <path class="road bottom" d="M20 114H340"/>
        <path class="direction" d="M42 35L32 42L42 49M310 35L300 42L310 49M50 107L60 114L50 121M320 107L330 114L320 121"/>
        <path class="guide" d="M164 42V114M276 42V114"/>
        <text x="284" y="82">4 m</text>
        <circle class="fix" cx="164" cy="78" r="5"/>
        <text x="154" y="82" text-anchor="end">GPS 90 m</text>
        <g class="projected">
          <circle cy="114" cx="0" r="7"/>
          <text y="145" text-anchor="middle"></text>
        </g>
      </svg>
      <label class="clockline">마지막 수신 후 <input type="range" min="0" max="5" value="5" aria-label="마지막 GPS 수신 후 경과한 초"><output></output></label>
      <div class="lab-note" role="status"></div>
      <small>테스트 구간을 확대한 개념도입니다. 가로와 세로 축척은 다릅니다.</small>`;
    const buttons = [...box.querySelectorAll('button')];
    const elapsed = box.querySelector('input');
    const projected = box.querySelector('.projected');
    let known = true;
    function refresh() {
      const t = Number(elapsed.value);
      const x = 90 + t * 2.5;
      buttons.forEach((b,i) => b.setAttribute('aria-pressed', String(i===Number(known))));
      elapsed.disabled = !known;
      box.querySelector('output').textContent = t + '초';
      box.classList.toggle('known',known);
      projected.setAttribute('transform','translate('+(20+x*1.6)+',0)');
      projected.querySelector('text').textContent = '표시 ' + x + ' m';
      box.querySelector('.lab-note').textContent = known
        ? '동쪽 구간을 선택합니다. 90 + 2.5 × ' + t + ' = ' + x + 'm로 표시해도 마지막 GPS는 (90, 2)입니다.'
        : '두 길이 모두 2m 떨어져 있어 위치를 결정할 수 없습니다. 정류장 정보가 있어야 이 예시에서 다음 위치를 추정할 수 있습니다.';
    }
    buttons.forEach((b,i) => b.addEventListener('click', () => { known = Boolean(i); refresh(); }));
    elapsed.addEventListener('input',refresh);
    refresh();
  }

  // Two fixed catalogue entries. Only the split, tie breaker and first free slot
  // are being demonstrated, with the same initial level 20 on every change.
  function memeticDemo(box) {
    const catalogue = ['연료 정제 시설 강화','전기로: 비용 절감, 효율 증가'];
    box.innerHTML = `
      <div class="lab-caption">메메틱 기록장 · 자동 배정 예시</div>
      <div class="lab-title">공백과 순서를 바꿔 보세요</div>
      <div class="buttons" role="group" aria-label="두 이름 사이 공백">
        <button type="button" value="1">한 칸</button>
        <button type="button" value="2">두 칸</button>
        <button type="button" value="3">세 칸</button>
        <button type="button" class="swap">↔ 순서 바꾸기</button>
      </div>
      <div class="recognized"><span></span> <b></b> <span></span></div>
      <div class="slots"></div>
      <div role="status" class="lab-note"></div>
      <small>· 하나가 공백 한 칸입니다. 매번 20레벨에만 기록이 있는 상태에서 시작합니다.</small>`;
    const words = box.querySelectorAll('.recognized span');
    const inputs = [...box.querySelectorAll('button[value]')];
    const slots = box.querySelector('.slots');
    let gap=3, reverse=false;
    function refresh() {
      const order = reverse ? [...catalogue].reverse() : catalogue;
      words.forEach((w,i) => w.textContent = order[i]);
      box.querySelector('.recognized b').textContent='·'.repeat(gap);
      inputs.forEach(b => b.setAttribute('aria-pressed',String(Number(b.value)===gap)));
      const assigned = new Map([[20,'석유 공예']]);
      const parts = order.join(' '.repeat(gap)).split(/\s{2,}/);
      for (const part of parts) {
        const name = catalogue.find(n => n===part) || catalogue.find(n => part.includes(n));
        if (!name) continue;
        for (let lv=20; lv<=35; lv+=5) {
          if (assigned.has(lv)) continue;
          assigned.set(lv,name);
          break;
        }
      }
      slots.replaceChildren();
      for (const level of [20,25,30,35]) {
        const row = document.createElement('div');
        const label = document.createElement('span');
        label.textContent=level+'레벨';
        row.append(label,assigned.get(level) || '빈칸');
        if (level>20 && assigned.has(level)) row.className='filled';
        slots.append(row);
      }
      box.querySelector('.lab-note').textContent = parts.length===1
        ? '한 조각에서 두 후보가 90점으로 동점입니다. 읽은 순서를 바꿔도 목록에서 앞선 연료 정제만 등록됩니다.'
        : '두 조각에서 한 이름씩 찾았습니다. 25레벨에 '+assigned.get(25)+', 30레벨에 '+assigned.get(30)+' 특성을 배정합니다.';
    }
    inputs.forEach(b => b.addEventListener('click',()=>{gap=Number(b.value);refresh();}));
    box.querySelector('.swap').addEventListener('click',()=>{reverse=!reverse;refresh();});
    refresh();
  }

  // Single-route costs from the two branches in offline-walking-profiles.test.tsx.
  // The optional steps illustrate a separate mandatory constraint.
  function walkDemo(box) {
    const routes = [
      { label: '직선길', length: 160, green: .10, shade: .10 },
      { label: '우회로', length: 168.2, green: .75, shade: .80 }
    ];
    box.innerHTML = `
      <div class="lab-caption">모두의 길 · 보행 경로 탐색</div>
      <div class="lab-title">정류장까지 어느 길로 갈까요?</div>
      <div class="buttons" role="group" aria-label="경로 선택 기준">
        <button type="button" value="distance">거리만</button>
        <button type="button" value="green">녹지 선호</button>
        <button type="button" value="shade">그늘 선호</button>
      </div>
      <svg viewBox="0 0 344 165" role="img" aria-label="같은 출발지에서 정류장까지 이어지는 직선길과 우회로">
        <path class="walk-line" d="M34 100H310"/>
        <path class="walk-line" d="M34 100L172 49L310 100"/>
        <g text-anchor="middle">
          <text class="walk-label" x="172" y="124">직선길 · 160 m</text>
          <text class="walk-label" x="172" y="30">우회로 · 168.2 m</text>
          <text x="34" y="145">출발</text><text x="310" y="145">정류장</text>
        </g>
        <g class="walk-end"><circle cx="34" cy="100" r="7"/><circle cx="310" cy="100" r="7"/></g>
        <g class="walk-steps"><rect x="156" y="36" width="32" height="27" rx="6"/><path d="M163 56h6v-6h6v-6h6"/></g>
      </svg>
      <label class="walk-rule"><input type="checkbox">우회로에 계단 추가</label>
      <div class="walk-choices">
        ${routes.map(r => `<div><strong>${r.label}</strong><span>녹지 ${r.green*100}% · 그늘 ${r.shade*100}%</span><b></b></div>`).join('')}
      </div>
      <div class="lab-note" role="status"></div>
      <small>계단 회피를 켠 가상 보행망입니다. 테스트의 두 경로를 단순화해 구간 비용만 비교합니다.</small>`;
    const buttons = [...box.querySelectorAll('button')];
    const stairs = box.querySelector('input');
    const choices = box.querySelectorAll('.walk-choices > div');
    const lines = box.querySelectorAll('.walk-line');
    const labels = box.querySelectorAll('.walk-label');
    const weights = { green: .65, shade: .9 };
    let mode = 'green';
    function refresh() {
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.value === mode)));
      box.classList.toggle('with-steps', stairs.checked);
      const costs = routes.map((r,i) => {
        if (i === 1 && stairs.checked) return Infinity;
        return mode === 'distance' ? r.length : r.length * (1 + weights[mode] * (1 - r[mode]));
      });
      const winner = costs[1] < costs[0] ? 1 : 0;
      routes.forEach((r,i) => {
        for (const element of [choices[i],lines[i],labels[i]]) element.classList.toggle('chosen',winner === i);
        choices[i].querySelector('b').textContent = Number.isFinite(costs[i]) ? '비용 ' + costs[i].toFixed(2) : '계단으로 제외';
      });
      const reason = stairs.checked ? '계단이 있는 구간은 비용을 비교하기 전에 제외합니다.'
        : mode === 'distance' ? '같은 정류장까지 8.2m 덜 걷습니다.'
        : mode === 'green' ? '8.2m 더 걷지만 길 주변 녹지 비율이 10%에서 75%로 높아집니다.'
        : '8.2m 더 걷지만 그늘 비율이 10%에서 80%로 높아집니다.';
      box.querySelector('.lab-note').textContent = routes[winner].label + ' 선택 · ' + reason;
    }
    buttons.forEach(button => button.addEventListener('click', () => { mode = button.value; refresh(); }));
    stairs.addEventListener('change', refresh);
    refresh();
  }

  for (const box of document.querySelectorAll('.text [data-lab]')) {
    if (box.dataset.lab==='walk') walkDemo(box);
    if (box.dataset.lab==='bus') busDemo(box);
    if (box.dataset.lab==='memetic') memeticDemo(box);
  }
})();
