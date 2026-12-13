(() => {
  'use strict';
  const protocols = ['http', 'https', 'socks4', 'socks5'];
  function parseProxy(value, selectedProtocol = 'auto', requireAuth = false) {
    const raw = String(value || '').trim();
    const invalid = message => ({ valid: false, message, raw });
    if (!raw) return invalid("プロキシの詳細");
    if (/\s/.test(raw)) return invalid("プロキシの詳細には、スペースやラインの休憩が含まれません。");
    let authority = raw;
    let protocol = selectedProtocol === 'auto' ? null : selectedProtocol;
    if (protocol && !protocols.includes(protocol)) return invalid("選択したプロトコルはサポートされません。");
    const scheme = raw.match(/^([a-z][a-z\d+.-]*):\/\//i);
    if (scheme) {
      const explicit = scheme[1].toLowerCase();
      if (!protocols.includes(explicit)) return invalid("HTTP、HTTPS、SOCKS4、SOCKS5のみがサポートされています。");
      if (protocol && protocol !== explicit) return invalid("入力のプロトコルは、選択したプロトコルと一致しない。");
      protocol = explicit;
      authority = raw.slice(scheme[0].length);
    }
    if (scheme && /[/?#]/.test(authority)) return invalid("プロキシアドレスには、パス、リクエストライン、またはフレームが含まれません。");
    let username = '', password = '', authenticated = false;
    const at = authority.lastIndexOf('@');
    if (at !== -1) {
      const credential = authority.slice(0, at);
      const colon = credential.indexOf(':');
      if (colon < 1 || colon === credential.length - 1 || credential.includes('@')) return invalid("ユーザー名とパスワードの両方を提供します。");
      username = credential.slice(0, colon);
      password = credential.slice(colon + 1);
      authority = authority.slice(at + 1);
      authenticated = true;
      try { decodeURIComponent(username); decodeURIComponent(password); } catch { return invalid("認証には不適切な割合の暗号化が含まれています。"); }
    }
    const match = authority.match(/^(\[[^\]]+\]|[^:\s]+):(\d+)(?::([^:]+):(.+))?$/);
    if (!match) return invalid("ホスト:ポートまたは完全な認証を含むサポートされたフォーマットを入力します。");
    const host = match[1];
    const port = Number(match[2]);
    if (!Number.isInteger(port) || port < 1 || port > 65535) return invalid("港は1〜65535の間の総数でなければなりません。");
    if (match[3] !== undefined) {
      if (authenticated || scheme) return invalid("プロキシ URL をコロン分離認証と混ぜないでください。");
      username = match[3]; password = match[4]; authenticated = true;
    }
    if (host.startsWith('[')) {
      try {
        const parsed = new URL('http://' + host + ':' + port);
        if (!parsed.hostname.includes(':')) return invalid("IPv6 アドレス形式");
      } catch { return invalid("IPv6 アドレス形式"); }
    } else {
      if (host.length > 253 || !host.split('.').every(label => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(label))) return invalid("ホスト名またはIPv4アドレス形式");
      if (/^\d+(?:\.\d+)+$/.test(host) && !(host.split('.').length === 4 && host.split('.').every(part => Number(part) <= 255))) return invalid("IPv4 アドレス形式");
    }
    if (requireAuth && !authenticated) return invalid("接続されたデバイスリクエストには、ユーザー名とパスワードの両方が必要です。");
    return { valid: true, raw, host, port, protocol, authenticated, message: "ホスト、ポート、クレジット構造がチェック" };
  }
  function uniqueEntries(text) {
    return [...new Set(String(text || '').split(/\r?\n/).map(value => value.trim()).filter(Boolean))];
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = { parseProxy, uniqueEntries };
  if (typeof document === 'undefined') return;

  const proxyForm = document.querySelector('#proxy-format-form');
  if (proxyForm) {
    const input = document.querySelector('#proxy-list');
    const selector = document.querySelector('#proxy-protocol');
    const submit = document.querySelector('#proxy-check-submit');
    const clear = document.querySelector('#proxy-clear');
    const error = document.querySelector('#proxy-form-error');
    const counter = document.querySelector('#proxy-line-count');
    const resultBody = document.querySelector('#proxy-result-body');
    const resultWrap = document.querySelector('#proxy-result-wrap');
    const empty = document.querySelector('#proxy-empty');
    const copy = document.querySelector('#proxy-copy-valid');
    const status = document.querySelector('#proxy-result-status');
    let validEntries = [];
    function reset() {
      const entries = uniqueEntries(input.value);
      counter.textContent = `${entries.length} / 10`;
      submit.disabled = entries.length === 0;
      clear.disabled = input.value.length === 0;
      input.removeAttribute('aria-invalid');
      error.hidden = true;
      resultWrap.hidden = true;
      empty.hidden = false;
      resultBody.replaceChildren();
      copy.disabled = true;
      validEntries = [];
      status.textContent = '';
    }
    input.addEventListener('input', reset);
    selector.addEventListener('change', reset);
    document.querySelector('#proxy-fill-example').addEventListener('click', () => {
      input.value = '203.0.113.10:8080\nproxy.example.com:1080:demo-user:demo-password\nsocks5://demo-user:demo-password@proxy.example.com:1080';
      selector.value = 'auto'; reset(); input.focus();
    });
    clear.addEventListener('click', () => { input.value = ''; reset(); input.focus(); });
    proxyForm.addEventListener('submit', event => {
      event.preventDefault();
      reset();
      const entries = uniqueEntries(input.value);
      if (!entries.length || entries.length > 10) {
        error.textContent = "1〜10プロキシを入力し、1つはラインごとに。";
        error.hidden = false; input.setAttribute('aria-invalid', 'true'); input.focus(); return;
      }
      const results = entries.map(value => parseProxy(value, selector.value));
      validEntries = results.filter(result => result.valid).map(result => result.raw);
      const fragment = document.createDocumentFragment();
      results.forEach((result, index) => {
        const row = document.createElement('tr');
        const values = [String(index + 1), result.valid ? `${result.host}:${result.port}` : `Entry ${index + 1}`, result.valid ? (result.protocol?.toUpperCase() || "指定されていない") : '—', result.valid ? (result.authenticated ? "供給認証" : "認証なし") : '—'];
        values.forEach(value => { const cell = document.createElement('td'); cell.textContent = value; row.append(cell); });
        const badgeCell = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = 'tool-result-badge' + (result.valid ? ' is-valid' : '');
        badge.textContent = result.valid ? "形式は正常です" : "無効合成";
        badgeCell.append(badge); row.append(badgeCell);
        const detail = document.createElement('td'); detail.textContent = result.message; row.append(detail);
        fragment.append(row);
      });
      resultBody.append(fragment);
      resultWrap.hidden = false; empty.hidden = true; copy.disabled = !validEntries.length;
      status.textContent = `Checked ${results.length} entries: ${validEntries.length} have valid syntax; ${results.length - validEntries.length} need changes. No network connectivity test was performed.`;
    });
    copy.addEventListener('click', async () => {
      if (!validEntries.length) return;
      try {
        await navigator.clipboard.writeText(validEntries.join('\n'));
        status.textContent = `Copied ${validEntries.length} entries with valid syntax. The copied text includes the original credentials; keep it secure.`;
      } catch { status.textContent = "コピーできない:上記の入力から必要なプロキシを手動で選択します。"; }
    });
    reset();
  }

  const deviceForm = document.querySelector('#device-format-form');
  if (deviceForm) {
    const input = document.querySelector('#device-proxy');
    const submit = document.querySelector('#device-check-submit');
    const clear = document.querySelector('#device-clear');
    const error = document.querySelector('#device-form-error');
    const ready = document.querySelector('#device-ready');
    const description = document.querySelector('#device-ready-description');
    function reset() {
      submit.disabled = !input.value.trim(); clear.disabled = !input.value;
      input.removeAttribute('aria-invalid'); error.hidden = true; ready.hidden = true;
    }
    input.addEventListener('input', reset);
    document.querySelector('#device-fill-example').addEventListener('click', () => {
      input.value = 'proxy.example.com:1080:demo-user:demo-password'; reset(); input.focus();
    });
    clear.addEventListener('click', () => { input.value = ''; reset(); input.focus(); });
    deviceForm.addEventListener('submit', event => {
      event.preventDefault(); reset();
      const entries = uniqueEntries(input.value);
      const result = entries.length === 1 ? parseProxy(entries[0], 'auto', true) : { valid: false, message: "完全な静的住宅用プロキシを入力します。" };
      if (!result.valid) {
        error.textContent = result.message; error.hidden = false; input.setAttribute('aria-invalid', 'true'); input.focus(); return;
      }
      description.textContent = `${result.host}:${result.port} · Credentials supplied.`;
      ready.hidden = false;
    });
    reset();
  }
})();
