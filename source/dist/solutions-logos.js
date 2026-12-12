(() => {
  'use strict';

  const layer = document.querySelector('[data-solutions-logo-layer]');
  if (!layer) return;

  const root = document.documentElement;
  const section = layer.parentElement;
  const access = layer.querySelector('.solutions-logo-access');
  const accessSequence = access.querySelector('.solutions-logo-sequence');
  const buttons = [...accessSequence.querySelectorAll('button')];
  const foreground = [...section.querySelectorAll(
    '.section-head > *, .usecase-nav, .case-panel'
  )];
  const speeds = [41, 58, 47, 65, 36, 54];
  const lanes = speeds.map(speed => {
    const viewport = document.createElement('span');
    viewport.className = 'solutions-logo-lane';
    viewport.tabIndex = -1;
    const sequence = document.createElement('span');
    sequence.className = 'solutions-logo-sequence';
    viewport.append(sequence);
    layer.insertBefore(viewport, access);
    return { viewport, sequence, speed };
  });
  lanes.push({ viewport: access, sequence: accessSequence, speed: 44 });
  const observeVisibility = 'IntersectionObserver' in window;
  for (const lane of lanes) lane.visible = !observeVisibility;

  function shuffle(items) {
    for (let index = items.length - 1; index > 0; index--) {
      const swap = Math.floor(Math.random() * (index + 1));
      [items[index], items[swap]] = [items[swap], items[index]];
    }
    return items;
  }

  const priority = shuffle(buttons.filter(button => button.hasAttribute('data-logo-category')));
  const fillers = shuffle(buttons.filter(button => !button.hasAttribute('data-logo-category')));
  const fillerCount = priority.length ? Math.ceil(priority.length * .7) : fillers.length;
  const laneButtons = lanes.map(() => []);
  const frontRow = priority.filter(button => button.hasAttribute('data-logo-front-row'));
  laneButtons[laneButtons.length - 1].push(...frontRow);
  for (const button of [...priority.filter(button => !frontRow.includes(button)), ...fillers.slice(0, fillerCount)]) {
    const shortestLane = laneButtons.reduce((shortest, row) => row.length < shortest.length ? row : shortest);
    shortestLane.push(button);
  }
  laneButtons.forEach((row, index) => {
    if (index !== lanes.length - 1) shuffle(row);
    else row.splice(frontRow.length, row.length - frontRow.length, ...shuffle(row.slice(frontRow.length)));
  });
  const browseOrder = [...laneButtons.flat(), ...fillers.slice(fillerCount)];

  buttons.forEach((button, index) => {
    if (index % 5 === 2) button.dataset.variant = 'wide';
    else if (index % 3 === 0) button.dataset.variant = 'raised';
  });

  let hoveringLogo = false;
  let keyboardBrowsing = false;
  let browsing;
  let scrollingManually = false;
  let manualTimer = 0;
  let frame = 0;
  let previousTime;

  function clearSpans(viewport, blocked, markTop, markBottom) {
    let spans = [[7, viewport.width - 7]];
    for (const { left, top, right, bottom } of blocked) {
      if (markTop >= bottom || markBottom <= top) continue;
      const start = left - viewport.left;
      const end = right - viewport.left;
      spans = spans.flatMap(([a, b]) => {
        if (b <= start || a >= end) return [[a, b]];
        const clear = [];
        if (a < start) clear.push([a, start]);
        if (end < b) clear.push([end, b]);
        return clear;
      });
    }
    return spans;
  }

  function paint(lane) {
    let cell = -lane.viewport.scrollLeft;
    for (const tile of lane.tiles) {
      const left = cell + tile.left;
      const right = cell + tile.right;
      const span = lane.spans.find(([a, b]) => left >= a && right <= b);
      const visibility = span ? Math.min(1, (left - span[0]) / 12, (span[1] - right) / 12) : 0;
      const alpha = Math.round(visibility * 20) / 20;
      if (tile.alpha !== alpha) {
        tile.alpha = alpha;
        tile.button.style.setProperty('--solutions-logo-visibility', String(alpha));
        tile.button.toggleAttribute('data-logo-shown', alpha > 0);
      }
      cell += tile.width;
    }
  }

  function shouldMove() {
    return root.dataset.motion === 'on' && !browsing && !document.hidden &&
      !hoveringLogo && !scrollingManually && lanes.some(lane => lane.visible && lane.cycles);
  }

  function slide(time) {
    frame = 0;
    if (!shouldMove()) return;

    if (previousTime !== undefined) {
      const elapsed = Math.min(time - previousTime, 50);
      for (const lane of lanes) {
        if (!lane.visible || !lane.cycles) continue;
        lane.position += elapsed * lane.speed / 1000;
        // Recycle only a tile that has already passed the viewport. Every mark has one node.
        while (lane.position >= lane.tiles[0].width) {
          const first = lane.tiles.shift();
          lane.position -= first.width;
          lane.sequence.append(first.button);
          lane.tiles.push(first);
        }
        lane.viewport.scrollLeft = lane.position;
        paint(lane);
      }
    }
    previousTime = time;
    frame = requestAnimationFrame(slide);
  }

  function updatePlayback() {
    if (shouldMove()) {
      if (frame) return;
      previousTime = undefined;
      for (const lane of lanes) lane.position = Math.max(0, lane.viewport.scrollLeft);
      frame = requestAnimationFrame(slide);
    } else if (frame) {
      cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  function measure() {
    const origin = layer.getBoundingClientRect().top;
    const blocked = foreground.map(element => {
      const { left, right, top, bottom } = element.getBoundingClientRect();
      const isHeading = element.parentElement.classList.contains('section-head');
      const padX = isHeading ? 24 : 5;
      const padY = isHeading ? 12 : 5;
      // Reserve both the entrance position and the settled layout position.
      let settled = origin;
      for (let node = element; node && node !== section; node = node.offsetParent) {
        settled += node.offsetTop;
      }
      return { left: left - padX, right: right + padX, top: Math.min(top, settled) - padY,
        bottom: Math.max(bottom, settled + element.offsetHeight) + padY };
    });
    for (const [index, lane] of lanes.entries()) {
      const viewport = lane.viewport.getBoundingClientRect();
      let markTop = Infinity;
      let markBottom = -Infinity;
      lane.tiles = [...lane.sequence.children].map(button => {
        const cell = button.getBoundingClientRect();
        const mark = button.firstElementChild.getBoundingClientRect();
        markTop = Math.min(markTop, mark.top);
        markBottom = Math.max(markBottom, mark.bottom);
        return { button, width: cell.width, left: mark.left - cell.left, right: mark.right - cell.left };
      });
      const step = lane.tiles[0]?.width || 0;
      // Stagger by half a cell so each row starts with matching side margins.
      if (!browsing && step && step !== lane.step) {
        lane.position = index % 2 ? step / 2 : 0;
        lane.viewport.scrollLeft = lane.position;
      }
      lane.step = browsing ? 0 : step;
      lane.cycles = step > 0 && lane.viewport.scrollWidth - lane.viewport.clientWidth > step + 4;
      lane.spans = clearSpans(viewport, blocked, markTop, markBottom);
      paint(lane);
    }
    updatePlayback();
  }

  function syncMode() {
    const manual = keyboardBrowsing;
    if (manual !== browsing) {
      browsing = manual;
      layer.toggleAttribute('data-browsing', manual);
      for (const button of buttons) button.tabIndex = manual ? 0 : -1;
      lanes.forEach(({ viewport, sequence }, index) => {
        const row = manual ? (viewport === access ? browseOrder : []) : laneButtons[index];
        sequence.replaceChildren(...row);
        if (manual) viewport.scrollLeft = 0;
      });
    }
    measure();
  }

  function pauseForManualScroll() {
    scrollingManually = true;
    clearTimeout(manualTimer);
    manualTimer = setTimeout(() => {
      scrollingManually = false;
      updatePlayback();
    }, 1800);
    updatePlayback();
  }

  function updateHover(event) {
    if (event.pointerType !== 'mouse') return;
    const target = event.type === 'pointerout' ? event.relatedTarget : event.target;
    const mark = target?.closest?.('.solutions-logo[data-logo-shown] .website-logo-mark');
    const hovering = Boolean(mark && layer.contains(mark));
    if (hoveringLogo === hovering) return;
    hoveringLogo = hovering;
    updatePlayback();
  }

  layer.addEventListener('pointerover', updateHover);
  layer.addEventListener('pointerout', updateHover);
  layer.addEventListener('wheel', event => {
    if (event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) pauseForManualScroll();
  }, { passive: true });
  for (const event of ['pointerdown', 'pointerup', 'pointercancel']) {
    layer.addEventListener(event, pointerEvent => {
      if (pointerEvent.pointerType !== 'mouse') pauseForManualScroll();
    }, { passive: true });
  }
  layer.addEventListener('focusin', event => {
    if (event.target.matches(':focus-visible')) {
      keyboardBrowsing = true;
      syncMode();
    } else {
      updatePlayback();
    }
  });
  layer.addEventListener('focusout', () => queueMicrotask(() => {
    if (!layer.contains(document.activeElement)) keyboardBrowsing = false;
    syncMode();
  }));
  layer.addEventListener('click', event => {
    const button = event.target.closest('button.solutions-logo');
    if (button) button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
  });
  for (const lane of lanes) {
    lane.viewport.addEventListener('scroll', () => {
      if (!frame) paint(lane);
      if (scrollingManually) pauseForManualScroll();
    }, { passive: true });
  }
  section.addEventListener('transitionend', event => {
    if (event.propertyName === 'transform' &&
        event.target.matches('.section-head, .usecase-nav, .case-panel')) measure();
  });

  if (observeVisibility) {
    const lanesByViewport = new Map(lanes.map(lane => [lane.viewport, lane]));
    const visibleFraction = .7;
    const observer = new IntersectionObserver(entries => {
      let entered = false;
      for (const entry of entries) {
        const lane = lanesByViewport.get(entry.target);
        const visible = entry.intersectionRatio >= visibleFraction;
        if (visible && !lane.visible) {
          lane.position = Math.max(0, lane.viewport.scrollLeft);
          entered = true;
        }
        lane.visible = visible;
      }
      if (entered) measure();
      else updatePlayback();
    }, { threshold: visibleFraction });
    for (const lane of lanes) observer.observe(lane.viewport);
  }
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(measure);
    [layer, ...foreground].forEach(element => observer.observe(element));
  } else {
    window.addEventListener('resize', measure, { passive: true });
  }
  new MutationObserver(syncMode).observe(root, { attributeFilter: ['data-motion'] });
  document.addEventListener('visibilitychange', updatePlayback);
  layer.dataset.enhanced = '';
  syncMode();
})();
