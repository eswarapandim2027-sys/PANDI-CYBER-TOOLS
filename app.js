const $ = id => document.getElementById(id);
const app = $('app');

function page(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  $(name + 'Page').classList.remove('hidden');
  document.querySelectorAll('.nav').forEach(n => n.classList.toggle('active', n.dataset.page === name));
  $('pageTitle').textContent = ({overview:'Overview',network:'Networking tools',security:'Security tools',developer:'Developer tools'})[name];
}
document.querySelectorAll('.nav').forEach(n => n.onclick = () => page(n.dataset.page));
document.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => page(b.dataset.goto));
document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => {
  const key = b.dataset.open;
  const target = {ip:'network',password:'security',hash:'security',json:'developer'}[key];
  page(target);
  setTimeout(() => {
    const el = $(key === 'ip' ? 'ipTool' : key === 'password' ? 'pwInput' : key === 'hash' ? 'hashInput' : 'jsonInput');
    el?.scrollIntoView({behavior:'smooth',block:'center'});
    el?.focus?.();
  }, 50);
});
$('themeBtn').onclick = () => document.body.classList.toggle('light');

function ipToInt(ip) {
  return ip.split('.').reduce((a, x) => (a * 256 + Number(x)) >>> 0, 0) >>> 0;
}
function intToIp(n) {
  return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}
$('calcIp').onclick = () => {
  try {
    const [ip, prefixText] = $('cidr').value.trim().split('/');
    const oct = ip.split('.');
    const p = Number(prefixText);
    if (oct.length !== 4 || oct.some(x => !/^\d+$/.test(x) || Number(x) > 255) || !Number.isInteger(p) || p < 0 || p > 32) {
      throw Error('Enter a valid IPv4/CIDR, such as 192.168.1.10/24');
    }
    const n = ipToInt(ip), mask = p === 0 ? 0 : (0xffffffff << (32-p)) >>> 0;
    const network = (n & mask) >>> 0, broadcast = (network | (~mask >>> 0)) >>> 0;
    const hosts = p >= 31 ? 0 : Math.max(0, 2 ** (32-p) - 2);
    $('ipResult').textContent = `IP address: ${ip}\nPrefix: /${p}\nSubnet mask: ${intToIp(mask)}\nNetwork address: ${intToIp(network)}\nBroadcast address: ${intToIp(broadcast)}\nFirst usable: ${p >= 31 ? 'N/A' : intToIp(network+1)}\nLast usable: ${p >= 31 ? 'N/A' : intToIp(broadcast-1)}\nUsable hosts: ${hosts}`;
  } catch (e) { $('ipResult').textContent = e.message; }
};
$('dnsBtn').onclick = async () => {
  const d = $('dnsDomain').value.trim(), t = $('dnsType').value;
  if (!/^(?=.{1,253}$)[a-zA-Z0-9.-]+$/.test(d)) { $('dnsResult').textContent = 'Enter a valid domain name.'; return; }
  $('dnsResult').textContent = 'Looking up…';
  try {
    const r = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(d)}&type=${t}`, {headers:{accept:'application/dns-json'}});
    if (!r.ok) throw Error('DNS service returned ' + r.status);
    const j = await r.json();
    $('dnsResult').textContent = (j.Answer || []).map(x => `${x.name}  TTL ${x.TTL}\n${x.data}`).join('\n\n') || 'No records returned for this query.';
  } catch (e) { $('dnsResult').textContent = 'Lookup failed: ' + e.message + '\nCheck your internet connection.'; }
};
$('pwInput').oninput = () => {
  const p = $('pwInput').value; let s = 0;
  if (p.length >= 8) s++; if (p.length >= 12) s++;
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
  if (/\d/.test(p)) s++; if (/[^A-Za-z0-9]/.test(p)) s++;
  const labels = ['Very weak','Weak','Fair','Good','Strong','Very strong'];
  $('pwMeter').style.width = (s/5*100) + '%';
  $('pwResult').textContent = p ? `${labels[s]} (${s}/5 checks)\nLength: ${p.length} characters\nUse a unique passphrase and a password manager.` : 'Your password is checked locally and is never sent.';
};
$('hashBtn').onclick = async () => {
  try {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode($('hashInput').value));
    $('hashResult').textContent = Array.from(new Uint8Array(bytes)).map(b => b.toString(16).padStart(2,'0')).join('');
  } catch (e) { $('hashResult').textContent = 'Web Crypto unavailable. Use HTTPS or localhost.'; }
};
$('urlBtn').onclick = () => {
  try {
    const u = new URL($('urlInput').value);
    $('urlResult').textContent = `Protocol: ${u.protocol}\nHost: ${u.host}\nHostname: ${u.hostname}\nPort: ${u.port || '(default)'}\nPath: ${u.pathname}\nQuery: ${u.search || '(none)'}\nFragment: ${u.hash || '(none)'}`;
  } catch (e) { $('urlResult').textContent = 'Enter a complete valid URL, including https://'; }
};
$('formatJson').onclick = () => {
  try { $('jsonResult').textContent = JSON.stringify(JSON.parse($('jsonInput').value), null, 2); }
  catch (e) { $('jsonResult').textContent = 'Invalid JSON: ' + e.message; }
};
$('minifyJson').onclick = () => {
  try { $('jsonResult').textContent = JSON.stringify(JSON.parse($('jsonInput').value)); }
  catch (e) { $('jsonResult').textContent = 'Invalid JSON: ' + e.message; }
};
$('b64Encode').onclick = () => {
  try { $('b64Result').textContent = btoa(unescape(encodeURIComponent($('b64Input').value))); }
  catch (e) { $('b64Result').textContent = e.message; }
};
$('b64Decode').onclick = () => {
  try { $('b64Result').textContent = decodeURIComponent(escape(atob($('b64Input').value.trim()))); }
  catch (e) { $('b64Result').textContent = 'Invalid Base64 input.'; }
};
