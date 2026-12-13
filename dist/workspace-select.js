// Keep the native fields as the source of truth for labels, resets and form events.
// Only the popup is shared, including for controls inserted after the page loads.
(() => {
  'use strict';
  const shell = document.getElementById('workspace-shell');
  if (!shell) return;

  const list = document.createElement('div');
  list.id = 'ws-options';
  list.setAttribute('role', 'listbox');
  list.hidden = true;
  document.body.append(list);

  const field = el => el instanceof HTMLSelectElement && shell.contains(el) &&
    !el.multiple && el.size <= 1 && el.matches(':enabled');
  let owner, active, choices, slide, typed = '', lastKey = 0;
  const changes = new MutationObserver(() => close());

  function motionAllowed() {
    const motion = document.documentElement.dataset.motion;
    return typeof list.animate === 'function' && motion !== 'off' &&
      (motion === 'on' || !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  }

  function hide() {
    slide?.cancel();
    slide = null;
    list.hidden = true;
    list.replaceChildren();
    document.body.style.removeProperty('--ws-menu-space');
  }

  function close() {
    if (!owner) return;
    changes.disconnect();
    owner.removeAttribute('aria-controls');
    owner.removeAttribute('aria-activedescendant');
    owner.setAttribute('aria-expanded', 'false');
    owner = active = choices = null;
    typed = '';
    // Stop accepting input immediately. Reverse from the current frame even mid-entry.
    list.inert = true;
    if (!slide || !slide.currentTime || !motionAllowed()) return hide();
    slide.playbackRate = -1.5;
    slide.play();
  }

  function place(opening = false) {
    if (!owner) return;
    const view = window.visualViewport;
    const bottom = view ? view.offsetTop + view.height : innerHeight;
    const top = view?.offsetTop || 0;
    let box = owner.getBoundingClientRect();
    const gap = 6;
    list.style.width = box.width + 'px';
    if (opening) {
      const needed = Math.min(list.scrollHeight, 220, bottom - top - box.height - 32);
      const shift = Math.ceil(box.bottom + gap + needed + 14 - bottom);
      if (shift > 0) {
        // Let the final field move up even when the document is already at its end.
        const extra = scrollY + innerHeight + shift - document.documentElement.scrollHeight;
        if (extra > 0) document.body.style.setProperty('--ws-menu-space', extra + 'px');
        window.scrollBy({top: shift, behavior: 'instant'});
        box = owner.getBoundingClientRect();
      }
    }
    const y = box.bottom + gap;
    if (!box.width || box.bottom <= top || bottom - y < 42) return close();
    list.style.left = box.left + 'px';
    list.style.top = y + 'px';
    list.style.maxHeight = Math.min(336, bottom - y - 8) + 'px';
  }

  function highlight(row) {
    if (!row || !owner) return;
    active?.classList.remove('is-active');
    active = row;
    active.classList.add('is-active');
    owner.setAttribute('aria-activedescendant', row.id);
    const y = row.offsetTop;
    if (y < list.scrollTop + 5) list.scrollTop = y - 5;
    else if (y + row.offsetHeight + 5 > list.scrollTop + list.clientHeight)
      list.scrollTop = y + row.offsetHeight + 5 - list.clientHeight;
  }

  function open(select, touch = false) {
    close();
    // The shared popup may still be fading out under another field.
    if (slide) hide();
    const rows = [];
    choices = [];
    for (const option of select.options) {
      if (option.hidden) continue;
      const row = document.createElement('div');
      row.setAttribute('role', 'option');
      row.id = 'ws-option-' + option.index;
      row.dataset.index = option.index;
      row.textContent = option.label;
      row.setAttribute('aria-selected', String(option.selected));
      if (option.matches(':disabled')) row.setAttribute('aria-disabled', 'true');
      else choices.push(row);
      rows.push(row);
    }
    if (!choices.length) return;
    // On iOS, focusing a select during a tap can also launch the system picker.
    if (!touch) select.focus({preventScroll: true});
    owner = select;
    list.setAttribute('aria-label', select.getAttribute('aria-label') || select.labels[0]?.textContent.trim() || select.id);
    list.replaceChildren(...rows);
    select.setAttribute('aria-controls', list.id);
    select.setAttribute('aria-expanded', 'true');
    changes.observe(select, {childList: true, subtree: true, attributes: true,
      attributeFilter: ['disabled', 'hidden', 'selected']});
    list.inert = false;
    list.hidden = false;
    place(true);
    if (!owner) return;
    highlight(choices.find(row => +row.dataset.index === select.selectedIndex) || choices[0]);
    if (motionAllowed()) {
      slide = list.animate([
        {opacity: 0, transform: 'translateY(-5px) scaleY(.97)'},
        {opacity: 1, transform: 'none'}
      ], {duration: 195, easing: 'cubic-bezier(.22,.68,.3,1)', fill: 'both'});
      slide.onfinish = event => {
        if (!owner && event.target === slide) hide();
      };
    }
  }

  function commit(row) {
    if (!owner || !choices.includes(row)) return;
    const select = owner;
    const index = +row.dataset.index;
    close();
    if (select.selectedIndex === index) return;
    select.selectedIndex = index;
    select.dispatchEvent(new Event('input', {bubbles: true}));
    select.dispatchEvent(new Event('change', {bubbles: true}));
  }

  // Cancel native activation without swallowing a drag that scrolls the page.
  let tap;
  shell.addEventListener('touchstart', event => {
    tap = event.touches.length === 1 && field(event.target) ? event.touches[0] : null;
  }, {passive: true});
  shell.addEventListener('touchend', event => {
    const end = event.changedTouches[0];
    if (!tap || !event.cancelable || !field(event.target) ||
        Math.hypot(end.clientX - tap.clientX, end.clientY - tap.clientY) > 8) return;
    tap = null;
    event.preventDefault();
    if (owner === event.target) close();
    else open(event.target, true);
  }, {passive: false});
  shell.addEventListener('mousedown', event => {
    if (field(event.target) && event.button === 0) event.preventDefault();
  });
  shell.addEventListener('click', event => {
    if (!field(event.target)) return;
    event.preventDefault();
    if (event.target === owner) close();
    else open(event.target);
  });
  list.addEventListener('mousedown', event => {
    if (event.target !== list) event.preventDefault();
  });
  list.addEventListener('click', event => commit(event.target.closest('[role=option]')));
  shell.addEventListener('keydown', event => {
    if (!field(event.target)) return;
    const key = event.key;
    if (key === 'Tab' || key === 'Escape') {
      if (owner && key === 'Escape') event.preventDefault();
      close();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.isComposing) return;
    const pick = key === 'Enter' || key === ' ' || key === 'F4';
    const search = key.length === 1 && !pick;
    if (!pick && !search && !['ArrowDown','ArrowUp','Home','End','PageDown','PageUp'].includes(key)) return;
    event.preventDefault();
    if (owner && (pick || (event.altKey && key === 'ArrowUp'))) return commit(active);
    if (!owner) {
      open(event.target);
      if (!owner || pick || event.altKey) return;
    }
    const index = choices.indexOf(active);
    if (search) {
      const now = Date.now();
      typed = (now - lastKey < 650 ? typed : '') + key.toLocaleLowerCase();
      lastKey = now;
      const matches = row => row.textContent.trim().toLocaleLowerCase().startsWith(typed);
      highlight(choices.find(matches));
    } else {
      const next = {ArrowDown: index+1, ArrowUp: index-1, Home: 0, End: choices.length-1,
        PageDown: index+6, PageUp: index-6}[key];
      highlight(choices[Math.max(0, Math.min(choices.length-1, next))]);
    }
  });
  function dismiss(event) {
    if (event.target !== owner && !list.contains(event.target)) close();
  }
  document.addEventListener('pointerdown', dismiss, true);
  document.addEventListener('focusin', dismiss);
  document.addEventListener('scroll', event => { if (event.target !== list) place(); }, true);
  window.addEventListener('resize', () => place());
  window.visualViewport?.addEventListener('resize', () => place());
  window.addEventListener('pagehide', close);
  window.addEventListener('blur', close);
})();
