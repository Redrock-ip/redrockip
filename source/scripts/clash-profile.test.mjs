// Set MIHOMO_BIN to include offline validation by the installed core.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, rmSync, writeFileSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {createProfile} from '../dist/assets/clash-profile.js';
import {load} from '../dist/assets/vendor/js-yaml.js';

const base = {
  id: 'AI-07', country: 'US', outIp: '198.51.100.20',
  ip: '192.0.2.10:8080:user#one:p@ss: "x" # []\\密码',
  directIp: 'http://name%3A%40%23:p%20%25%3A%40@gateway.example.invalid:80'
};
const profile = (key, item=base) => createProfile({
  item, key, product:'AI 专线', region:'美国', number:7
});

function inspect(result) {
  const config = load(result.serialize());
  assert.equal(config['allow-lan'], false);
  assert.equal(config.mode, 'rule');
  assert.equal(config['log-level'], 'silent');
  assert.ok(!('tun' in config) && !('system-proxy' in config));
  assert.equal(config.proxies.length, 1);
  assert.equal(config['proxy-groups'].length, 1);
  const [node] = config.proxies, [group] = config['proxy-groups'];
  assert.equal(group.type, 'select');
  assert.notEqual(group.name, node.name);
  assert.deepEqual(group.proxies, [node.name]);
  assert.deepEqual(config.rules, ['MATCH,' + group.name]);
  assert.equal(group['disable-udp'], true);
  assert.notEqual(node.udp, true);
  assert.equal(typeof node.port, 'number');
  for (const credential of [node.username, node.password].filter(Boolean)) {
    assert.ok(!result.filename.includes(credential));
    assert.ok(!node.name.includes(credential));
  }
  return node;
}

test('original IP and gateway retain their own address, port, credentials and protocol', () => {
  const original = profile('ip'), gateway = profile('directIp');
  assert.equal(original.filename, 'RedRock-AI 专线-US-AI-07.yaml');
  const a = inspect(original), b = inspect(gateway);
  assert.notEqual(a.name, b.name);
  assert.deepEqual([a.type, a.server, a.port, a.username, a.password, a.udp],
    ['socks5', '192.0.2.10', 8080, 'user#one', 'p@ss: "x" # []\\密码', false]);
  assert.deepEqual([b.type, b.server, b.port, b.username, b.password],
    ['http', 'gateway.example.invalid', 80, 'name:@#', 'p %:@']);
});

test('structured credentials and IPv6 survive serialization without YAML coercion', () => {
  for (const type of ['HTTP','SOCKS5']) {
    for (const password of ['0123','true','null','@secret#{}','\t "YAML":\n  - *foo\n','中文 \\ $ # : \u2028 ']) {
      const username = 'name:中文#"@[]';
      const node = inspect(profile('ip', {...base, ip:{
        server:'2001:db8::7', port:'443', username, password, protocol:type
      }}));
      assert.deepEqual([node.type,node.server,node.port,node.username,node.password],
        [type.toLowerCase(),'2001:db8::7',443,username,password]);
    }
  }
});

test('endpoint metadata wins over row defaults and credentials never become filenames', () => {
  const item = {...base, id:'../../user#one', protocol:'http', directProtocol:'socks5',
    directIp:'[2001:db8::7]:9000:agent:token:with:colons'};
  const a = profile('ip',item);
  assert.equal(inspect(a).type, 'http');
  assert.equal(a.filename,'RedRock-AI 专线-US-Node7.yaml');
  const b = inspect(profile('directIp',item));
  assert.deepEqual([b.type,b.server,b.password], ['socks5','2001:db8::7','token:with:colons']);
  const noAuth = inspect(profile('ip',{...item, ip:'http://proxy.example.invalid:80'}));
  assert.ok(!('username' in noAuth) && !('password' in noAuth));
});

test('invalid or missing endpoints are never replaced with another address', () => {
  for (const ip of [undefined,'','host:0:u:p','host:65536:u:p','host:bad:u:p',
    'host:80:missing','host:80::p','host:80:user:','ssh://host:22:user:p','[not-ip]:80:u:p']) {
    assert.throws(() => profile('ip',{...base,ip}));
  }
  assert.throws(() => profile('outIp'));
  assert.throws(() => profile('directIp',{...base,directIp:''}));
  assert.throws(() => profile('ip',{...base,protocol:'unsupported'}));
});

test('release and preview ship the same serializer and generator', () => {
  for (const file of ['clash-profile.js','vendor/js-yaml.js']) {
    assert.deepEqual(readFileSync(new URL('../dist/assets/'+file,import.meta.url)),
      readFileSync(new URL('../../dist/assets/'+file,import.meta.url)));
  }
});

test('Mihomo parses both profiles offline', {skip:!process.env.MIHOMO_BIN}, () => {
  const dir = mkdtempSync(join(tmpdir(), 'redrock-mihomo-'));
  try {
    for (const key of ['ip','directIp']) {
      const file = join(dir, key+'.yaml');
      writeFileSync(file, profile(key).serialize());
      const check = spawnSync(process.env.MIHOMO_BIN, ['-t','-d',dir,'-f',file], {timeout:10000});
      assert.equal(check.status, 0, 'Mihomo validation failed for ' + key);
    }
  } finally {
    rmSync(dir, {recursive:true,force:true});
  }
});
