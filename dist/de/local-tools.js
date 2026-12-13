(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const status = byId('local-status');

  async function copy(text, field) {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Kopiert ins Clipboard.";
    } catch {
      // Leave the text selected even if clipboard access is unavailable.
      if (field) {
        field.focus();
        field.select();
      } else {
        const range = document.createRange();
        range.selectNodeContents(byId('env-report'));
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      status.textContent = "Text ausgewählt. Kopieren Sie ihn manuell.";
    }
  }

  const input = byId('shuffle-input');
  if (input) {
    const output = byId('shuffle-output');
    const shuffle = byId('shuffle-run');
    const clear = byId('shuffle-clear');
    const copyButton = byId('shuffle-copy');
    const download = byId('shuffle-download');
    const lines = () => input.value.split(/\r\n?|\n/).filter(line => line.trim());

    const example = byId('shuffle-example');

    function resetResult() {
      const count = lines().length;
      byId('input-count').textContent = count;
      byId('output-count').textContent = '0';
      shuffle.disabled = count < 2;
      byId('shuffle-label').textContent = "Mischen";
      example.disabled = count > 0;
      clear.disabled = !input.value;
      copyButton.disabled = download.disabled = true;
      output.value = '';
      status.textContent = count === 1 ? "Füge mindestens einen weiteren Eintrag hinzu." : '';
    }
    input.addEventListener('input', resetResult);
    example.addEventListener('click', () => {
      input.value = [
        '192.0.2.10:8080', 'us.example.com:1080', '198.51.100.7:8000',
        'de.example.com:3128', '203.0.113.15:8080', 'jp.example.com:1080'
      ].join('\n');
      resetResult();
      input.focus();
    });
    clear.addEventListener('click', () => {
      input.value = '';
      resetResult();
      input.focus();
    });
    shuffle.addEventListener('click', () => {
      const rows = lines();
      if (rows.length < 2) return resetResult();
      const previous = output.value || rows.join('\n');
      if (rows.every(row => row === rows[0])) {
        status.textContent = "Jede Zeile ist identisch. Fügen Sie einen anderen Eintrag zum Mischen hinzu.";
        return;
      }
      // Fisher–Yates on entire lines. Avoid returning the last visible order.
      for (let attempt = 0; attempt < 8; attempt++) {
        for (let i = rows.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [rows[i], rows[j]] = [rows[j], rows[i]];
        }
        if (rows.join('\n') !== previous) break;
      }
      if (rows.join('\n') === previous) {
        const other = rows.findIndex(row => row !== rows[0]);
        [rows[0], rows[other]] = [rows[other], rows[0]];
      }
      output.value = rows.join('\n');
      output.scrollTop = 0;
      byId('output-count').textContent = rows.length;
      byId('shuffle-label').textContent = "Erneut mischen";
      copyButton.disabled = download.disabled = false;
      status.textContent = "Ihre ursprüngliche Liste ist unverändert.";
    });
    copyButton.addEventListener('click', () => copy(output.value, output));
    download.addEventListener('click', () => {
      if (!output.value) return;
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([output.value], { type: 'text/plain;charset=utf-8' }));
      link.download = 'redrock-proxies.txt';
      document.body.append(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      status.textContent = "TXT-Datei erstellt. Behalten Sie sie privat.";
    });
    // Do not restore credentials when navigating back to a cached document.
    window.addEventListener('pagehide', () => {
      input.value = '';
      resetResult();
    });
    resetResult();
  }

  const report = byId('env-report');
  if (report) {
    const yesNo = value => value == null ? null : value ? "Ja" : "Nein";
    const dimensions = (width, height) => width && height ? width + ' × ' + height + ' px' : null;
    function browser() {
      const brands = [
        ['Edge', /Edg(?:A|iOS)?\/(\d+)/], ['Opera', /OPR\/(\d+)/],
        ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/], ['Chrome', /(?:Chrome|CriOS)\/(\d+)/],
        ['Safari', /Version\/(\d+).*Safari/]
      ];
      for (const [name, regex] of brands) {
        const match = navigator.userAgent.match(regex);
        if (match) return name + ' ' + match[1];
      }
    }
    function platform() {
      if (navigator.userAgentData?.platform) return navigator.userAgentData.platform;
      const ua = navigator.userAgent;
      if (/Android/.test(ua)) return 'Android';
      if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'iOS / iPadOS';
      if (/Windows/.test(ua)) return 'Windows';
      if (/Macintosh/.test(ua)) return 'macOS';
      if (/CrOS/.test(ua)) return 'ChromeOS';
      if (/Linux/.test(ua)) return 'Linux';
      return navigator.platform;
    }
    function refresh() {
      const now = new Date();
      const offset = -now.getTimezoneOffset();
      const pad = n => String(n).padStart(2, '0');
      const values = {
        platform, browser,
        processors: () => navigator.hardwareConcurrency,
        touch: () => yesNo(navigator.maxTouchPoints == null ? null : navigator.maxTouchPoints > 0),
        language: () => navigator.language,
        locale: () => Intl.DateTimeFormat().resolvedOptions().locale,
        zone: () => Intl.DateTimeFormat().resolvedOptions().timeZone,
        offset: () => 'UTC' + (offset < 0 ? '−' : '+') + pad(Math.floor(Math.abs(offset) / 60)) + ':' + pad(Math.abs(offset) % 60),
        display: () => dimensions(screen.width, screen.height),
        viewport: () => dimensions(innerWidth, innerHeight),
        ratio: () => devicePixelRatio && Number(devicePixelRatio.toFixed(2)) + '×',
        depth: () => screen.colorDepth && screen.colorDepth + ' bit',
        cookies: () => yesNo(navigator.cookieEnabled),
        secure: () => yesNo(window.isSecureContext),
        online: () => yesNo(navigator.onLine),
        pdf: () => yesNo(navigator.pdfViewerEnabled)
      };
      for (const cell of report.querySelectorAll('[data-reading]')) {
        let value;
        try { value = values[cell.dataset.reading](); } catch { /* A privacy setting can hide a field. */ }
        cell.textContent = value || "Nicht verfügbar";
      }
      byId('env-time').dateTime = now.toISOString();
      byId('env-time').textContent = now.toLocaleTimeString();
    }
    byId('env-refresh').addEventListener('click', () => {
      refresh();
      status.textContent = "Systeminformationen aktualisiert.";
    });
    byId('env-copy').addEventListener('click', () => {
      const parts = [...report.querySelectorAll('section')].map(section => {
        const lines = [...section.querySelectorAll('dl > div')].map(row =>
          row.firstElementChild.textContent + ': ' + row.lastElementChild.textContent);
        return [section.querySelector('h2').textContent, ...lines].join('\n');
      });
      copy(parts.join('\n\n'));
    });
    refresh();
  }
})();
