import {dump} from './vendor/js-yaml.js';

function requireValid(condition) {
  if (!condition) throw new Error('Invalid proxy endpoint');
}

// Older list entries have no scheme. The existing QR clients treat those as SOCKS5.
// Never infer a protocol from a port or use the exit IP as a connection address.
function endpoint(item, key) {
  requireValid(key === 'ip' || key === 'directIp');
  const value = item[key];
  const gateway = key === 'directIp';
  const node = typeof value === 'object' && value ? value : {};
  const specific = gateway ? item.directProtocol ?? item.gatewayProtocol : item.ipProtocol;
  let type = node.protocol ?? node.type ?? specific ?? item.protocol ?? item.proxyProtocol ?? item.proxyType;
  let server = node.server ?? node.host ?? node.ip;
  let port = node.port ?? (gateway ? item.directPort : undefined) ?? item.port;
  let username = node.username ?? node.user ?? (gateway ? item.directUsername : undefined) ?? item.username ?? item.user;
  let password = node.password ?? (gateway ? item.directPassword : undefined) ?? item.password;
  if (typeof value === 'string') {
    const scheme = /^([a-z][a-z0-9+.-]*):\/\//i.exec(value);
    const address = scheme ? value.slice(scheme[0].length) : value;
    if (scheme) type = scheme[1];
    // Parse legacy passwords as a single tail, including any additional colons.
    const fields = /^(\[[^\]]+\]|[^:@/]+):(\d+)(?::([\s\S]*))?$/.exec(address);
    if (fields) {
      [,server,port] = fields;
      if (fields[3] !== undefined) {
        const credentials = fields[3];
        const split = username && credentials.startsWith(username + ':') ?
          username.length : credentials.indexOf(':');
        requireValid(split > 0);
        username = credentials.slice(0, split);
        password = credentials.slice(split + 1);
      }
    } else if (scheme && address.includes('@')) {
      // URL form uses percent-encoded userinfo. Keep explicit default ports, e.g. :80.
      const uri = /^([^:]*):([^@]*)@(\[[^\]]+\]|[^:@/]+):(\d+)\/?$/.exec(address);
      requireValid(uri);
      username = decodeURIComponent(uri[1]);
      password = decodeURIComponent(uri[2]);
      server = uri[3];
      port = uri[4];
    } else {
      server = address;
    }
  }
  type = String(type ?? 'socks5').toLowerCase().trim();
  requireValid(type === 'socks5' || type === 'http');
  requireValid(typeof server === 'string' && server && !/[\s\\/?#@%]/.test(server));
  if (server.startsWith('[') && server.endsWith(']')) {
    requireValid(server.includes(':'));
    server = server.slice(1, -1);
  }
  if (server.includes(':')) {
    // The URL parser validates the IPv6 literal locally, without resolving it.
    requireValid(/^[\da-f:.]+$/i.test(server) && new URL('http://[' + server + ']').hostname);
  } else {
    requireValid(/^[\p{L}\p{N}._-]+$/u.test(server));
  }
  requireValid(/^\d+$/.test(String(port)) && Number(port) >= 1 && Number(port) <= 65535);
  const proxy = {type, server, port:Number(port)};
  if (username || password) {
    requireValid(typeof username === 'string' && username && typeof password === 'string' && password);
    Object.assign(proxy, {username, password});
  }
  if (type === 'socks5') proxy.udp = false;
  return proxy;
}

function part(value, fallback, proxy) {
  const raw = String(value ?? '').trim();
  if (!raw || [proxy.username, proxy.password].some(secret => secret && raw.includes(secret))) return fallback;
  return raw.replace(/[^\p{L}\p{N}._ -]+/gu, '-').replace(/^[.\s-]+|[.\s-]+$/g, '').slice(0, 44) || fallback;
}

export function createProfile({item, key, product, region, number}) {
  const proxy = endpoint(item, key);
  const title = part(product, 'Proxy', proxy);
  const country = part(item.countryCode || item.country || region, 'Global', proxy);
  const safeId = /^[\p{L}\p{N}_.-]{1,44}$/u.test(String(item.id ?? '')) ? item.id : null;
  const id = part(safeId, 'Node' + number, proxy);
  const filename = ['RedRock', title, country, id].join('-') + '.yaml';
  const route = key === 'directIp' ? 'Gateway' : 'Original';
  const name = [title, country, id, route, proxy.type.toUpperCase()].join(' · ');
  const group = 'REDROCK';
  return {
    filename,
    protocol: proxy.type.toUpperCase(),
    serialize() {
      const config = {
        'mixed-port': 7890,
        'allow-lan': false,
        mode: 'rule',
        'log-level': 'silent',
        proxies: [{name, ...proxy}],
        'proxy-groups': [{name:group, type:'select', 'disable-udp':true, proxies:[name]}],
        rules: ['MATCH,' + group]
      };
      return dump(config, {noRefs:true, lineWidth:-1, forceQuotes:true, quotingType:'"'});
    }
  };
}

export function downloadProfile(profile) {
  const blob = new Blob([profile.serialize()], {type:'application/yaml;charset=utf-8'});
  const link = document.createElement('a');
  link.download = profile.filename;
  link.href = URL.createObjectURL(blob);
  try {
    link.click();
  } finally {
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }
}
