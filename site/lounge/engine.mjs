// Generated from Kuro Lounge 07a. All mutable room data is instance-local.
function randomInt(min,max){
 if(max===undefined){max=min;min=0}
 const span=max-min,limit=4294967296-4294967296%span;
 let n;do{n=crypto.getRandomValues(new Uint32Array(1))[0]}while(n>=limit);
 return min+n%span
}
const randomUUID=()=>crypto.randomUUID();
// Match Mytheder's join field. Only invite codes are normalized, never seat keys.
function normalizeCode(raw){
 return String(raw??'').toUpperCase().replace(/[\s_-]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'').slice(0,5)
}
const alphabet='0123456789ABCDEFGHJKMNPQRSTUVWXYZ';
function roomCode(rooms){
 let code;
 do{code=Array.from({length:5},()=>alphabet[randomInt(alphabet.length)]).join('')}while(rooms.has(code));
 return code
}

export {normalizeCode,roomCode};
const catalog={
 mask:[['Antique gold','#ab8553',0],['Porcelain','#e9d7af',0],['Gunmetal','#536465',0],['Rose gold','#ba795d',20],['Obsidian','#272337',40],['Sterling','#cad7de',60]],
 coat:[['Midnight','#172034',0],['Pine','#0e352e',0],['Bordeaux','#4e1f28',0],['Ivory','#d5c7ac',30],['Sapphire','#1b4266',20],['Black velvet','#131218',40]],
 tie:[['Champagne','#c29a5a',0],['Garnet','#882d38',0],['Jade','#287769',0],['Silver','#b4c3cd',10],['Copper','#b06138',10]],
 cut:[['Necktie','#c1a977',0],['Bow tie','#c1a977',0],['Cravat','#c1a977',20]],
 pin:[['Gold stud','#ddb167',0],['Onyx brooch','#242424',10],['Ruby brooch','#be2038',20]]
};

export function guestModel(saved){
 function profile(){return saved||{points:0,wins:0,played:0,games:{who:0,cards:0,dice:0},owned:[],look:{mask:0,coat:0,tie:0,cut:0,pin:0}}}
 const save=(_,p)=>p;
 function outfit(id,slot,index,buy){
 if(!Object.hasOwn(catalog,slot)||!Number.isInteger(index)||!catalog[slot][index])throw Error('Choose an option.');
 const p=profile(id),price=catalog[slot][index][2],sku=slot+':'+index;
 if(price&&!p.owned.includes(sku)){
  if(!buy||p.points<price)throw Error('Not enough points.');
  p.points-=price;p.owned.push(sku)
 }
 p.look[slot]=index;return save(id,p)
}

 return {profile,outfit};
}
const other=(()=>{
 const [black,white]="The concierge promised absolute discretion. Then came ___.|Recepční slíbil naprostou diskrétnost. Pak přišlo tohle: ___.|Recepčný sľúbil úplnú diskrétnosť. Potom prišlo toto: ___.\nThe penthouse has one rule. Never bring ___.|V apartmá platí jedno pravidlo. Nikdy nenos ___.|V apartmáne platí jedno pravidlo. Nikdy nenos ___.\nMy entire retirement plan is ___.|Můj plán na důchod? ___.|Môj plán na dôchodok? ___.\nThe wedding was going well until somebody mentioned ___.|Svatba probíhala dobře, dokud někdo nezmínil ___.|Svadba prebiehala dobre, kým niekto nespomenul ___.\nFirst prize was ___. Second prize was two of them.|První cena: ___. Druhá cena: totéž dvakrát.|Prvá cena: ___. Druhá cena: to isté dvakrát.\nThe real reason we met in this room? ___ and ___.|Proč jsme se tu vlastně sešli? ___ a ___.|Prečo sme sa tu vlastne stretli? ___ a ___.\nMy lawyer has asked me to stop calling ___ a business expense.|Právník mi poradil vyškrtnout z nákladů položku „___“.|Právnik mi poradil vyškrtnúť z nákladov položku „___“.\nA great first date starts with ___ and ends with ___.|Ideální první rande začíná takhle: ___. A končí takhle: ___.|Ideálne prvé rande začína takto: ___. A končí takto: ___.\nThe hotel charged me extra for ___.|Hotel mi naúčtoval příplatek za ___.|Hotel mi naúčtoval príplatok za ___.\nBehind the bookshelf we found ___.|Za knihovnou jsme našli ___.|Za knižnicou sme našli ___.\nMy autobiography in three chapters: ___, ___, ___.|Můj život ve třech kapitolách: ___, ___, ___.|Môj život v troch kapitolách: ___, ___, ___.\nWhat made the night train stop in the middle of nowhere? ___|Proč noční vlak zastavil uprostřed polí? ___|Prečo nočný vlak zastavil uprostred poľa? ___\nWe ran out of champagne. The bartender suggested ___.|Došlo šampaňské. Barman navrhl ___.|Došlo šampanské. Barman navrhol ___.\nAt midnight the masks come off, revealing ___.|O půlnoci padají masky a pod nimi je ___.|O polnoci padajú masky a pod nimi je ___.\nThe new company benefit is ___.|Nový firemní benefit: ___.|Nový firemný benefit: ___.\nMy search history before and after Prague: ___ / ___.|Historie hledání před Prahou a po ní: ___ / ___.|História vyhľadávania pred Prahou a po nej: ___ / ___.\nTonight’s tasting menu pairs ___ with ___.|Dnešní degustační menu: ___ a k tomu ___.|Dnešné degustačné menu: ___ a k tomu ___.\nI went to the auction for art and came home with ___.|Na aukci jsem chtěl obraz. Místo něj mám ___.|Na aukcii som chcel obraz. Namiesto neho mám ___.\nThe captain says there is no need to panic about ___.|Kapitán vzkazuje, že ___ není důvod k panice.|Kapitán odkazuje, že ___ nie je dôvod na paniku.\nNobody expected ___ to win the election.|Nečekaný vítěz voleb: ___.|Nečakaný víťaz volieb: ___.\nI have three weaknesses: ___, ___ and ___.|Mám tři slabosti: ___, ___ a ___.|Mám tri slabosti: ___, ___ a ___.\nOur most convincing alibi so far is ___.|Naše zatím nejlepší alibi: ___.|Naše zatiaľ najlepšie alibi: ___.\nWhat was actually in the briefcase? ___|Co doopravdy bylo v tom kufříku? ___|Čo naozaj bolo v tom kufríku? ___\nThe password to the secret club is ___.|Heslo do tajného klubu je ___.|Heslo do tajného klubu je ___.\nThe last thing I remember before the lights went out was ___.|Poslední vzpomínka před výpadkem proudu: ___.|Posledná spomienka pred výpadkom prúdu: ___.\nI traded ___ for ___ and I stand by it.|Výměny ___ za ___ rozhodně nelituju.|Výmenu ___ za ___ rozhodne neľutujem.\nTonight the orchestra will perform a piece inspired by ___.|Inspirace pro dnešní koncert: ___.|Inšpirácia na dnešný koncert: ___.\nThe missing page of the guest book simply said ___.|Na chybějící stránce knihy hostů stálo jen ___.|Na chýbajúcej strane knihy hostí stálo iba ___.\nThe detective found two clues: ___ and ___.|Detektiv našel dvě stopy: ___ a ___.|Detektív našiel dve stopy: ___ a ___.\nWhat finally got me banned from the group chat? ___|Za co mě nakonec vyhodili ze skupinového chatu? ___|Za čo ma nakoniec vyhodili zo skupinového chatu? ___\n---\nAn unpaid intern in a tuxedo|Stážista ve smokingu bez výplaty|Stážista v smokingu bez výplaty\nA suspiciously warm envelope|Podezřele teplá obálka|Podozrivo teplá obálka\nAn emotional support pigeon|Holub pro psychickou podporu|Holub na psychickú podporu\nThree raccoons with a business plan|Tři mývalové s podnikatelským plánem|Tri medvedíky čistotné s podnikateľským plánom\nA voicemail from tomorrow|Hlasovka ze zítřka|Hlasovka zo zajtrajška\nA strongly worded napkin|Důrazný vzkaz na ubrousku|Dôrazný odkaz na obrúsku\nA gold-plated parking ticket|Pozlacená pokuta za parkování|Pozlátená pokuta za parkovanie\nThe last tram to nowhere|Poslední tramvaj do nikam|Posledná električka do neznáma\nA family feud over potato salad|Rodinná hádka o bramborový salát|Rodinná hádka o zemiakový šalát\nCold pizza at sunrise|Studená pizza za úsvitu|Studená pizza na úsvite\nAn anonymous tip from my mother|Anonymní tip od mámy|Anonymný tip od mamy\nThe entire brass section|Celá žesťová sekce|Celá dychová sekcia\nA completely legal suitcase|Naprosto legální kufr|Úplne legálny kufor\nA rented personality|Vypůjčená osobnost|Požičaná osobnosť\nThe ghost of my previous haircut|Duch mého minulého účesu|Duch môjho minulého účesu\nA velvet tracksuit|Sametová teplákovka|Zamatová tepláková súprava\nA motivational speech in an elevator|Motivační proslov ve výtahu|Motivačný prejav vo výťahu\nA yacht with no reverse gear|Jachta bez zpátečky|Jachta bez spiatočky\nA printer that can smell fear|Tiskárna, která vycítí strach|Tlačiareň, ktorá vycíti strach\nA violin solo nobody ordered|Nevyžádané houslové sólo|Nevyžiadané husľové sólo\nA private detective on a scooter|Soukromé očko na koloběžce|Súkromný detektív na kolobežke\nA mysterious second breakfast|Záhadná druhá snídaně|Záhadné druhé raňajky\nThe last clean fork|Poslední čistá vidlička|Posledná čistá vidlička\nA tax return written in crayon|Daňové přiznání psané voskovkou|Daňové priznanie písané voskovkou\nA handshake that lasted too long|Příliš dlouhý stisk ruky|Príliš dlhé podanie ruky\nA committee of exes|Komise bývalých partnerů|Komisia bývalých partnerov\nOne very confident duck|Jedna velmi sebevědomá kachna|Jedna veľmi sebavedomá kačka\nA passive-aggressive fruit basket|Pasivně agresivní koš ovoce|Pasívne agresívny košík ovocia\nA five-star panic attack|Pětihvězdičková panika|Päťhviezdičková panika\nA vintage fax machine|Historický fax|Historický fax\nUnlimited breadsticks|Nekonečná zásoba tyčinek|Nekonečná zásoba tyčiniek\nAn extremely local celebrity|Místní celebrita z vedlejšího vchodu|Miestna celebrita z vedľajšieho vchodu\nA secret tunnel to the bakery|Tajný tunel do pekárny|Tajný tunel do pekárne\nThe worst magician in Vienna|Nejhorší kouzelník ve Vídni|Najhorší kúzelník vo Viedni\nA long, expensive silence|Dlouhé a drahé ticho|Dlhé a drahé ticho\nA life-size portrait of my dentist|Portrét mého zubaře v životní velikosti|Portrét môjho zubára v životnej veľkosti\nA witness with terrible timing|Svědek se špatným načasováním|Svedok so zlým načasovaním\nA second, smaller scandal|Druhý, menší skandál|Druhý, menší škandál\nA cardboard bodyguard|Ochranka z kartonu|Ochranka z kartónu\nAn apology in six languages|Omluva v šesti jazycích|Ospravedlnenie v šiestich jazykoch\nA goose in formal wear|Husa ve společenském oděvu|Hus v spoločenskom odeve\nThe hotel bathrobe|Hotelový župan|Hotelový župan\nA missing hour on the security tape|Chybějící hodina na záznamu|Chýbajúca hodina na zázname\nA cheese board with legal counsel|Sýrové prkénko s právníkem|Syrová misa s právnikom\nA bottle of tap water from 1987|Lahev vody z kohoutku z roku 1987|Fľaša vody z vodovodu z roku 1987\nA surprisingly convincing moustache|Překvapivě přesvědčivý knír|Prekvapivo presvedčivé fúzy\nThe mayor’s karaoke career|Starostova kariéra v karaoke|Starostova kariéra v karaoke\nA diamond-studded potato|Brambora posázená diamanty|Zemiak posiaty diamantmi\nA full orchestra in a lift|Celý orchestr ve výtahu|Celý orchester vo výťahu\nMy imaginary accountant|Můj imaginární účetní|Môj imaginárny účtovník\nA very public private lesson|Velmi veřejná soukromá lekce|Veľmi verejná súkromná hodina\nAn accidental engagement|Náhodné zásnuby|Náhodné zásnuby\nA midnight trip to the supermarket|Půlnoční výlet do supermarketu|Polnočný výlet do supermarketu\nThe last working charger|Poslední funkční nabíječka|Posledná funkčná nabíjačka\nA business meeting in a sauna|Obchodní schůzka v sauně|Obchodné stretnutie v saune\nA polite round of booing|Zdvořilé bučení|Zdvorilé bučanie\nA dishwasher full of roses|Myčka plná růží|Umývačka plná ruží\nFive minutes of borrowed confidence|Pět minut půjčeného sebevědomí|Päť minút požičaného sebavedomia\nA very small revolution|Velmi malá revoluce|Veľmi malá revolúcia\nThe wrong twin|Špatné dvojče|Nesprávne dvojča\nAn empty safe and a full minibar|Prázdný trezor a plný minibar|Prázdny trezor a plný minibar\nAn influencer on silent mode|Influencer v tichém režimu|Influencer v tichom režime\nA lifetime supply of receipts|Účtenky na celý život|Účtenky na celý život\nA lawyer disguised as a waiter|Právník převlečený za číšníka|Právnik prezlečený za čašníka\nThe secret fourth floor|Tajné čtvrté patro|Tajné štvrté poschodie\nAn unpaid orchestra of frogs|Neplacený žabí orchestr|Neplatený žabí orchester\nBreakfast with the wrong family|Snídaně s cizí rodinou|Raňajky s cudzou rodinou\nA fountain of melted butter|Fontána rozpuštěného másla|Fontána roztopeného masla\nA red carpet leading to the bins|Červený koberec až k popelnicím|Červený koberec až ku kontajnerom\nMy other identity|Moje druhá identita|Moja druhá identita\nA meeting that could have been a nap|Porada, místo které šlo spát|Porada, namiesto ktorej sa dalo spať\nAn angry letter from the moon|Rozhořčený dopis z Měsíce|Rozhorčený list z Mesiaca\nA goldfish with inside information|Zlatá rybka s tajnými informacemi|Zlatá rybka s tajnými informáciami\nA suspiciously empty dance floor|Podezřele prázdný parket|Podozrivo prázdny parket\nA one-way ticket to Brno|Jednosměrná jízdenka do Brna|Jednosmerný lístok do Brna\nA locksmith who lost the keys|Zámečník, který ztratil klíče|Zámočník, ktorý stratil kľúče\nA gift voucher for bad advice|Poukázka na špatnou radu|Poukážka na zlú radu\nAn unregistered castle|Neregistrovaný hrad|Neregistrovaný hrad\nA traffic jam in the hallway|Dopravní zácpa na chodbě|Dopravná zápcha na chodbe\nA completely unnecessary sequel|Zcela zbytečné pokračování|Úplne zbytočné pokračovanie\n".trim().split(/\r?\n---\r?\n/).map(x=>x.split(/\r?\n/).map(y=>y.split('|')));;
 const count=n=>black[n][0].split('___').length-1;
function shuffle(list){
 const a=[...list];for(let j=a.length-1;j>0;j--){const k=randomInt(j+1);[a[j],a[k]]=[a[k],a[j]]}return a
}
const ids=g=>g.names.map((_,i)=>i).filter(i=>!g.watch.includes(i)&&!g.gone.includes(i));
const need=v=>{if(!v)throw Error('That action is no longer available.')};
const available=(g,i)=>!g.offline.includes(i)&&!g.away.includes(i);
function choose(g,i){
 const all=ids(g),here=all.filter(j=>available(g,j)),p=here.length?here:all;
 return p.find(j=>j>i)??p[0]
}
function refill(g){
 const d=g.table;
 d.dealt={};
 for(const i of ids(g)){
  d.dealt[i]=10-d.hands[i].length;
  while(d.hands[i].length<10){
   if(!d.draw.length){d.draw=shuffle(d.discard);d.discard=[]}
   d.hands[i].push(d.draw.pop())
  }
 }
}
function deal(g){
 const d=g.table;
 d.nextAt=0;d.preview=-1;d.submissions={};d.order=[];d.winner=null;g.round++;g.deal++;
 d.prompt=d.pile.pop();g.phase='submit';refill(g)
}
function reveal(g){
 const d=g.table,authors=ids(g).filter(i=>i!==g.turn);
 if(authors.every(i=>d.submissions[i])){d.order=shuffle(authors);g.phase='judge'}
}
function begin(g,now){
 g.event='';g.turn=ids(g)[0];g.round=0;g.deadline=0;
 if(g.game==='cards'){
  g.table={draw:shuffle(white.map((_,i)=>i)),discard:[],hands:Object.fromEntries(ids(g).map(i=>[i,[]])),pile:shuffle(black.map((_,i)=>i))};
  deal(g)
 }else{
  g.table={bank:0,die:0,rolls:0,log:[],target:30};g.round=1;g.phase='roll';g.deadline=g.seconds?now+1000*g.seconds:0
 }
}
function pass(g,now,reason){
 const d=g.table;
 d.log.unshift({who:g.turn,score:reason==='bank'?d.bank:0,reason});d.log.length=Math.min(5,d.log.length);
 d.bank=0;g.turn=choose(g,g.turn);g.round++;g.deadline=g.seconds?now+1000*g.seconds:0
}
function action(g,i,a,now){
 const d=g.table;
 if(g.game==='dice'){
  need(g.phase==='roll'&&g.turn===i);
  if(a.type==='roll'){
   d.rolls++;d.die=randomInt(1,7);
   if(d.die===1)pass(g,now,'bust');
   else {d.bank+=d.die;g.deadline=g.seconds?now+1000*g.seconds:0}
  }else{
   need(a.type==='bank'&&d.bank>0);
   g.scores[i]+=d.bank;
   if(g.scores[i]>=d.target){g.phase='end';g.winners=[i];g.deadline=0;d.bank=0}
   else pass(g,now,'bank')
  }
 }else if(a.type==='submitCards'){
  need(g.phase==='submit'&&i!==g.turn&&!d.submissions[i]);
  need(Array.isArray(a.picks)&&a.picks.length===count(d.prompt)&&new Set(a.picks).size===a.picks.length&&a.picks.every(k=>d.hands[i].includes(k)));
  d.submissions[i]=[...a.picks];reveal(g)
 }else if(a.type==='preview'||a.type==='judge'){
  need(g.phase==='judge'&&i===g.turn&&Number.isInteger(a.index)&&d.order[a.index]!==undefined);
  if(a.type==='preview'){d.preview=a.index;return}
  need(d.preview===a.index);
  for(const j of d.order)d.discard.push(...d.submissions[j]);
  d.winner=d.order[a.index];g.scores[d.winner]++;
  for(const j of d.order)d.hands[j]=d.hands[j].filter(n=>!d.submissions[j].includes(n));
  if(g.scores[d.winner]>=g.goal||!d.pile.length){
   const high=Math.max(...ids(g).map(j=>g.scores[j]));
   g.winners=ids(g).filter(j=>g.scores[j]===high);g.phase='end'
  }else {g.phase='roundResult';d.nextAt=now+4350}
 }else need(false)
}
function depart(g,i,now){
 if(g.phase==='end'||!g.table)return;
 const d=g.table;
 if(g.game==='dice'){if(i===g.turn)pass(g,now,'away');return}
 d.discard.push(...d.hands[i]);delete d.dealt[i];delete d.hands[i];
 if(g.phase==='roundResult')return;
 d.preview=-1;delete d.submissions[i];g.deal++;
 if(g.turn===i){g.turn=choose(g,i);delete d.submissions[g.turn];d.order=[];g.phase='submit'}
 reveal(g)
}
function tick(g,now){
 if(g.game==='cards'&&g.phase==='roundResult'&&now>=g.table.nextAt){
  g.turn=choose(g,g.turn);deal(g);g.seq++;return
 }
 if(g.phase==='roll'&&((g.deadline&&g.deadline<=now)||(!available(g,g.turn)&&ids(g).some(i=>available(g,i))))){
  pass(g,now,available(g,g.turn)?'time':'away');g.seq++
 }
}
function publicTable(g,i){
 const d=g.table;
 if(!d)return null;
 if(g.game==='dice')return {...d};
 const judge=g.phase==='judge'&&i===g.turn;
 const won=d.winner!==null;
 return {preview:judge?d.preview:-1,nextAt:d.nextAt,drawCount:d.draw.length,discardCount:d.discard.length,dealt:d.dealt,hand:(d.hands[i]||[]).filter(n=>!d.submissions[i]?.includes(n)),prompt:d.prompt,count:count(d.prompt),submitted:!!d.submissions[i],total:Object.keys(d.submissions).length,
  answers:won?[d.submissions[d.winner]]:g.phase==='judge'?d.order.map(j=>d.submissions[j]):[],winner:d.winner,chosen:won?0:-1}
}

 return {begin,action,depart,tick,publicTable}
})();
const modes={A:'Classic',B:'Rotation',C:'Host-paced'};
const rules={A:'Yes keeps your turn. No passes it on.',B:'One question or guess per turn.',C:'The host decides when to pass the turn.'};

const check=(v,msg='That action is no longer available.')=>{if(!v)throw Error(msg)};
function shuffled(list){let a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function create(name,code){
 return {code,game:'social',venue:'penthouse',goal:3,table:null,looks:[],match:0,names:[name],host:0,watch:[],gone:[],offline:[],away:[],mode:'A',seconds:0,rounds:1,allowWatch:true,
  scores:[0],winners:[],phase:'lobby',round:0,turn:0,seq:0,deal:0,ballot:0,deadline:0,
  finish:[],cards:[],history:[],votes:{},target:[],ask:null,event:''}
}
function players(g){return g.names.map((_,i)=>i).filter(i=>!g.watch.includes(i)&&!g.gone.includes(i))}
function present(g,i){return !g.offline.includes(i)&&!g.away.includes(i)}
function setPhase(g,phase,now){
 g.phase=phase;
 g.deadline=phase==='turn'&&g.seconds?now+g.seconds*1000:0
}
function deal(g,now){
 const ids=players(g);
 check(ids.length>=2,'You need at least two players.');
 check(ids.every(i=>present(g,i)),'Wait for absent players or remove them.');
 g.deal++;g.turn=ids[g.round%ids.length];g.round++;g.finish=[];g.history=[];g.votes={};g.ask=null;g.target=[];g.cards=[];g.event='';
 setPhase(g,'write',now);
 const order=shuffled(ids);
 order.forEach((v,i)=>g.target[v]=order[(i+1)%order.length])
}
function reset(g){
 Object.assign(g,{round:0,table:null,phase:'lobby',scores:g.names.map(()=>0),winners:[],finish:[],cards:[],target:[],history:[],votes:{},ask:null,deadline:0,event:''})
}
function complete(g,now){
 const winner=g.finish[0];check(winner!==undefined);
 g.winners.push(winner);g.scores[winner]=(g.scores[winner]||0)+1;
 setPhase(g,'end',now)
}
function advance(g,now){
 const eligible=players(g).filter(i=>!g.finish.includes(i));
 if(!eligible.length)return complete(g,now);
 const available=eligible.filter(i=>present(g,i)),pool=available.length?available:eligible;
 g.turn=pool.find(i=>i>g.turn)??pool[0];
 g.ask=null;g.votes={};setPhase(g,'turn',now)
}
function resolve(g,now){
 const voters=players(g).filter(i=>i!==g.turn);
 if(!voters.length||!voters.every(i=>typeof g.votes[i]==='boolean'))return;
 const yes=g.votes[voters[0]];
 if(!voters.every(i=>g.votes[i]===yes))return;
 g.history.push({...g.ask,yes});
 if(g.ask.guess&&yes)g.finish.push(g.turn);
 if(players(g).every(i=>g.finish.includes(i)))complete(g,now);
 else setPhase(g,'answer',now)
}
function elect(g){
 const ids=players(g);
 if(!ids.includes(g.host)||!present(g,g.host))g.host=ids.find(i=>present(g,i))??(ids.includes(g.host)?g.host:ids[0]??-1)
}
function remove(g,i,now){
 if(g.gone.includes(i))return;
 g.gone.push(i);g.seq++;
 if(g.watch.includes(i))return;
 elect(g);
 if(['end','lobby'].includes(g.phase))return;
 const ids=players(g);
 if(ids.length<2){reset(g);g.event='Not enough players. Match stopped.';return}
 if(g.game==='cards'&&ids.length<3){reset(g);g.event='Not enough players. Match stopped.';return}
 if(g.game!=='who')return other.depart(g,i,now);
 if(g.phase==='write'){
  // Keep the remaining assignments, closing the writer cycle where this seat was.
  const writer=ids.find(j=>g.target[j]===i),recipient=g.target[i];
  g.target[writer]=recipient;delete g.cards[recipient];delete g.cards[i];delete g.target[i];g.deal++;
  if(g.turn===i)g.turn=ids[0];g.event='A player left. Check your slip.';return
 }
 delete g.votes[i];
 if(g.turn===i||ids.every(j=>g.finish.includes(j)))advance(g,now);
 else if(g.phase==='vote')resolve(g,now)
}
function tick(g,now){
 const prior=g.host;elect(g);if(prior!==g.host)g.seq++;
 if(g.game!=='who')return other.tick(g,now);
 if(g.phase!=='turn')return;
 const timed=g.deadline&&now>=g.deadline;
 const inactive=!present(g,g.turn)&&players(g).some(i=>present(g,i)&&!g.finish.includes(i));
 if(timed||inactive){advance(g,now);g.event=timed?'Time expired.':'Absent player skipped.';g.seq++}
}
function perform(g,i,a,now=Date.now()){
 const host=i===g.host,t=g.turn,active=t===i,phase=g.phase;
 check(players(g).includes(i));
 if(a.type==='select'){
  check(host&&phase==='lobby'&&['who','cards','dice','social'].includes(a.game));
  g.game=a.game;g.event='';g.seq++;return
 }
 if(a.type==='venue'){
  check(host&&phase==='lobby'&&['penthouse','stars','ember','train','yacht'].includes(a.venue));
  g.venue=a.venue;g.seq++;return
 }
 if(a.type==='goal'){
  check(host&&phase==='lobby'&&[1,3,5,7].includes(a.goal));g.goal=a.goal;g.seq++;return
 }
 if(a.type==='start'){
  check(host&&phase==='lobby'&&g.game!=='social');
  check(players(g).length>=(g.game==='cards'?3:2),'More players needed.');
  check(players(g).every(j=>present(g,j)),'Wait for absent players or remove them.');
  if(g.game==='who')deal(g,now);else other.begin(g,now);
  g.match++;g.seq++;return
 }
 if(g.game!=='who'&&!['settings','transfer','kick','reset'].includes(a.type)){
  check(g.table&&phase!=='end');other.action(g,i,a,now);g.seq++;return
 }
 switch(a.type){
 case 'settings':{
  check(host&&phase==='lobby');
  const {mode=g.mode,seconds=g.seconds,rounds=g.rounds,allowWatch=g.allowWatch}=a;
  check(typeof mode==='string'&&Object.hasOwn(modes,mode)&&[0,30,60,90,120].includes(seconds)&&[1,3,5,7].includes(rounds)&&typeof allowWatch==='boolean');
  Object.assign(g,{mode,seconds,rounds,allowWatch});
  if(!allowWatch)for(const j of g.watch)remove(g,j,now);
  break
 }
 case 'transfer':check(host&&players(g).includes(a.id)&&present(g,a.id)&&i!==a.id);g.host=a.id;break;
 case 'kick':check(host&&i!==a.id&&Number.isInteger(a.id)&&!!g.names[a.id]&&!g.gone.includes(a.id));remove(g,a.id,now);break;

 case 'next':check(host&&phase==='end'&&g.round<g.rounds);deal(g,now);break;
 case 'reset':check(host&&phase!=='lobby');reset(g);break;
 case 'write':{
  check(phase==='write'&&!g.cards[g.target[i]]);
  const word=String(a.text||'').trim();check(word&&word.length<=32,'Write an identity of 1–32 characters.');
  g.cards[g.target[i]]=word;
  if(players(g).every(j=>g.cards[j])){g.event='';setPhase(g,'turn',now)}break
 }
 case 'ask':{
  check(active&&phase==='turn');
  const text=String(a.text||'').trim();check(text&&text.length<=100,'Enter your question or guess.');
  g.ballot++;g.strokes={};g.event='';g.ask={text,guess:!!a.guess,player:i};g.votes={};setPhase(g,'vote',now);break
 }
 case 'withdraw':
  check(active&&phase==='vote'&&Object.keys(g.votes).length===players(g).length-1&&new Set(Object.values(g.votes)).size===2);
  g.ballot++;g.ask=null;g.votes={};setPhase(g,'turn',now);g.event='Question withdrawn.';break;
 case 'reach':{
  check(phase==='vote'&&!active);
  const old=g.strokes[i];
  if(old&&now-old.at<700)return;
  g.strokes[i]={at:now,serial:g.seq+1,pending:true};break
 }
 case 'vote':
  check(phase==='vote'&&!active&&typeof a.yes==='boolean');
  const swing=g.strokes[i];
  if(swing?.pending&&now-swing.at<1800)swing.pending=false;
  else if(g.votes[i]!==a.yes)g.strokes[i]={at:now,serial:g.seq+1,pending:false};
  g.votes[i]=a.yes;resolve(g,now);break;
 case 'continue':{
  check(phase==='answer'&&(g.mode==='C'?host:active||host));
  const last=g.history.at(-1);
  if(g.finish.includes(t)||g.mode==='B'||(g.mode==='A'&&!last.yes)||(g.mode==='C'&&a.pass))advance(g,now);
  else {g.ask=null;g.votes={};setPhase(g,'turn',now)}
  break
 }
 default:check(false)
 }
 g.seq++
}
function view(g,i,now=Date.now()){
 const {cards,target,table,strokes,...s}=g,ids=players(g);
 const show=g.game==='who'&&g.ask&&['vote','answer','end'].includes(g.phase);
 const voters=show?ids.filter(j=>j!==g.turn):[];
 const complete=voters.length>0&&voters.every(j=>typeof g.votes[j]==='boolean');
 const lamps=complete?Object.fromEntries(voters.map(j=>[j,g.votes[j]])):null;
 const reaches=Object.fromEntries(voters.filter(j=>strokes?.[j]&&now-strokes[j].at<1800).map(j=>[j,{at:strokes[j].at,serial:strokes[j].serial}]));
 return {...s,lamps,reaches,table:other.publicTable(g,i),me:i,ids,serverNow:now,cards:g.names.map((_,j)=>g.phase==='write'||(i===j&&!g.finish.includes(j))?null:cards[j]||null),
 assigned:target[i],written:!!cards[target[i]],ready:ids.filter(j=>cards[j]).length,
 votes:Object.keys(g.votes).length===ids.length-1?Object.values(g.votes).filter(Boolean).length:null,
 voted:Object.keys(g.votes).length,myVote:g.votes[i]??null}
}

function talk(room,i,a,now=Date.now()){
 const c=room.chat??={peers:new Map(),messages:[],next:1};
 const peers=c.peers;
 for(const [id,p] of peers)if(now-p.seen>18000)peers.delete(id);
 check(typeof a.session==='string'&&/^[a-f0-9-]{36}$/.test(a.session));
 let me=peers.get(i);
 if(a.op==='leave'){
  if(me?.session===a.session)peers.delete(i);
  return {};
 }
 if(a.op==='hello'||(!me&&a.op==='poll')){
  me={session:a.session,seen:now,events:[],next:1,lastMessage:0};
  peers.set(i,me);
 }
 check(me?.session===a.session,'Seat disconnected');
 me.seen=now;
 if(a.op==='say'){
  const text=typeof a.text==='string'?a.text.trim():'';
  check(text&&text.length<=400);
  check(now-me.lastMessage>=300,'Slow down');
  me.lastMessage=now;
  const message={id:c.next++,from:i,name:room.g.names[i],time:now,text};
  c.messages.push(message);
  if(c.messages.length>60)c.messages.shift();
  return {message};
 }
 if(a.op==='signal'){
  const dest=peers.get(a.to);
  check(dest&&a.to!==i&&dest.session===a.recipient);
  check(['offer','answer','mute'].includes(a.kind)&&typeof a.id==='string'&&a.id.length<=48);
  check(typeof a.sdp==='string'&&a.sdp.length<12000);
  dest.events.push({num:dest.next++,from:i,session:a.session,kind:a.kind,id:a.id,sdp:a.sdp});
  if(dest.events.length>48)dest.events.shift();
  return {};
 }
 check(['poll','hello'].includes(a.op));
 me.events=me.events.filter(e=>e.num>(a.ack||0));
 return {peers:[...peers].filter(([id])=>id!==i).map(([id,p])=>({id,session:p.session,name:room.g.names[id]})),
  events:me.events,messages:c.messages.filter(m=>m.id>(a.after||0))};
}

export function makeRoom(code,saved){
 let current;
 const profile=()=>current;
 const rooms=new Map();
function seat(r,now){
 r.keys.push(randomUUID());r.seen.push(now);r.activity.push(now);return r.keys.length-1
}
function sweep(r,now){
 const g=r.g,offline=[],away=[];
 for(let i=0;i<r.keys.length;i++){
  if(!r.keys[i])continue;
  // A connected player may be listening or considering cards for an entire round.
  if(g.phase!=='lobby'&&!r.manual?.has(i))r.activity[i]=now;
  const absence=now-r.seen[i],idle=g.game==='social'&&!r.manual?.has(i)?0:now-r.activity[i];
  if(absence>=90000||(absence<15000&&!g.watch.includes(i)&&idle>=180000)){remove(g,i,now);continue}
  if(absence>=15000)offline.push(i);
  else if(!g.watch.includes(i)&&idle>=120000)away.push(i)
 }
 for(const i of g.gone){r.keys[i]=null;r.chat?.peers.delete(i)}
 if(String(g.offline)!==String(offline)||String(g.away)!==String(away)){g.offline=offline;g.away=away;g.seq++}
 tick(g,now);
 if(!players(g).length){rooms.delete(g.code);return false}
 return true
}
function service(path,a,now=Date.now(),member=null){
 if(!a||typeof a!=='object')throw Error('Choose an option.');
 const play=path==='/play',joining=play&&a.type==='join';
 if(joining){a.code=normalizeCode(a.code);check(a.code.length===5,'Enter a five-character room code.')}
 let r=rooms.get(a.code),i;
 if(r&&!sweep(r,now))r=null;
 if(play&&(joining||a.type==='create')){
  const name=String(a.name||'').trim();check(name&&name.length<=16,'Choose a name of up to 16 characters.');
  if(!joining){
   check(rooms.size<500);
   r={uid:randomUUID(),members:[],g:create(name,code),keys:[],seen:[],activity:[]};if(a.game!==undefined){check(['social','cards','who','dice'].includes(a.game));r.g.game=a.game}
   rooms.set(code,r)
  }else{
   check(r,'Room not found. Check the code.');const g=r.g;
   check(!member||!r.members.some((m,k)=>m===member&&!g.gone.includes(k)),'This profile is already seated.');
   check(g.names.length<150,'This table is full.');
   check(!g.names.some((n,id)=>!g.gone.includes(id)&&n.toLowerCase()===name.toLowerCase()),'That name is taken.');
   if(a.watch===true){
    check(g.allowWatch,'Spectators are disabled.');
    check(g.watch.filter(id=>!g.gone.includes(id)).length<8,'This table is full.');
    g.watch.push(g.names.length)
   }else{
    check(g.phase==='lobby','The round has started.');check(players(g).length<6,'This table is full.')
   }
   g.names.push(name);g.scores.push(0);g.seq++
  }
  i=seat(r,now);r.members[i]=member;r.g.looks[i]=member?profile(member).look:null
 }else{
  check(r,'Room expired. Return to the main menu.');
  check(typeof a.key==='string'&&a.key.length>0,'Please rejoin.');
  i=r.keys.indexOf(a.key);check(i>=0,'Please rejoin.');
  const g=r.g;
  if(!play){
   check(!g.watch.includes(i));
   const data=talk(r,i,a,now);if(a.op==='say')r.activity[i]=now;
   return data
  }
  if(a.type==='look'){
   check(member&&member===r.members[i]);g.looks[i]=profile(member).look;g.seq++
  }
  if(a.type==='leave'){remove(g,i,now);sweep(r,now);return {left:true}}
  if(now-r.seen[i]>=15000)r.activity[i]=now;
  r.seen[i]=now;
  if(a.type==='away'){
   check(players(g).includes(i));(r.manual??=new Set()).add(i);r.activity[i]=now-120001
  }else if(a.type!=='sync'||a.active===true){r.manual?.delete(i);r.activity[i]=now}
  sweep(r,now);
  if(!['sync','away','back','look'].includes(a.type)){
   check(a.round===g.round,'Round changed.');
   if(['submitCards','preview','judge'].includes(a.type))check(a.deal===g.deal,'Round changed.');
   else if(a.type==='vote'||a.type==='reach'||a.type==='withdraw')check(a.ballot===g.ballot,'Question changed.');
   else if(a.type==='write')check(a.deal===g.deal,'Round changed.');
   else check(a.seq===g.seq,'Table updated. Try again.');
   const social=g.game==='social';perform(g,i,a,now);
   if(social&&g.game!=='social')for(const j of players(g))if(!r.manual?.has(j))r.activity[j]=now;
   if(a.type==='start')r.entrants=players(g);
   sweep(r,now)
  }
 }

 if(play&&a.type==='sync'&&a.ifUnchanged===true&&a.seq===r.g.seq)return {unchanged:true,serverNow:now};
 return {state:view(r.g,i,now),key:r.keys[i]}
}
function clean(now=Date.now()){for(const r of rooms.values())sweep(r,now)}

 if(saved)rooms.set(code,saved);
 return {service,rooms,clean,setGuest:p=>{current=p}};
}