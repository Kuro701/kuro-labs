const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),publicDir=path.join(root,'public');
const input=process.argv[2]?path.resolve(process.argv[2]):publicDir;
const {CONTACT_EMAIL:SUPPORT_EMAIL,DISCORD_INVITE,DISCORD_NAME}=require('./accounts/config.js');
const read=(p)=>JSON.parse(fs.readFileSync(path.join(input,p),'utf8').replace(/^\uFEFF/,''));
const data={products:read('shop/products.json').products,projects:read('projects/projects.json').projects,games:read('games/games.json').games,team:read('team/team.json').members,images:{}};
for(const p of [...data.products,...data.projects,...data.games])if(p.img)data.images[p.img.split('/').pop()]=p.img;
data.images['emblem.webp']='/assets/mark.svg';
const {pages}=require('./pages.cjs')(data);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const routes={home:'/',about:'/about/',games:'/games/',projects:'/projects/',shop:'/shop/',creators:'/creators/',commissions:'/commissions/',team:'/team/',contact:'/contact/'};
const links=(html)=>html.replace(/<button\b([^>]*)>([\s\S]*?)<\/button>/g,(all,attrs,label)=>{
 let m=attrs.match(/data-page="([^"]+)"/),href;
 if(m)href=routes[m[1]];
 else if(m=attrs.match(/data-product="(\d+)"/))href='/shop/'+data.products[+m[1]].slug+'/';
 else if(m=attrs.match(/data-project="(\d+)"/))href='/projects/'+data.projects[+m[1]].slug+'/';
 if(!href)return all;
 return `<a${attrs.replace(/ data-(page|product|project)="[^"]*"/g,'')} href="${href}">${label}</a>`;
}).replace(/<div id="kl-(product|project)-detail"><\/div>/g,'').replace(/href="https:\/\/kurolabs.net(\/[^" ]*)"/g,'href="$1"').replace(/(<img\b[^>]*)(>)/g,'$1 decoding="async"$2');
function nav(active){
 const link=(key,label)=>'<a href="'+routes[key]+'"'+(active===key?' aria-current="page"':'')+'>'+label+'</a>';
 return link('games','Games')+link('shop','Shop')+link('projects','Projects')+link('commissions','Commissions')+
 '<details class="studio-menu"><summary>Studio</summary><div>'+link('about','About Kuro Labs')+link('team','Our team')+link('creators','For creators')+'</div></details>'+link('contact','Contact');
}
function documentHtml(title,description,url,active,body,opts={}){return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)} — Kuro Labs</title><meta name="description" content="${e(description)}"><link rel="canonical" href="https://kurolabs.net${url}"><meta name="theme-color" content="#07050d">${opts.noindex?'<meta name="robots" content="noindex">':''}<link rel="icon" href="/assets/mark.svg"><link rel="stylesheet" href="/assets/studio.css"><link rel="stylesheet" href="/assets/account.css?v=20261027">${(opts.styles||[]).map(f=>`<link rel="stylesheet" href="${f}">`).join('')}<script src="/assets/site.js?v=20261228" defer></script><script src="/assets/account.js?v=20261027" defer></script>${(opts.scripts||[]).map(f=>`<script src="${f}" defer></script>`).join('')}<script src="/assets/halloween-sale.js?v=20261027" defer></script></head>
<body class="kl-page-${active||'utility'}"><div id="kl-techno"><a class="kl-skip" href="#kl-view">Skip to content</a><header class="kl-header"><a class="kl-brand" href="/" aria-label="Kuro Labs home"><img src="/assets/mark.svg" width="36" height="39" alt="">KURO<span class="kl-red">LABS</span></a><button class="kl-menu-toggle" type="button" aria-expanded="false" aria-controls="kl-site-menu">Menu +</button><nav id="kl-site-menu" class="kl-nav" aria-label="Main navigation">${nav(active)}<div class="kl-account" id="kl-account" hidden></div></nav></header>
<main id="kl-view">${links(body)}</main>
<footer class="kl-footer"><div class="kl-footer-brand"><img src="/assets/mark.svg" alt=""><div><strong>KURO<span class="kl-red">LABS</span></strong><p class="kl-mono">Independent digital studio</p><p class="kl-mono kl-footer-help">Support <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a></p></div></div><nav aria-label="Footer"><a href="/games/">Games</a><a href="/leaderboard/">Leaderboard</a><a href="/shop/">Shop</a><a href="/commissions/">Commissions ↗</a><a href="${DISCORD_INVITE}" target="_blank" rel="noopener noreferrer">Discord ↗</a><a href="/rules/">Rules</a><a href="/privacy/">Privacy</a></nav><span class="kl-mono">© ${new Date().getFullYear()} KURO LABS</span></footer></div></body></html>`;}
const written=[];
function write(rel,html){const f=path.join(publicDir,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html);written.push('public/'+rel);}
const descriptions={creators:'Kuro Labs helps small digital creators with product listings, storefronts and promotion, so they can spend more time making things.',team:'The people running Kuro Labs and the creators whose work we help get out into the world.',home:'Kuro Labs helps small digital creators get their work out into the world, and develops games, VRChat assets and software.',about:'Kuro Labs helps small digital creators with listings, storefronts and promotion, and builds VRChat assets, software and games.',games:'Games from Kuro Labs, including Mytheder and other playable browser titles.',projects:'Explore Kuro Labs projects: local AI, creative pipelines and multiplayer games.',shop:'VRChat props and decor. Check product compatibility and buy through Gumroad.',commissions:'Custom software, AI systems, 3D assets, websites and games. Request a project quote.',contact:'Contact Kuro Labs for commissions, asset support and project enquiries.'};
for(const [key,url] of Object.entries(routes))write((key==='home'?'':key==='games'?'games/library/':key+'/')+'index.html',documentHtml(key==='home'?'Games, software and VRChat assets':key[0].toUpperCase()+key.slice(1),descriptions[key],key==="games"?"/games/library/":url,key,pages[key]()));
const back=(section,name)=>`<div class="kl-detail-top"><a class="kl-action" href="/${section}/">← Back to ${section}</a><span class="kl-mono">${section.toUpperCase()} / ${e(name)}</span></div>`;
const link=(url,label,primary=false)=>url?`<a class="kl-action${primary?' kl-primary':''}" href="${e(url)}"${/^https?:/.test(url)?' target="_blank" rel="noopener noreferrer"':''}>${e(label)} ↗</a>`:'';
const specs=rows=>`<dl class="kl-specs">${rows.map(s=>`<div><dt>${e(s[0])}</dt><dd>${e(s[1])}</dd></div>`).join('')}</dl>`;
for(const p of data.products){
 const media=p.video?`<video class="kl-product-video" controls playsinline preload="metadata" poster="${e(p.img)}" aria-label="${e(p.name)} showcase"><source src="${e(p.video)}" type="video/mp4">${link(p.video,'Download showcase video')}</video>`:`<img src="${e(p.img)}" alt="${e(p.name)}">`;
 const body=`<div class="kl-wrap kl-detail-page">${back('shop',p.name)}<article><div class="kl-detail-layout">${media}<div><span class="kl-tag">${e(p.specs[0][1])}</span><h1>${e(p.name)}</h1>${p.creator?`<p class="credit">By ${e(p.creator)}</p>`:""}<p>${e(p.short)}</p><div class="kl-price">${e(p.price)}</div><div class="kl-actions">${link(p.buy,'Buy on Gumroad',true)}${link(p.buy2,'Buy on Jinxxy',true)}</div><p class="kl-buy-note">One-time purchase.</p><p class="kl-buy-note">For product support, email <a href="mailto:${SUPPORT_EMAIL}">${SUPPORT_EMAIL}</a>.</p></div></div><div class="kl-project-body"><h2>About this asset</h2><p style="margin-top:18px">${e(p.long)}</p>${specs(p.specs)}</div></article></div>`;
 write('shop/'+p.slug+'/index.html',documentHtml(p.name,p.short,'/shop/'+p.slug+'/','shop',body));
}
for(const p of data.projects){
 const d=p.detail||{},shot=p.img?`<img src="${e(p.img)}" alt="${e(p.name)}">`:'<div class="kl-game-art">IN DEVELOPMENT</div>';
 const body=`<div class="kl-wrap kl-detail-page">${back('projects',p.name)}<article><div class="kl-detail-layout">${shot}<div><span class="kl-tag">${e(p.status)}</span><h1>${e(p.name)}</h1><p>${e(p.what)}</p><p class="kl-mono">${e((p.stack||[]).join(' / '))}</p><div class="kl-actions">${link(p.repo,'View repository')}${link(p.link,'Open '+p.name)}</div></div></div><div class="kl-project-body">${d.intro?`<p>${e(d.intro)}</p>`:''}${(d.sections||[]).map(s=>`<section class="kl-section"><h2>${e(s.h)}</h2><p style="margin-top:18px">${s.p||''}</p>${s.bullets?`<ul>${s.bullets.map(b=>`<li>${b}</li>`).join('')}</ul>`:''}</section>`).join('')}${d.facts?specs(d.facts):''}${(d.shots||[]).map(s=>`<figure><img class="kl-shot" src="${e(s.src)}" alt="${e(s.cap)}" loading="lazy"><figcaption>${e(s.cap)}</figcaption></figure>`).join('')}</div></article></div>`;
 write('projects/'+p.slug+'/index.html',documentHtml(p.name,p.what,'/projects/'+p.slug+'/','projects',body));
}
write('404.html',documentHtml('Page not found','This page could not be found.','/404.html','',`<div class="kl-wrap"><div class="kl-page-head"><div class="kl-eye">Nothing here / 404</div><h1>Page not found</h1><p>This page doesn’t exist, or it has moved.</p><div class="kl-actions"><a class="kl-action kl-primary" href="/">Back to home</a><a class="kl-action" href="/games/">Explore games</a><a class="kl-action" href="${DISCORD_INVITE}" target="_blank" rel="noopener noreferrer">Ask on Discord ↗</a></div></div></div>`));
const legal=require('./legal.cjs');
write('rules/index.html',documentHtml('Community rules','The rules for Kuro Labs games, online rooms and accounts.','/rules/','',legal.rulesPage()));
write('privacy/index.html',documentHtml('Privacy note','What Kuro Labs does with your data, in plain language.','/privacy/','',legal.privacyPage()));
write('account/index.html',documentHtml('Your account','Your Kuro Labs account.','/account/','',`<div class="kl-wrap kl-legal"><div class="kl-page-head"><div class="kl-eye">Kuro Labs / Account</div><h1>Your account.</h1></div><div id="kl-account-page"><p class="kl-note">Loading…</p></div></div>`,{noindex:true}));
write('leaderboard/index.html',documentHtml('Leaderboard','Top players of the Kuro Labs games.','/leaderboard/','',`<div class="kl-wrap kl-legal"><div class="kl-page-head"><div class="kl-eye">Kuro Labs / Leaderboard</div><h1>Leaderboard.</h1><p>Wins in online rooms with two or more people, for players with an account. Players can hide themselves in their account settings.</p></div><div id="kl-leaderboard-page"><p class="kl-note">Loading…</p></div></div>`,{noindex:true}));
write('admin/index.html',documentHtml('Admin','Kuro Labs administration.','/admin/','',`<div class="kl-wrap kl-legal kl-admin-wide"><div class="kl-page-head"><div class="kl-eye">Kuro Labs / Admin</div><h1>Admin.</h1></div><div id="kl-admin-page"><p class="kl-note">Loading…</p></div></div>`,{noindex:true,styles:['/assets/owner-dashboard.css?v=20261027'],scripts:['/assets/owner-dashboard.js?v=20261027']}));
fs.writeFileSync(path.join(root,'site/generated-files.json'),JSON.stringify(written,null,2)+'\n');
console.log(`Generated ${written.length} pages.`);
