(() => {
  'use strict';
  const protocols = ['http', 'https', 'socks4', 'socks5'];
  function parseProxy(value, selectedProtocol = 'auto', requireAuth = false) {
    const raw = String(value || '').trim();
    const invalid = message => ({ valid: false, message, raw });
    if (!raw) return invalid("Proxy-Details angeben");
    if (/\s/.test(raw)) return invalid("Proxy-Details dürfen keine Leerzeichen oder Leitungsumbrüche enthalten");
    let authority = raw;
    let protocol = selectedProtocol === 'auto' ? null : selectedProtocol;
    if (protocol && !protocols.includes(protocol)) return invalid("Das ausgewählte Protokoll wird nicht unterstützt");
    const scheme = raw.match(/^([a-z][a-z\d+.-]*):\/\//i);
    if (scheme) {
      const explicit = scheme[1].toLowerCase();
      if (!protocols.includes(explicit)) return invalid("Nur HTTP, HTTPS, SOCKS4 und SOCKS5 werden unterstützt");
      if (protocol && protocol !== explicit) return invalid("Das Protokoll im Eintrag entspricht nicht dem ausgewählten Protokoll");
      protocol = explicit;
      authority = raw.slice(scheme[0].length);
    }
    if (scheme && /[/?#]/.test(authority)) return invalid("Die Proxy-Adresse darf keinen Pfad, keine Abfragezeichenfolge oder kein Fragment enthalten.");
    let username = '', password = '', authenticated = false;
    const at = authority.lastIndexOf('@');
    if (at !== -1) {
      const credential = authority.slice(0, at);
      const colon = credential.indexOf(':');
      if (colon < 1 || colon === credential.length - 1 || credential.includes('@')) return invalid("Geben Sie sowohl einen Benutzernamen als auch ein Passwort an");
      username = credential.slice(0, colon);
      password = credential.slice(colon + 1);
      authority = authority.slice(at + 1);
      authenticated = true;
      try { decodeURIComponent(username); decodeURIComponent(password); } catch { return invalid("Die Anmeldeinformationen enthalten eine ungültige prozentuale Kodierung"); }
    }
    const match = authority.match(/^(\[[^\]]+\]|[^:\s]+):(\d+)(?::([^:]+):(.+))?$/);
    if (!match) return invalid("Enter host:port oder ein unterstütztes Format mit vollständigen Anmeldeinformationen");
    const host = match[1];
    const port = Number(match[2]);
    if (!Number.isInteger(port) || port < 1 || port > 65535) return invalid("Der Port muss eine ganze Zahl zwischen 1 und 65535 sein.");
    if (match[3] !== undefined) {
      if (authenticated || scheme) return invalid("Mischen Sie keine Proxy-URL mit Colon-getrennten Anmeldeinformationen");
      username = match[3]; password = match[4]; authenticated = true;
    }
    if (host.startsWith('[')) {
      try {
        const parsed = new URL('http://' + host + ':' + port);
        if (!parsed.hostname.includes(':')) return invalid("Ungültiges IPv6-Adressformat");
      } catch { return invalid("Ungültiges IPv6-Adressformat"); }
    } else {
      if (host.length > 253 || !host.split('.').every(label => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/i.test(label))) return invalid("Ungültiger Hostname oder IPv4-Adressformat");
      if (/^\d+(?:\.\d+)+$/.test(host) && !(host.split('.').length === 4 && host.split('.').every(part => Number(part) <= 255))) return invalid("Ungültiges IPv4-Adressformat");
    }
    if (requireAuth && !authenticated) return invalid("Connected-Device-Abfragen erfordern sowohl einen Benutzernamen als auch ein Passwort");
    return { valid: true, raw, host, port, protocol, authenticated, message: "Host, Port und Anmelderstruktur überprüft" };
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
        error.textContent = "Geben Sie 1-10 Proxies ein, einen pro Zeile.";
        error.hidden = false; input.setAttribute('aria-invalid', 'true'); input.focus(); return;
      }
      const results = entries.map(value => parseProxy(value, selector.value));
      validEntries = results.filter(result => result.valid).map(result => result.raw);
      const fragment = document.createDocumentFragment();
      results.forEach((result, index) => {
        const row = document.createElement('tr');
        const values = [String(index + 1), result.valid ? `${result.host}:${result.port}` : `Entry ${index + 1}`, result.valid ? (result.protocol?.toUpperCase() || "Nicht spezifiziert") : '—', result.valid ? (result.authenticated ? "Beglaubigte Angaben" : "Keine Nachweise") : '—'];
        values.forEach(value => { const cell = document.createElement('td'); cell.textContent = value; row.append(cell); });
        const badgeCell = document.createElement('td');
        const badge = document.createElement('span');
        badge.className = 'tool-result-badge' + (result.valid ? ' is-valid' : '');
        badge.textContent = result.valid ? "Gültige Syntax" : "Ungültige Syntax";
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
      } catch { status.textContent = "Wählen Sie die erforderlichen Proxies manuell aus der obigen Eingabe aus."; }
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
      const result = entries.length === 1 ? parseProxy(entries[0], 'auto', true) : { valid: false, message: "Geben Sie einen vollständigen statischen Wohn-Proxy ein." };
      if (!result.valid) {
        error.textContent = result.message; error.hidden = false; input.setAttribute('aria-invalid', 'true'); input.focus(); return;
      }
      description.textContent = `${result.host}:${result.port} · Credentials supplied.`;
      ready.hidden = false;
    });
    reset();
  }
})();
