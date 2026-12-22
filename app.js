const $=id=>document.getElementById(id);
const login=$('loginView'),app=$('app');
const auth=firebase.auth(), db=firebase.firestore();
let activityUnsubscribe=null;
function showApp(user){
 login.classList.add('hidden');app.classList.remove('hidden');
 $('userName').textContent=user.displayName||user.email||'User';
 const status=document.querySelector('.status'); if(status) status.innerHTML='<i></i> Firebase connected';
 if(activityUnsubscribe) activityUnsubscribe();
 const feed=db.collection('users').doc(user.uid).collection('activity').orderBy('createdAt','desc').limit(1);
 activityUnsubscribe=feed.onSnapshot(snap=>{const latest=snap.docs[0]?.data();if(latest&&$('pageTitle'))$('pageTitle').title='Last activity: '+(latest.action||'Signed in');},err=>console.warn('Activity listener:',err));
 db.collection('users').doc(user.uid).collection('activity').add({action:'Signed in',createdAt:firebase.firestore.FieldValue.serverTimestamp()}).catch(err=>console.warn('Activity write blocked:',err));
}
function authError(err){$('authMessage').textContent=err.message||'Sign-in failed. Please try again.';}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();$('authMessage').textContent='Signing in…';try{await auth.signInWithEmailAndPassword($('email').value.trim(),$('password').value);}catch(err){authError(err);}});
$('googleLogin').onclick=async()=>{ $('authMessage').textContent='Opening Google sign-in…';try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());}catch(err){authError(err);} };
$('signupBtn').onclick=async()=>{const email=$('email').value.trim(),password=$('password').value;if(!email||password.length<6){$('authMessage').textContent='Enter an email and password with at least 6 characters.';return;}$('authMessage').textContent='Creating account…';try{await auth.createUserWithEmailAndPassword(email,password);}catch(err){authError(err);}};
auth.onAuthStateChanged(user=>{if(user)showApp(user);else{if(activityUnsubscribe)activityUnsubscribe();app.classList.add('hidden');login.classList.remove('hidden');}});
$('logout').onclick=()=>auth.signOut();
function page(name){document.querySelectorAll('.page').forEach(p=>p.classList.add('hidden'));$(name+'Page').classList.remove('hidden');document.querySelectorAll('.nav').forEach(n=>n.classList.toggle('active',n.dataset.page===name));$('pageTitle').textContent=({overview:'Overview',network:'Networking tools',security:'Security tools',developer:'Developer tools'})[name];}
document.querySelectorAll('.nav').forEach(n=>n.onclick=()=>page(n.dataset.page));
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>page(b.dataset.goto));
document.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>{let key=b.dataset.open;let target={ip:'network',password:'security',hash:'security',json:'developer'}[key];page(target);setTimeout(()=>{let el=$(key==='ip'?'ipTool':key==='password'?'pwInput':key==='hash'?'hashInput':'jsonInput');el?.scrollIntoView({behavior:'smooth',block:'center'});el?.focus?.()},50)});
$('themeBtn').onclick=()=>document.body.classList.toggle('light');
function ipToInt(ip){return ip.split('.').reduce((a,x)=>(a*256+Number(x))>>>0,0)>>>0}
function intToIp(n){return [n>>>24,(n>>>16)&255,(n>>>8)&255,n&255].join('.')}
$('calcIp').onclick=()=>{try{let [ip,prefixText]=$('cidr').value.trim().split('/');let oct=ip.split('.');let p=Number(prefixText);if(oct.length!==4||oct.some(x=>!/^\\d+$/.test(x)||+x>255)||!Number.isInteger(p)||p<0||p>32)throw Error('Enter a valid IPv4/CIDR, such as 192.168.1.10/24');let n=ipToInt(ip),mask=p===0?0:(0xffffffff<<(32-p))>>>0,network=(n&mask)>>>0,broadcast=(network|(~mask>>>0))>>>0,hosts=p>=31?0:Math.max(0,2**(32-p)-2);$('ipResult').textContent=`IP address: ${ip}\\nPrefix: /${p}\\nSubnet mask: ${intToIp(mask)}\\nNetwork address: ${intToIp(network)}\\nBroadcast address: ${intToIp(broadcast)}\\nFirst usable: ${p>=31?'N/A':intToIp(network+1)}\\nLast usable: ${p>=31?'N/A':intToIp(broadcast-1)}\\nUsable hosts: ${hosts}`;}catch(e){$('ipResult').textContent=e.message}};
$('dnsBtn').onclick=async()=>{let d=$('dnsDomain').value.trim(),t=$('dnsType').value;if(!/^(?=.{1,253}$)[a-zA-Z0-9.-]+$/.test(d)){ $('dnsResult').textContent='Enter a valid domain name.';return;}$('dnsResult').textContent='Looking up…';try{let r=await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(d)}&type=${t}`,{headers:{accept:'application/dns-json'}});if(!r.ok)throw Error('DNS service returned '+r.status);let j=await r.json();$('dnsResult').textContent=(j.Answer||[]).map(x=>`${x.name}  TTL ${x.TTL}\\n${x.data}`).join('\\n\\n')||'No records returned for this query.';}catch(e){$('dnsResult').textContent='Lookup failed: '+e.message+'\\nCheck your internet connection.'}};
$('pwInput').oninput=()=>{let p=$('pwInput').value,s=0;if(p.length>=8)s++;if(p.length>=12)s++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p))s++;if(/\\d/.test(p))s++;if(/[^A-Za-z0-9]/.test(p))s++;let labels=['Very weak','Weak','Fair','Good','Strong','Very strong'];$('pwMeter').style.width=(s/5*100)+'%';$('pwResult').textContent=p?`${labels[s]} (${s}/5 checks)\\nLength: ${p.length} characters\\nUse a unique passphrase and a password manager.`:'Your password is checked locally and is never sent.'};
$('hashBtn').onclick=async()=>{let data=$('hashInput').value;try{let bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data));$('hashResult').textContent=Array.from(new Uint8Array(bytes)).map(b=>b.toString(16).padStart(2,'0')).join('');}catch(e){$('hashResult').textContent='Web Crypto unavailable. Use HTTPS or localhost.'}};
$('urlBtn').onclick=()=>{try{let u=new URL($('urlInput').value);$('urlResult').textContent=`Protocol: ${u.protocol}\\nHost: ${u.host}\\nHostname: ${u.hostname}\\nPort: ${u.port||'(default)'}\\nPath: ${u.pathname}\\nQuery: ${u.search||'(none)'}\\nFragment: ${u.hash||'(none)'}`;}catch(e){$('urlResult').textContent='Enter a complete valid URL, including https://'}};
function jsonAction(minify){try{let v=JSON.parse($('jsonInput').value);$('jsonResult').textContent=JSON.stringify(v,nullify?0:2)}catch(e){$('jsonResult').textContent='Invalid JSON: '+e.message}}let nullify=false;
$('formatJson').onclick=()=>{try{$('jsonResult').textContent=JSON.stringify(JSON.parse($('jsonInput').value),null,2)}catch(e){$('jsonResult').textContent='Invalid JSON: '+e.message}};
$('minifyJson').onclick=()=>{try{$('jsonResult').textContent=JSON.stringify(JSON.parse($('jsonInput').value))}catch(e){$('jsonResult').textContent='Invalid JSON: '+e.message}};
$('b64Encode').onclick=()=>{try{$('b64Result').textContent=btoa(unescape(encodeURIComponent($('b64Input').value)))}catch(e){$('b64Result').textContent=e.message}};
$('b64Decode').onclick=()=>{try{$('b64Result').textContent=decodeURIComponent(escape(atob($('b64Input').value.trim())))}catch(e){$('b64Result').textContent='Invalid Base64 input.'}};
