// Generated from Kuro Lounge 10. All mutable room data is instance-local.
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
 /* ISC License

Copyright (c) Sára Hýžová — original author of Karty proti lidskosti (KPL Online)
Copyright (c) 2026 contributors to this fork

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
 */
 const legacy={"black":[["Jak jsem přišla o panenství? ___",["sex"],1],["Proč v noci nemůžu spát? ___",["absurdni"],2],["Co to tak smrdí? ___",["hnus"],3],["Mám 99 problémů, ale ___ mezi nimi neni.",["absurdni","popkultura"],4],["Možná se tak narodila. Možná je to ___",["absurdni","popkultura"],5],["Jakou hračku dají do cereálií příště? ___",["absurdni"],6],["Paci, paci, pacičky, máma koupí botičky. A tatínek ___, za myší ocásek.",["absurdni","popkultura"],7],["Je smutné, kolik dětí se dnes zaplétá do ___.",["absurdni"],8],["V dětství Salvador Dalí na stovkách maleb zpodobnil ___.",["popkultura"],9],["Alternativní medicína nově objevuje léčivý potenciál ___.",["absurdni"],10],["A Cenu Akademie za ___ letos získává… ___!",["popkultura"],11],["Co je to za zvuk? ___",["absurdni"],12],["Kvůli čemu skončil můj poslední vztah? ___",["absurdni"],13],["V nové reality show na Nově vystupuje osm zašlých celebrit, které žijí s ___.",["popkultura"],14],["Piju, abych zapomněl na ___.",["absurdni"],15],["Promiňte, pane profesore, ale ten úkol jsem nemohl dokončit kvůli ___.",["absurdni"],16],["Jaká je Batmanova tajná neřest? ___",["popkultura"],17],["Omlouváme se cestujícím za zpoždění vlaku. Vlak je opožděn z důvodu ___ na trati.",["absurdni"],18],["Co je dívčiným nejlepším přítelem? ___",["absurdni","popkultura"],19],["Podle pravidel TSA je nyní v letadle zakázáno ___.",["absurdni"],20],["___. Tak bych chtěl zemřít.",["absurdni"],21],["A jako další trik vytáhnu ___ z ___.",["absurdni"],22],["V novém filmu od Disney Channel se Hannah Montana poprvé potýká s ___.",["popkultura"],23],["___ je šikmá plocha vedoucí k ___.",["absurdni"],24],["Blaničtí rytíři vyjedou, až na nás zaútočí ___.",["popkultura"],25],["Milá Abinko, dělá mi potíže ___ a byla bych Ti vděčná za radu.",["popkultura"],26],["Místo brambor letos Ježíšek zlobivým dětem nadělí ___.",["absurdni"],27],["Co je nejvíc emo? ___",["absurdni","popkultura"],28],["Čím budeme platit za tisíc let? ___",["absurdni","politika"],29],["Jaká přijde další dvojice superhrdiny a parťáka? ___",["popkultura"],30],["V Novém filmu zjistí Bruce Willis, že ___ byl/a/o ve skutečnosti celou dobu ___.",["popkultura"],31],["Na žádné romantické večeři u svíček nesmí chybět ___.",["absurdni"],32],["___. O co že ti jedno stačit nebude!",["absurdni"],33],["Běloši mají rádi ___.",["politika"],34],["___. High five, bro.",["absurdni"],35],["Další kniha J. K. Rowlingové: Harry Potter a komnata ___.",["popkultura"],36],["Ahoj, já jsem Horst Fuchs a chtěl bych vám představit ___.",["popkultura"],37],["Na světě zpustošeném ___ je nám jedinou útěchou ___.",["absurdni"],38],["Válka! K čemu je dobrá? ___",["politika","popkultura"],39],["Při sexu rád myslím na ___.",["sex"],40],["Co přede mnou rodiče skrývají? ___",["absurdni"],41],["Co ti spolehlivě dostane ženskou do postele? ___",["sex"],42],["V losangelském vězení se prý dá 200 cigaret vyměnit za ___.",["politika"],43],["Co jsem si přivezl z Turecka? ___",["absurdni"],44],["Co fakt nechceš najít v kuřecím kung pao? ___",["absurdni","hnus"],45],["Co si s sebou vezmu na cestu do minulosti, aby lidé uvěřili, že jsem mocný čaroděj? ___",["absurdni"],46],["Díky čemu si udržuju vztah? ___",["absurdni"],47],["___. Je to past!",["absurdni","popkultura"],48],["Broadway letos uvádí! ___ v muzikálovém zpracování.",["popkultura"],49],["Zatímco USA závodily se Sovětským svazem o přistání na Měsíci, vlévala mexická vláda miliony pesos do výzkumu ___.",["politika"],50],["Po zemětřesení na Haiti přinesl Sean Penn tamnějším lidem ___.",["politika","popkultura"],51],["Dále na ČT Sport: Světový šampionát ___.",["popkultura"],52],["Krok 1: ___. Krok 2: ___. Krok 3: Profit.",["absurdni","popkultura"],53],["Jed jsem, sněd jsem: kaši z rendlíka, ucháč mlíka, pecen chleba, mámu, tátu, děvečku s jetelem, sedláka se senem, ___, ___ – a tebe taky sním!",["popkultura"],54],["Avšak než vás zabiji, pane Bonde, musím vám nejprve ukázat ___.",["popkultura"],55],["Z čeho dostávám nezadržitelné větry? ___",["hnus"],56],["Jak páchnou staří lidé? ___",["hnus"],57],["Třídní výlet naprosto zkazilo ___.",["absurdni"],58],["Když faraon zůstal netečný, přivolal Mojžíš smršť ___.",["politika"],59],["Jaká je moje tajná superschopnost? ___",["absurdni"],60],["Čeho je v nebi tuna? ___",["absurdni"],61],["Co by babičce přišlo znepokojivé, ale zároveň i jaksi půvabné? ___",["absurdni"],62],["___ jsem doopravdy pochopil teprve, až když jsem poznal ___.",["absurdni"],63],["Co Američané shazovali z letadel afghánským dětem? ___",["politika"],64],["Co pomáhá Obamovi relaxovat? ___",["politika","popkultura"],65],["Co měl Vin Diesel k večeři? ___",["popkultura"],66],["___: lahodné až do poslední kapky.",["absurdni","popkultura"],67],["Od čeho jsem tak ulepený? ___",["hnus","sex"],68],["Co se se stářím zlepšuje? ___",["absurdni"],69],["___: Testováno dětmi, doporučováno matkami.",["absurdni","popkultura"],70],["Tatínku, proč maminka pláče? ___",["absurdni"],71],["___. Ty potvory vám vlezou všude.",["absurdni","hnus"],72],["Studie ukázaly, že se laboratorní krysy v bludišti orientují o 50 % lépe, když jsou vystaveny ___.",["absurdni"],73],["Americkým indiánům navždy změnilo život, když jim Bílý muž představil ___.",["politika"],74],["Netuším, jakými zbraněmi se bude vést 3. světová válka, ale ve 4. to bude ___.",["absurdni","politika"],75],["Proč mě bolí celé tělo? ___",["absurdni"],76],["Hynku! Viléme!! ___!!!",["popkultura"],77],["Ve svých posledních okamžicích myslel Michael Jackson na ___.",["popkultura"],78],["Přírodovědné muzeum nově otevřelo interaktivní expozici ___.",["absurdni"],79],["Až se stanu prezidentem, zavedu Ministerstvo ___.",["politika"],80],["Něco padlo. – Pode dveřmi mok se jeví – krvavý; a když stará otevřela, kdo leknutí vypraví! Dvě věci tu v krvi leží – mráz po těle hrůzou běží: dětská hlava bez tělíčka a ___.",["hnus","popkultura"],81],["Až se stanu miliardářem, nechám postavit 15metrovou sochu na památku ___.",["absurdni"],82],["Když jsem byl na tripu, ___ se proměnilo v ___.",["absurdni"],83],["Přesně tak, zabil jsem ___. Ptáš se jak?",["politika"],84],["Co je moje antidroga? ___",["absurdni"],85],["___ + ___ = ___.",["absurdni"],86],["Co vždycky zaručeně rozproudí večírek? ___",["absurdni"],87],["Co přikazuje nová módní dieta? ___",["absurdni"],88],["Baseballová liga zakázala ___, protože poskytuje hráčům neférovou výhodu.",["absurdni","popkultura"],89],["Mrzí mě, že jedna z věcí, se kterou se musí mladá generace setkat, je ___",["absurdni"],90],["První přidejete ___, a pak k tomu dejte ___, pečte hodinu na 200 stupňů, a takhle se dělá výborný ___",["absurdni"],91],["Vždy, když dojdu do školy, mám chuť na ___",["absurdni"],92],["Proč Hillary Clinton prohrála volby? ___",["politika","popkultura"],93],["___. A to se vyplatí, Horste!",["popkultura"],94],["Večeře při svíčkách nemůže být dokonalá, chybí-li tam ___.",["absurdni"],95],["Milé Bravíčko, je mi 15 a poslední dobou mi dělá problémy ___. Prosím poraď.",["popkultura"],96],["Když nemáte ___, dejte tam ___.",["absurdni"],97],["___ už dneska neprojde letištní kontrolou.",["absurdni"],98],["Po povodních 2002 daroval Václav Klaus občanům Prahy ___",["politika"],99],["Drahý synu, spolu s tvým otcem jsme ve tvé ložnici našli ___ a ___. Jsem naprosto šokovaná a zklamaná.",["absurdni"],100],["Na konci světa nebude výbuch či prázdnota, ale ___.",["absurdni","popkultura"],101],["Zatímco USA a SSSR soutěžili v dobývání kosmu, prioritou pro vládu i lidi Československé socialistické republiky byl/a ___",["politika"],102],["V dnešním Blesku: Pomoc, můj syn je ___!",["popkultura"],103],["Co bude platidlem za 1000 let, až budou papírové bankovky dávnou minulostí? ___",["absurdni","politika"],104],["___ mě připravilo o obě děti. Víckrát už ne!",["absurdni"],105],["___ je dobrým základem pro kvalitní rodinné odpoledne.",["absurdni"],106],["Jaký ___ takový ___.",["absurdni"],107],["Dlouho jsem váhala, ale zařazení ___ jako součást našeho svatebního obřadu nikdy nebudu litovat!",["absurdni"],108],["Řekněte 2 důvody, proč si teď zasloužím dortík. ___",["absurdni"],109],["___ chutnal/a podstatně líp, než jsem čekal.",["absurdni"],110],["Paní učitelko, moc se omlouvám, že nemám domácí úkol. Může za to ___.",["absurdni"],111],["Za mých mladých let nebylo žádné ___, nám muselo stačit ___.",["absurdni"],112],["Vždy, když jedu autem a začne mi hrát smutná písnička, přemýšlím nad ___.",["absurdni"],113],["Jak ji mám sbalit? ___",["sex"],114],["A když vydržíš do večera nepapat, objeví se ___!",["absurdni"],115],["Krátký pohled do zrcadla mě utvrdil v tom, že ___ a ___ se nemají míchat.",["absurdni"],116],["Nejsem rasista, ale ___ si to zaslouží.",["politika"],117],["Jak mi přezdívají mí přátelé? ___",["absurdni"],118],["Už i ___ k nám přivážejí z Číny.",["politika"],119],["Nedostal jsem se na vysokou kvůli ___.",["absurdni"],120],["Svět by byl o tolik lepší, nebýt ___.",["politika"],121],["Poslední dobou je v módě nechat si na zadek vytetovat ___.",["absurdni","sex"],122],["S velkou mocí přichází velká ___.",["popkultura"],123],["___ je krásná tradice.",["absurdni"],124],["Dycky ___!",["absurdni"],125],["Při online distanční výuce vždy dělám ___.",["absurdni"],126],["Útok na ruskou vojenskou základnu se zvrhnul v ___.",["politika"],127],["Před spaním si vždy rád čtu o ___.",["absurdni"],128],["Promiň, že jsem přišel pozdě, ale doma mě zdržel ___.",["absurdni"],129],["Poruchu reaktoru v Černobylu podle nejnovějších studií ve skutečnosti způsobil ___.",["politika"],130],["Máš pistoli u hlavy. Buď ___, anebo ___. Co si vybereš?",["absurdni"],131],["Po pěti letech jsem zjistila, že bolest v podbříšku mi způsoboval ___.",["hnus","sex"],132],["V nové One Man Show Kazma odhalil ___.",["popkultura"],133],["V rozvrhu Google Classroom se náhle objevila schůzka na téma ___.",["absurdni"],134],["Místo čokolády jsem v adventním kalendáři objevil ___.",["absurdni"],135],["Na blešáku jsem koupil ___ jen za 20 babek.",["absurdni"],136],["Světové oceány jsou v posledních letech znečišťovány ___.",["politika"],137],["Bohužel jsem na původně klidné procházce narazil do ___.",["absurdni"],138],["Maso na rostlinné bázi chutná podobně jako ___.",["absurdni"],139],["Nesnáším, když mě moje matka začne poučovat o ___.",["absurdni"],140],["Nový ministr zdravotnictví České republiky by měl být ___.",["politika"],141],["Nechápu, proč se tolik bojíte koronaviru. ___ je mnohem horší.",["politika"],142],["Nové video od Michala Orsavy představuje Miloše Zemana jako ___.",["politika","popkultura"],143],["Z Wishe jsem si objednal ___, ale přišlo mi ___.",["popkultura"],144],["Nejhorší karta, kterou jsem měl v balíčku, je ___.",["absurdni"],145],["Nejhorší kombinace nepotřebných karet, které jsem měl, je ___ a ___.",["absurdni"],146],["Elton John nevystoupí, pokud mu do šatny nepřinesou ___.",["popkultura"],147],["Mou mámu vyděsilo, když otevřela mou historii a našla ___.com/___.",["popkultura","sex"],148],["Svět se asi zbláznil! Všichni teď podepisují petici za ___",["politika"],149],["Nikdy nevíte co se stane po ___, zvlášť když při tom ___",["absurdni","sex"],150],["V dalším díle ICH BIN EIN GAMER bude Jirka Babica vařit ___.",["popkultura"],151],["___? \"Nemáme zájem\"",["absurdni"],152],["___ Hodiny zábavy! Jednoduché. Nejlepší pro ___",["absurdni"],153],["Toto je vrchol mého života. Jsem Mladý/á, sexy a plný/á ___",["sex"],154],["Náš učitel tělocviku dostal padáka za to že přidal ___ do překážové dráhy.",["absurdni"],155],["Proč ve skutečnosti Adolf Hitler spáchal sebevraždu? ___",["politika"],156],["Spolehlivost kondomů: 99 % Spolehlivost ___: 100 %",["sex"],157],["___ je sice smutné, ale moje problémy s ___ jsou daleko horší!",["absurdni"],158],["___ + ___ – zaručený recept na skvělé manželství.",["absurdni"],159],["Láska je skvělá věc. Ale když ji nemáš, může jí nahradit ___.",["absurdni","sex"],160],["Náš prezident Miloš Zeman je skvělý člověk ___ je toho důkazem.",["politika"],161],["Když máte problém najít si vztah, nejlepší možnosti pro vás jsou ___ nebo ___.",["sex"],162],["___ mi vždy uleví od bolesti.",["absurdni"],163],["Základem správného náboženství je ___.",["politika"],164],["Dávám přednost ___ před ___.",["absurdni"],165],["Tak jak je umlčíme? ___",["absurdni"],166],["___ je jako sex s ___. Je to fajn, ale víš že na tom je něco špatně.",["sex"],167],["Dětství mi zničil ten jeden výtisk Čtyřlístku, ve kterém Myšpulín vynalezl ___.",["popkultura"],168],["Můj vyučující si dnes na hodinu přizval___ a probírali___. Nakonec jsme se ale učili o___ No řeknu vám, horší hodinu jsme mít nemohli.",["absurdni"],169],["Očekávání: ___ Realita: ___",["absurdni","popkultura"],170],["Jak jsem ji dostal na rande? ___",["sex"],171],["Nejlepší je rum s ___!",["absurdni"],172],["Vařila myšička ___",["absurdni"],173],["Když nemáš kamarády, tak ___",["absurdni"],174],["Podíval/a jsem se na svou účtenku, bylo na ní ___, ___, ___ a tak jsem poznal/a, že jsem v životě opravdu šťastný/á.",["absurdni"],175],["Nepotřebuju energyťáky ani kafe, bohatě mi stačí ___",["absurdni"],176],["Thanos je poražen, nyní se musí Avengers utkat s ___",["popkultura"],177],["___ už mi leze krkem!",["absurdni"],178],["I když je to velká díra, tak ___ se do ní nevleze",["sex"],179],["Mám tě rád jak svíčkovou, lásko, mám tě rád jak ___!",["absurdni"],180],["V životě jsou tři jistoty daně,smrt a ___",["absurdni"],181],["Na počátku bylo ___, ale pak Bůh řekl a vzniklo ___.",["politika"],182],["Sekl sem s prací barmana, protože mi nějaký vůl nechal ___ jako spropitné.",["absurdni"],183],["Dobrou noc, ať tě ___ štípou celou noc.",["absurdni","hnus"],184],["Moje dětství bylo zničeno, když sem poznal ___.",["absurdni"],185],["Co je nejlepší lék na depresi? ___",["absurdni"],186],["Vím, že školní jídelna je děsivé místo, ale ___ k obědu mi znechutilo všechno.",["hnus"],187],["Podle mě ___ na pizzu patří.",["absurdni"],188],["Nemůžu uvěřit, že ___ vypadá úplně stejně jako ___",["absurdni"],189],["Kamarád se vyspal s ___. Sice teď má genitální bradavice, ale nelituje toho!",["hnus","sex"],190],["Dle nové směrnice EU o recyklaci odpadu, musí mít každá domácnost popelnici na ___",["politika"],191],["Mami, už mám dost ___, stěhuju se!",["absurdni"],192],["___ je důvod proč, už se nesmím přiblížit ke hřbitovům na 100 m.",["absurdni"],193],["Pane prezidente, jak nám vysvětlíte ___?",["politika"],194],["Co by za to dali děti v Africe? ___",["absurdni"],195],["Vždy před spánkem myslím na ___",["absurdni"],196],["___, OPEN UP!!!",["absurdni"],197],["Radši pozdě než ___.",["absurdni"],198],["No co? Prostě ___.",["absurdni"],199],["Dobrý den pane řidiči, co vezete v kufru? ___",["absurdni"],200],["Já + Ty =___",["absurdni"],201],["Smrdíš jak ___",["hnus"],202],["Jak překvapím holku na prvním rande? ___",["sex"],203],["Zdál se mi mokrý sen o ___",["sex"],204],["K včerejšímu večeru jsem potřeboval ___.",["absurdni"],205],["Když máš___, nejsi to ty.",["absurdni"],206],["Nejlepší možnost jak přežít ve vězení je ___.",["politika"],207],["Vědci nedávno zjistili,že za globální oteplování může___?",["politika"],208],["Nesnáším, když se mi ve snu zjeví ___.",["absurdni"],209],["Mí přátelé jsou jako ___.",["absurdni"],210],["Proč máš tak velkou ___ babičko? Protože ___.",["popkultura","sex"],211],["Mám pocit že za ___ a ___ stojí tentýž člověk",["absurdni"],212],["Máma má maso. Ema má mísu. ___ má ___.",["absurdni"],213],["Prodal jsem ___ abych si mohl koupit ___ .",["absurdni"],214],["Vždy mě rozveselí když mi přítelkyně ukáže ___.",["absurdni","sex"],215],["Miluju když___ bojuje s ___.",["absurdni"],216],["Našel jsem kouzelnou lampu ale místo gina, vyletěl ___.",["absurdni"],217],["Nejlepší vzpomínka z tábore je ___.",["absurdni"],218],["___. Lepší než sex!",["sex"],219],["Ha! ___!",["absurdni"],220],["Ve škole jsem dostal poznámku, protože jsem si přinesl ___.",["absurdni"],221],["Nevydržím den bez sledování ___.",["popkultura"],222],["Za růst ceny energií může ___.",["politika"],223],["Dneska mi ___ zpříjemnilo ráno, ale ___ mi úplně zkazilo den.",["absurdni"],224],["Co jsem si přinesl z čínské tržnice? ___",["absurdni"],225],["V rámci podpory turistického ruchu začal magistrát města Brna řešit problém zvaný___?",["politika"],226],["Babička dostala od dědečka na narozeniny pěknou sbírku ___.",["absurdni"],227],["V dětství mi na hlavu spadl ___.",["absurdni"],228],["Honem zapněte televizi, právě běží ___!",["popkultura"],229],["Žádná správná párty se neobejde bez ___.",["absurdni"],230],["Podle čeho princ mezi desítkami dívek skrytých pod závojem poznal svou milovanou princeznu? ___",["absurdni"],231],["Proč se bát Ruska když máme ___.",["politika"],232],["Bez pořádného ___ nemůžu být fyzicky připraven na ___.",["absurdni"],233]],"white":[["Hořící člověk",["hnus"],1],["Rasismus",["politika"],2],["Stařecký pach",["hnus"],3],["Mikropenis",["sex"],4],["Úplně normální koláč",["absurdni"],5],["Sexting",["sex"],6],["Koláč",["absurdni"],7],["Tablety Rohypnolu",["politika","sex"],8],["Vomitivum",["hnus"],9],["Větrný mlýn napěchovaný mrtvolami",["absurdni","hnus"],10],["Buzny",["sex"],11],["Přehnaně velké lízátko",["absurdni","sex"],12],["Děti v Africe",["politika"],13],["Nesouměrná plastika prsou",["hnus","sex"],14],["Přejídání a následné zvracení",["hnus"],15],["Tvrdě pracující cikán",["politika"],16],["Stockholmský syndrom",["politika"],17],["Napoleonský komplex",["absurdni"],18],["Maličký koník",["absurdni"],19],["Šušně",["absurdni"],20],["Závist penisu",["sex"],21],["Barack Obama",["politika","popkultura"],22],["Sladké mámení",["absurdni"],23],["Komfortní švédské matrace TEMPUR®",["popkultura"],24],["Scientologie",["politika"],25],["Dávivé křeče",["hnus"],26],["Vesmírní lidé",["absurdni"],27],["Darth Vader",["popkultura"],28],["Fíkový koláč",["absurdni"],29],["Ilumináti",["politika"],30],["Rada od moudrého starce",["absurdni"],31],["Baník Pyčo!",["popkultura"],32],["Postarší Japonec",["absurdni"],33],["Ochutnávky zdarma",["absurdni"],34],["Estrogen",["sex"],35],["Sexuální pnutí",["sex"],36],["Hladomor",["politika"],37],["Deprese",["absurdni"],38],["Bobr",["sex"],39],["Muži",["absurdni"],40],["Sexy sirotci",["sex"],41],["Genitální piercingy",["sex"],42],["Andrej Babiš",["politika","popkultura"],43],["Represe",["politika"],44],["Jaromír Soukup",["politika","popkultura"],45],["Můj rodinný stav",["absurdni"],46],["Přílišná kompenzace",["absurdni"],47],["Ucvrnknutí si",["hnus"],48],["Hovno navždy zaseknuté v řitním svěrači",["hnus"],49],["Lhostejnost vládnoucích elit k hrozbě globálního oteplování",["politika"],50],["Torze varlat",["hnus","sex"],51],["Sám Ďábel",["absurdni"],52],["World of Warcraft",["popkultura"],53],["Sexuální orientace Václava Klause",["politika","sex"],54],["Robotický Hitler",["absurdni","politika"],55],["Objektivizace ženského těla",["politika","sex"],56],["Obrázky prsou",["sex"],57],["Něžné pohlazení po vnitřní straně stehna",["sex"],58],["Budějovický Budvar",["popkultura"],59],["Pedofilové",["politika","sex"],60],["Papež",["politika"],61],["Venušiny kuličky",["sex"],62],["Emma Watson",["popkultura"],63],["Moje bývalá žena",["absurdni"],64],["Sexy polštářové bitvy",["sex"],65],["Další pitomý film o upírech",["popkultura"],66],["Kybernetické implantáty",["absurdni"],67],["Civilní oběti",["politika"],68],["Karel Gott",["popkultura"],69],["Ženský orgasmus",["sex"],70],["Děvky",["sex"],71],["Skauti",["absurdni"],72],["Osvětim",["politika"],73],["Koronavirus",["politika"],74],["Michal David",["popkultura"],75],["Židi",["politika"],76],["Vytlačování na okraj společnosti",["politika"],77],["Kristova krev",["politika"],78],["Mrtví rodiče",["absurdni"],79],["Večerníček",["popkultura"],80],["Smrt na úplavici",["hnus"],81],["Mr. Proper",["popkultura"],82],["Masakr v americké škole",["politika"],83],["Židovská bratrstva",["politika"],84],["Hamé",["popkultura"],85],["Falešný prorok",["politika"],86],["Zemědělství",["absurdni"],87],["Mirek Dušín",["popkultura"],88],["Překvápko sex!",["sex"],89],["Diskriminace heterosexuálů",["politika","sex"],90],["Miloš Zeman",["politika","popkultura"],91],["Mimibazar",["popkultura"],92],["Záře miliardy sluncí",["absurdni"],93],["Lidé po amputaci",["hnus"],94],["Vržení panny do vulkánu",["absurdni"],95],["Italové",["politika"],96],["Výbuchy",["absurdni"],97],["Pořádné šňupnutí",["politika"],98],["Zbavení se důkazů",["politika"],99],["Děti na vodítkách",["absurdni"],100],["Katapulty",["absurdni"],101],["Biliony dolarů",["politika"],102],["Upevňování nadvlády",["politika"],103],["Umírání",["absurdni"],104],["Ticho",["absurdni"],105],["Židozednářsko-iluminátské spiknutí",["politika"],106],["BISka",["politika"],107],["Justin Bieber",["popkultura"],108],["Písmo svaté",["politika"],109],["Koule",["sex"],110],["Modlitba na zahnání teploušů",["politika","sex"],111],["Nezletilé těhotenství",["politika","sex"],112],["Německé fekal porno",["hnus","sex"],113],["Neviditelná ruka trhu",["politika"],114],["Moji vnitřní démoni",["absurdni"],115],["Velká stehna",["sex"],116],["Svlékání se při sledování Večerníčku",["popkultura","sex"],117],["Zdrcující dluh",["politika"],118],["Piloti kamikaze",["politika"],119],["Ocas",["sex"],120],["Obézní syn žijící ve sklepě",["absurdni"],121],["Policejní brutalita",["politika"],122],["Koňské maso",["absurdni"],123],["Násilná rekatolizace",["politika"],124],["Smysl života",["absurdni"],125],["Španělská inkvizice",["politika","popkultura"],126],["Michael Jackson",["popkultura"],127],["Fakt boží klobouček",["absurdni"],128],["Ošahávání",["sex"],129],["Odsun sudetských Němců",["politika"],130],["Vlkodlaci",["absurdni"],131],["Prstění",["sex"],132],["Nudný narozeninový večírek",["absurdni"],133],["Moje duše",["absurdni"],134],["Nezastavitelný příliv islámu",["politika"],135],["Neviditelná ruka trhu",["politika"],136],["Eugenika",["politika"],137],["RoboCop",["popkultura"],138],["Nevolnictví",["politika"],139],["Stephen Hawking šeptající chlípná slůvka",["popkultura","sex"],140],["Zamotaná sluchátka",["absurdni"],141],["Sadismus",["sex"],142],["Pálivá hovínka",["hnus"],143],["Veřejné zesměšnění",["absurdni"],144],["Taková ta věc, co dává elektrošoky do břišních svalů.",["absurdni"],145],["Nabalování holek na potratové klinice",["politika","sex"],146],["Mikrofon v análním otvoru",["hnus","sex"],147],["Cikánská kletba",["politika"],148],["Tetanus",["hnus"],149],["Nerealistická očekávání vůči ženskému tělu",["sex"],150],["Ucházející transvestité",["sex"],151],["Mokré sny",["sex"],152],["Masochismus",["sex"],153],["Střílení z pušky do vzduchu, zatímco jste až po koule vražení v pištícím praseti",["hnus","sex"],154],["Veřejná nahota",["sex"],155],["Nekrofilie",["hnus","sex"],156],["Vykrádání hrobů",["hnus"],157],["Odbarvená řiť",["hnus","sex"],158],["Mohamed (budiž mu sláva)",["politika"],159],["Několik bodných ran",["hnus","politika"],160],["Esemeskování v opilosti",["absurdni"],161],["Opice kouřící cigaretu",["absurdni"],162],["Smegma",["hnus","sex"],163],["Živé obecenstvo ve studiu",["popkultura"],164],["Znechucené ohrnutí rtů.",["absurdni"],165],["Urážka našich nejzákladnějších lidských práv",["politika"],166],["Nepochopitelná hloupost",["absurdni"],167],["Sluníčko a duhy",["absurdni"],168],["Aštar Šeran",["popkultura"],169],["Fízlokracie",["politika"],170],["Teroristi",["politika"],171],["Černá smrt",["hnus","politika"],172],["Želva kajmanka ukusující ti špičku penisu",["hnus","sex"],173],["Zabití motorovým vozidlem",["politika"],174],["Velká hospodářská krize",["politika"],175],["Emoce",["absurdni"],176],["Takový vztek, že se ti z toho postaví",["sex"],177],["Krasobruslařský pár stejného pohlaví",["politika"],178],["Útočná puška M-16",["politika"],179],["Lidské maso",["hnus"],180],["Incest",["sex"],181],["Koťátko přejeté parním válcem",["hnus"],182],["Nelétavý pták",["absurdni"],183],["Správné rozhodnutí",["absurdni"],184],["Když si prdneš a kousíček vyleze ven",["hnus"],185],["Skotačení",["absurdni"],186],["Hovadské chování k dětem",["politika"],187],["Pokakané plenky",["hnus"],188],["Lechtání Miroslava Kalouska, i když ti už říkal, ať toho necháš",["politika","popkultura"],189],["Velociraptoří útoky",["absurdni","popkultura"],190],["Vlastizrádní zločinci mongolsko-ruských tajných služeb KGBGRU ultra satanské Říše Zla Ruska! Volte Pravý Blok www.cibulka.net!",["politika","popkultura"],191],["Skrývání erekce",["sex"],192],["Úplná čelní nahota",["sex"],193],["Předstírání zájmu",["absurdni"],194],["Čepele z bradavek",["hnus","sex"],195],["Univerzální trojjediná církev Vodnářského evangelia Ježíše Krista, Rudolfa Steinera a Řádu rytířů Jedi",["politika","popkultura"],196],["Ruce Michelle Obamové",["politika","popkultura"],197],["Ústní opar",["hnus","sex"],198],["Robustní mongoloid",["politika"],199],["Vzájemně zaručená hrozba zničení",["politika"],200],["Boží zúčtování",["politika"],201],["Kuřba",["sex"],202],["Stalin",["politika"],203],["Laktace",["sex"],204],["Hurikán Katrina",["politika"],205],["Pravý význam Vánoc",["absurdni","politika"],206],["Sebepohrdání",["absurdni"],207],["Mozkový nádor",["hnus"],208],["Mrtvá nemluvňata",["hnus"],209],["New Age hudba",["popkultura"],210],["Termonukleární detonace",["politika"],211],["Husy",["absurdni"],212],["Kanye West",["popkultura"],213],["Bůh",["politika"],214],["Proměna v borůvku",["absurdni","popkultura"],215],["Erotické povídky s Harrym Potterem",["popkultura","sex"],216],["Děti s rakovinou zadku",["hnus"],217],["Dušení se penisem",["sex"],218],["Americký sen",["politika"],219],["Puberta",["absurdni"],220],["Sladká, přesladká pomsta",["absurdni"],221],["Pomrkávání na starce",["absurdni"],222],["Slabost na zajíčky",["absurdni"],223],["Umpalumpové",["popkultura"],224],["Pravá mexická kuchyně",["absurdni"],225],["Prepubertální mládež",["sex"],226],["Pohádky o mašinkách",["popkultura"],227],["Kluci co už nezavolají",["absurdni"],228],["Erektilní dysfunkce",["sex"],229],["Rozestoupení Rudého moře",["politika"],230],["Diskopříběh z obecního rozhlasu",["absurdni"],231],["Sólo na saxofon",["absurdni"],232],["Pozemní miny",["politika"],233],["Plán, jak zajmout Petra Cibulku a přinutit ho tančit v opičím kostýmku",["politika","popkultura"],234],["Čas na sebe",["absurdni"],235],["Nickelback",["popkultura"],236],["Vláda domobrany",["politika"],237],["Čestné členství v Socialistickém svazu mládeže",["politika"],238],["Protistojné palce",["absurdni"],239],["Duchové",["absurdni"],240],["Alkoholismus",["politika"],241],["Špatně načasovaný vtip o holokaustu",["politika"],242],["Nevkusné jódlování",["absurdni"],243],["Amputace na bojišti",["hnus","politika"],244],["Přesně to, co bys čekal",["absurdni"],245],["Paradox cestování časem",["absurdni"],246],["Deodorant AXE",["popkultura"],247],["Kradení lízátek bezbranným dětem",["absurdni"],248],["Trapný vzkaz do hlasové schránky",["absurdni"],249],["Drzá černoška",["politika"],250],["Ty dny, kdy jsi namakaný černokněžník",["absurdni"],251],["Sklíčený lev v ZOO",["absurdni"],252],["Nejzavrženíhodnější vražda",["politika"],253],["Sokol s čepičkou na hlavě",["absurdni"],254],["Uprdnutí si a odkráčení pryč",["absurdni","hnus"],255],["Namlouvací rituál",["absurdni","sex"],256],["Čínský gymnastický tým",["absurdni"],257],["Třenice",["absurdni"],258],["Asiati, kterým nejde matika",["politika"],259],["Strach",["absurdni"],260],["Ministranti",["politika"],261],["Kvasinky",["hnus","sex"],262],["Popírání globálního oteplování",["politika"],263],["Olizování věcí, abyste si je pak mohli přivlastnit",["absurdni","hnus"],264],["Vikingové",["absurdni"],265],["Globální zloideologie islamismu a homosexualismu",["politika"],266],["Horký sýr",["absurdni"],267],["Globální oteplování",["politika"],268],["Vadný kondom",["sex"],269],["Nevyhnutelný žhavý zánik vesmíru",["absurdni"],270],["Republikáni",["politika"],271],["Václav Havel, služebník Satana",["politika","popkultura"],272],["Porno s chobotnicí",["sex"],273],["Vorvani",["absurdni"],274],["Lady Gaga",["popkultura"],275],["Extra velké kousky mrtvé prostitutky",["hnus","sex"],276],["Gloryholes",["sex"],277],["Fixace na otce",["sex"],278],["Step sis v záchvatu mrtvice",["absurdni","sex"],279],["Běloši",["politika"],280],["Život naplněný žalem",["absurdni"],281],["Lahodný boční pohled na prso",["sex"],282],["Moře problémů",["absurdni"],283],["Nácci",["politika"],284],["Chladicí box plný orgánů",["hnus"],285],["Opření se do toho na 110 %",["absurdni"],286],["Anál",["sex"],287],["Vymazlený osobní profil na White Media",["politika"],288],["Obezita",["hnus"],289],["Homoerotická volejbalová montáž",["sex"],290],["Štěňátka!",["absurdni"],291],["Přírodní výrobek pro zlepšení erekce",["sex"],292],["Hnědoši",["politika"],293],["Shození lustru na nepřátele a vyšvihnutí se po provazu vzhůru",["absurdni","popkultura"],294],["Příliš horká polévka",["absurdni"],295],["Pornohvězdy",["sex"],296],["Hormonální injekce",["absurdni"],297],["Pošta pro tebe",["popkultura"],298],["Velký třesk",["absurdni","popkultura"],299],["Diskriminace bílých heterosexuálních křesťanských mužů",["politika"],300],["Nošení spodního prádla naruby, abyste nemuseli prát",["absurdni","hnus"],301],["Odvykačka",["absurdni"],302],["Nařízení Evropské unie",["politika"],303],["Hrabě Čokula",["popkultura"],304],["Vůně splašků po ránu",["hnus"],305],["Neopětovaný orální sex",["sex"],306],["Mrazík",["popkultura"],307],["Sexy lidi",["sex"],308],["Předkožka",["sex"],309],["Týpci bez zadku",["absurdni"],310],["Zázrak lidského zrození",["hnus","sex"],311],["Čekání až po svatbě",["sex"],312],["Dva skrčci, kteří serou do kyblíku",["hnus"],313],["Stigmatizace transsexuálů",["politika"],314],["Smutné honění",["sex"],315],["Podvádění v paralympiádě",["absurdni"],316],["Kvalitní MEME",["popkultura"],317],["Olizování lidí v tramvaji",["hnus"],318],["Opíjení se ústní vodou",["absurdni","hnus"],319],["Swag",["popkultura"],320],["Propuknutí v tanec a zpěv",["absurdni"],321],["Stříkací pistolka naplněná kočičí močí.",["hnus"],322],["Metro",["absurdni"],323],["Xena, princezna válečnice",["popkultura"],324],["Tomáš Garrigue Masaryk",["politika"],325],["Extrémně těsné kalhoty",["absurdni"],326],["Třetí meta",["sex"],327],["Probuzení se polonahý na parkovišti před Lidlem",["absurdni"],328],["Piko",["absurdni"],329],["Bělošská privilegia",["politika"],330],["Naděje",["absurdni"],331],["Svléknutí si košile",["absurdni"],332],["Peřiny s neštovicemi",["hnus"],333],["Etnická čistka",["politika"],334],["Vaginální prdění",["hnus","sex"],335],["Nezastavitelné hihňání při zmínce o Hutuích a Tutsiích",["politika"],336],["Pořádné zhulení",["absurdni"],337],["Přirozený výběr",["absurdni"],338],["Plynatá antilopa",["hnus"],339],["Můj pohlavní život",["sex"],340],["Arnold Schwarzenegger",["politika","popkultura"],341],["Čech, který neskáče",["popkultura"],342],["Ronald Reagan",["politika"],343],["Vagína Heleny Vondráčkové",["popkultura","sex"],344],["Ohyzdná tvář",["hnus"],345],["Paprsek smrti",["absurdni"],346],["BATMAN!!!",["popkultura"],347],["Bezdomovci",["politika"],348],["Úsporné žárovky",["absurdni"],349],["Kentauři",["absurdni"],350],["Slané překvapení",["sex"],351],["72 panen",["politika","sex"],352],["Embryonální kmenové buňky",["politika"],353],["Rozpixelované bukkake",["sex"],354],["Seppuku",["hnus"],355],["Lobotomie sekáčkem na led",["hnus"],356],["Klonoví vojáci",["popkultura"],357],["Menstruační zuřivost",["hnus"],358],["Zlaté vlasy děda Vševěda",["absurdni","popkultura"],359],["Eskalace konfiktů na Blízkém východě",["politika"],360],["Strážci vesmíru",["popkultura"],361],["Strašlivá nehoda při laserovém odstraňování ochlupení",["hnus"],362],["Autokanibalismus",["hnus"],363],["Embryo",["absurdni"],364],["Odjíždění za zapadajícím sluncem",["absurdni"],365],["Goblini",["absurdni"],366],["Snězení posledního známého bizona",["absurdni"],367],["Lesklé předměty",["absurdni"],368],["Nechutné zbohatnutí",["hnus","politika"],369],["Nejasná rasová identita Tomia Okamury",["politika","popkultura"],370],["Lepra",["hnus"],371],["Světový mír",["politika"],372],["Penisoprsty",["absurdni","sex"],373],["Motorové pily místo rukou",["absurdni","hnus"],374],["Městský penis Brno",["popkultura","sex"],375],["Britney Spears v pětapadesáti",["popkultura"],376],["Snesení vajíčka",["absurdni"],377],["Lidská pošetilost",["absurdni"],378],["Moje genitálie",["sex"],379],["Babička",["absurdni"],380],["Masožravé bakterie",["hnus"],381],["Žebráci",["politika"],382],["50 000 voltů přímo do bradavek",["hnus","sex"],383],["Aktivní naslouchání",["absurdni"],384],["Výrazné ženské postavy ve filmech",["popkultura"],385],["Mizerná životní rozhodnutí",["absurdni"],386],["Řetězovky, kvůli kterým vám zemře pejsek a nenajdete životní lásku",["absurdni","popkultura"],387],["Moje vagína",["sex"],388],["Pac-Man neovladatelně se přecpávající spermatem",["popkultura","sex"],389],["Šňupání lepidla",["hnus"],390],["Placenta",["hnus"],391],["Vážně postižení",["politika"],392],["Spontánní samovznícení člověka",["absurdni"],393],["Ku-klux-klan",["politika"],394],["Klitoris",["sex"],395],["Nenošení kalhot",["absurdni"],396],["Sex",["sex"],397],["Černoši",["politika"],398],["Kýbl rybích hlav",["hnus"],399],["Péče v hospicu",["absurdni"],400],["Pasivně agresivní nálepky na ledničce",["absurdni"],401],["Způsob, jakým James Bond zachází se ženami",["popkultura"],402],["Dětské srdce",["hnus"],403],["Půjčování si jehel",["hnus"],404],["Skalpování",["hnus"],405],["Tlustí a hloupí zároveň",["absurdni"],406],["Jára Cimrman",["popkultura"],407],["Comic Sans",["popkultura"],408],["Sean Connery",["popkultura"],409],["Říhnutí, které se příliš pozdě ukáže být zvracením na podlahu",["hnus"],410],["Manželčiny povinnosti",["sex"],411],["Pyramida zmrzačených hlav",["hnus"],412],["Čingischán",["politika"],413],["Pevnost Boyard",["popkultura"],414],["Ukřižování",["hnus","politika"],415],["Předplatné sportovního časopisu",["absurdni"],416],["Mlékař",["absurdni"],417],["Friendly-fire",["politika"],418],["Ženské volební právo",["politika"],419],["AIDS",["hnus","sex"],420],["Bývalý americký prezident George W. Bush",["politika","popkultura"],421],["Čtvrt kila slaďoučkého mexického heráku",["politika"],422],["Odfáknutá předehra",["sex"],423],["Jedlé spodní prádlo",["sex"],424],["Moje sbírka hightech sexuálních pomůcek",["sex"],425],["Síla, Luku",["popkultura"],426],["Včely?",["absurdni"],427],["Aspoň chvilku zatraceného klidu a ticha",["absurdni"],428],["Vyhonění si do jezera dětských slz",["hnus","sex"],429],["Mini prasátko s prťavou pláštěnkou a gumáčkama",["absurdni"],430],["Stahování z Torrentů",["popkultura"],431],["Masturbace",["sex"],432],["Tom Cruise",["popkultura"],433],["Vyvážená snídaně",["absurdni"],434],["Anální korálky",["sex"],435],["Pití o samotě",["absurdni"],436],["Karty proti lidskosti",["popkultura"],437],["Potraty ramínkem na šaty",["hnus","politika"],438],["Nošené kalhotky",["sex"],439],["Mazlení se",["absurdni"],440],["Utírání jejího zadku",["hnus"],441],["Hořká melancholie, když chytíš všechny pokémony",["popkultura"],442],["Politický proces",["politika"],443],["Hlas Morgana Freemana",["popkultura"],444],["Muž ve středních letech na kolečkových bruslích",["absurdni"],445],["Gándhí",["politika"],446],["Sólo na irskou fétnu z „My Heart Will Go On“",["popkultura"],447],["Hrabání se na koulích",["sex"],448],["Keanu Reeves",["popkultura"],449],["Dětská přehlídka krásy",["politika"],450],["Zneužívání dětí",["hnus","politika"],451],["Bill Nye the Science Guy",["popkultura"],452],["Věda",["absurdni"],453],["Kmen ženských válečnic",["absurdni"],454],["Viagra®",["sex"],455],["Její výsost královna Alžběta II",["politika","popkultura"],456],["Vykořisťování chudých Asiatů obuvnickým průmyslem",["politika"],457],["Mrtví parťáci Semira Gerkhana",["popkultura"],458],["Žalobníčci",["popkultura"],459],["Erekce trvající přes několik hodin",["sex"],460],["Jiří Ovčáček",["politika"],461],["Sklon k samovolným potratům",["hnus"],462],["Rakovina",["hnus"],463],["Flaška methanolu",["hnus"],464],["Celonoční průjem",["hnus"],465],["Zasraný čůrák",["sex"],466],["Komunisti",["politika"],467],["Drátěnka v řiti",["hnus","sex"],468],["Studentské stávky za klima",["politika"],469],["Svatby homosexuálů",["politika"],470],["Špatné rozhodnutí",["absurdni"],471],["Jolanda",["popkultura"],472],["Vlasta Plamínek",["absurdni","popkultura"],473],["Matrix",["popkultura"],474],["Grammar Nazi",["popkultura"],475],["Posílání nahých fotek přes Messenger",["popkultura","sex"],476],["Black Friday",["popkultura"],477],["Alzák",["hnus"],478],["Snídaně v KFC",["popkultura"],479],["Microsoft Explorer",["popkultura"],480],["Zkušební verze WinRARu",["popkultura"],481],["Ordinace v růžové zahradě",["popkultura"],482],["Milion chvilek pro demokracii",["politika"],483],["Nacismus",["politika"],484],["Nábytek z IKEA",["popkultura"],485],["Půlnoční svačinka",["absurdni"],486],["BDSM",["sex"],487],["Celibát",["sex"],488],["30 dní předplatného na Netflixu zdarma",["popkultura"],489],["Únos nevěsty ještě před obřadem",["absurdni"],490],["Neplánované početí",["sex"],491],["Jižní spojka",["absurdni"],492],["Mýdlo v pisoáru",["hnus"],493],["Koťátko v epileptickém záchvatu",["absurdni"],494],["Kohout kokrhající každé ráno",["absurdni"],495],["Předčasný porod",["hnus"],496],["Buřtpárty",["absurdni","sex"],497],["Věštkyně na Óčku",["popkultura"],498],["Těhotná puberťačka",["politika","sex"],499],["Dominik Feri a jeho žluté vykřičníky",["politika","popkultura"],500],["Cyklista na D1",["absurdni"],501],["Můj vztah",["absurdni"],502],["Správný pionýr",["politika"],503],["Podivně přitažlivé kravské semeno",["hnus","sex"],504],["Láska",["absurdni"],505],["Dítě v mikrovlnce",["hnus"],506],["Ignorace problémů třetího světa",["politika"],507],["Pandí sex",["sex"],508],["Zamotané vánoční žárovičky",["absurdni"],509],["Odfkláknutá předehra",["sex"],510],["Přílišný tlak na klitoris",["sex"],511],["Bulimie",["hnus"],512],["Tvoje máma",["absurdni"],513],["Nagelovaný borec",["absurdni"],514],["Délka mého přirození",["sex"],515],["Propad tunelu Blanka",["politika"],516],["Dětské srdíčko",["absurdni"],517],["Kamarádství s výhodami",["sex"],518],["Božský Kája",["popkultura"],519],["Zapalování desinfekce",["absurdni"],520],["Sto tabletů týdně",["hnus"],521],["Strkání tužky do zadku",["hnus","sex"],522],["Puklý hemeroid",["hnus"],523],["Nezadržitelný smích při zmínce o Homo Erectus",["absurdni","sex"],524],["Svatba, dvě děti, nákupy, důchod, smrt.",["absurdni"],525],["Slušné vychování",["absurdni"],526],["Pražák",["absurdni"],527],["Brňák",["absurdni"],528],["Ostravák",["absurdni"],529],["Bod G",["sex"],530],["Eva a Vašek",["popkultura"],531],["Rozpálená žehlička",["hnus"],532],["Přerušovaná soulož",["sex"],533],["Otcův sklep",["absurdni"],534],["Rákosníček",["popkultura"],535],["Klystýr",["hnus","sex"],536],["Švejk",["popkultura"],537],["Kulervoucí frajeřina",["absurdni"],538],["Celulitida",["hnus"],539],["Tři klády najednou",["sex"],540],["Sledování porna na návštěvě u babičky",["sex"],541],["Předčasné vyvrcholení",["sex"],542],["11. září",["politika"],543],["Masáž se šťastným koncem",["sex"],544],["Viróza",["hnus"],545],["Šikana",["politika"],546],["Antidepresiva",["absurdni"],547],["Matriarchát",["politika"],548],["Já",["absurdni"],549],["Kulička mazu, semene a okousaných nehtů",["hnus","sex"],550],["Shrek",["popkultura"],551],["Sedm trpaslíků",["popkultura"],552],["Erotická verze Bible",["politika","sex"],553],["Naháč ve sparťanském kotli",["popkultura"],554],["Pohled na nahou babičku",["hnus","sex"],555],["Hra na ukulele",["absurdni"],556],["Dycky Most!",["popkultura"],557],["Když při hraní na písku zjistíš, že to hnědé není písek",["hnus"],558],["Distanční výuka",["absurdni"],559],["Mini maňásek na prostředníčku pravé ruky",["absurdni","sex"],560],["Šachovnice zaseknutá v řitním otvoru",["hnus","sex"],561],["Trojitý hamburger",["absurdni"],562],["Uranové tyče",["absurdni"],563],["Karpální tunel",["sex"],564],["Zavařovací sklenice, do které jsem si uprdnul",["hnus"],565],["Odčervování zachycené v přímém přenosu",["hnus"],566],["Kunda",["sex"],567],["Porcelánové střepy zaražené ve vagíně",["hnus","sex"],568],["Nechtěný vánoční dárek",["absurdni"],569],["Skautský tábor",["absurdni"],570],["Koncentrační tábor",["politika"],571],["Romantické vypuštění bílých holubic",["absurdni"],572],["Plácání se v bazénku mrtvých těl",["hnus"],573],["Staří lidé natáčející videa na TikTok",["popkultura"],574],["Babišova poezie",["politika"],575],["Obnažování na veřejnosti",["sex"],576],["Používání erotických pomůcek, které nebyly schváleny Evropskou komisí",["politika","sex"],577],["Svarta jump",["absurdni"],578],["Veganská bistra",["absurdni"],579],["Natáčení porna se sestřenicí",["sex"],580],["PES ve trojce",["politika"],581],["Sólo Adama Vojtěcha v Superstar",["politika","popkultura"],582],["Kousavý svetr, který stejně nosíš, protože ti ho upletla babička s rakovinou",["absurdni"],583],["Sraz anonymních alkoholiků v hospodě",["absurdni"],584],["Suché kvítí na hrobu tvé máti",["absurdni"],585],["Slevomat",["popkultura"],586],["Agraelus",["popkultura"],587],["Pětihodinová reakce od CzechClouda",["popkultura"],588],["Obepisování dvanáctiletých holkek na Lidé.cz",["politika","popkultura"],589],["OSTRAVA!!!",["absurdni"],590],["Zničující 5G čip ve vakcíně proti koronaviru",["politika"],591],["Lehce explodující koťátko",["absurdni"],592],["Ženy s velkým poprsím",["sex"],593],["Muži s velkým poprsím",["absurdni","sex"],594],["Nebinární okurka",["absurdni","politika"],595],["Ozáření výbuchem atomové bomby",["hnus","politika"],596],["Znásilňování USB hubu",["absurdni","sex"],597],["Zlomený kaktus v řitním otvoru",["hnus","sex"],598],["Alena Schillerová",["politika"],599],["Hrůzostrašná nehoda při laserové depilaci",["hnus"],600],["Moje úchylky",["sex"],601],["Komplikovaná oprava slovenského Lesního Kolového Traktoru LKT-81 Turbo",["absurdni"],602],["Anální znásilnění, zatímco jste uvízl/a hlavou ve sběrném zvonu na sklo",["hnus","sex"],603],["Práce v malé fabrice za krásných 13 000 kč v hrubém",["politika"],604],["Neúprosný BAN od Tomia Okamury- SPD oficiální stránka",["politika"],605],["Pěstování brambor na Marsu z vlastních výkalů",["hnus","popkultura"],606],["Menstruační kalíšek",["hnus"],607],["Když po sraní na WC po sobě zanecháš brutální smrad, ale ty jsi v klidu, protože jsi tam nastříkal hodně osvěžovače s vůní levandule",["hnus"],608],["Když se tě při sexu partnerka dožaduje o hlubší penetraci, ale tobě už došel penis",["sex"],609],["Plesnivý lilek",["hnus","sex"],610],["Ochlupení ožralého řidiče autobusu",["absurdni"],611],["Labužníci",["absurdni"],612],["Sýrový mlsoun",["absurdni"],613],["Ponožky v sandálech",["absurdni"],614],["Ta podivně vypadající bradavice na pravém varleti",["hnus","sex"],615],["Pizza s ananasem",["absurdni"],616],["Velký koberec a spousta izolační pásky",["absurdni","hnus"],617],["Latex",["sex"],618],["Ikonické duo Ovčáček a Zeman",["politika"],619],["Dáda Patrasová",["popkultura"],620],["Černobyl",["politika","popkultura"],621],["Hromada nekvalitního porna",["sex"],622],["Sledování porna s vaším EX",["sex"],623],["Soudní zákaz přiblížení",["politika"],624],["Zapíjení prášků na předpis alkoholem",["hnus"],625],["Superhrdinové v důchodovém věku",["absurdni","popkultura"],626],["Modřina na ruce a šlajs na noze",["hnus"],627],["Smysl života",["absurdni"],628],["Dogmatil",["absurdni"],629],["Jeden velkej tekutej",["absurdni","hnus"],630],["Diskriminativní monogamie",["politika","sex"],631],["Šnorchl připojený na výfuk auta",["hnus"],632],["Tetris pro chudé",["politika","popkultura"],633],["Myslivecký posed",["absurdni"],634],["Antigravitační kaše",["absurdni"],635],["Hromadné zvracení",["hnus"],636],["Okukování pacientů na psychiatrii",["absurdni"],637],["Když tě láska tvého života nechce",["absurdni"],638],["Kytarou po hlavě",["absurdni"],639],["Rum s colou",["absurdni"],640],["Jirka Babica",["popkultura"],641],["Slzy tvý mámy šedivý",["absurdni","popkultura"],642],["Homer Simpson",["popkultura"],643],["iPhone",["popkultura"],644],["Tetování na zadku",["absurdni"],645],["LGBT",["politika","sex"],646],["Uvěznění ve výtahu",["absurdni"],647],["Střed vesmíru",["absurdni"],648],["Až moc podojená kráva",["absurdni"],649],["Toi Toi Story",["hnus","popkultura"],650],["Mr. Bean",["popkultura"],651],["Raději knihu!",["absurdni"],652],["Profesionální truchlící na pohřbech",["absurdni"],653],["Archeolog fekálií",["hnus"],654],["Obočí Leonida Iljiče Brežněva",["politika"],655],["Kondom po záruční době",["sex"],656],["Krteček bez kalhotek",["popkultura","sex"],657],["Křeček Mireček",["absurdni"],658],["That's what she said!",["popkultura","sex"],659],["Párový profil na facebooku",["absurdni","popkultura"],660],["Smažák v housce",["absurdni"],661],["Bývalý valašský kníže Vlad III. Dracula, zvaný též Napichovač či Naražeč",["politika","popkultura"],662],["Šmejděníčko šmejdění",["absurdni"],663],["Babiččin popel",["absurdni"],664],["hromadné orgie",["sex"],665],["masáž se šťastným koncem",["sex"],666],["prokrastinace",["absurdni"],667],["sex z lítosti",["sex"],668],["Švédská trojka",["sex"],669],["Lehké ublinknutí při pouhé zmínce o bylinném likéru",["hnus"],670],["Bolestivá ejakulace",["hnus","sex"],671],["Kočkoholky",["absurdni"],672],["Stařenka v bazénu",["absurdni"],673],["Swingersparty",["sex"],674],["Vysoký jalovec",["absurdni"],675],["Eva a Vašek",["absurdni"],676],["Bába pod kořenem",["absurdni"],677],["Jiřina Bohdalová v latexovém oblečku",["popkultura","sex"],678],["Dáda Patrasová",["popkultura"],679],["Nesnesitelné svědění zad",["absurdni"],680],["Celý den strávený sledováním porna",["sex"],681],["Pár Pařmenů",["absurdni"],682],["Ta nesnesitelná kráva sedící vedle mě v autobuse",["absurdni"],683],["Pytel mrtvých batolat u mě ve sklepě",["hnus"],684],["Nemožná přeprava a následné sestavení šestnáctikolového amerického traktoru BigBud o výkonu 1000 koní",["absurdni"],685],["Tchýně z manželčiny strany",["absurdni"],686],["Miniaturní vibrátor",["sex"],687],["Dubínek",["absurdni"],688],["Jemnostpán Trautenberk",["popkultura"],689],["Zpovědnice",["politika"],690],["Skřítek s dvoumetrovým pérem",["absurdni","sex"],691],["Rakovina děložního čípku",["hnus","sex"],692],["Lidice",["politika"],693],["Spontánní samovznícení",["absurdni"],694],["Zkažený bramborový salát",["hnus"],695],["Pardubický \"perník\" podle originálního kolumbijského receptu",["politika"],696],["Recepty přeložené Google Translatorem",["absurdni","popkultura"],697],["Příjezdová trať do schromažďovacího tábora Terezín",["politika"],698],["Koťátko v asijské restauraci",["hnus","politika"],699],["Anonymní sex",["sex"],700],["Pravidelný klystýr",["hnus"],701],["Ta holka odvedle",["absurdni"],702],["Lahodné mléko z poprsí",["sex"],703],["Analní Kolík",["sex"],704],["Facebook",["popkultura"],705],["Marťánci",["absurdni"],706],["Pikachu",["popkultura"],707],["Penisové šílenství",["sex"],708],["Furry",["popkultura","sex"],709],["Nepříjemně špičatý dopravní kužel",["absurdni"],710],["Plesnivá vagína",["hnus","sex"],711],["Nafukovací pana",["sex"],712],["Natrhnutý řitní otvor",["hnus","sex"],713],["Nedobrovolná změna pohlaví",["politika","sex"],714],["Elmo",["popkultura"],715],["Agresivní křeček",["absurdni"],716],["Plesnivý sýr",["hnus"],717],["Teroristický útok",["politika"],718],["Pedofil",["politika","sex"],719],["Dominátor",["sex"],720],["Aristoteles",["popkultura"],721],["Cracknutý Windows 10",["popkultura"],722],["Městská policie",["politika"],723],["Spadlý kopeček zmrzliny",["absurdni"],724],["Černá díra",["absurdni"],725],["Tramvaj plná bezdomovců",["hnus","politika"],726],["Pedofilní strýček",["politika","sex"],727],["Vlhká třináctka",["sex"],728],["20 cm plus",["sex"],729],["Chleba s máslem se salámem",["absurdni"],730],["Můj milostný život",["absurdni"],731],["Rouška",["absurdni","politika"],732],["e-girl",["popkultura"],733],["Stránka pro dospělé",["popkultura","sex"],734],["Hnědá věc, co nechutná jako čokoláda",["hnus"],735],["Kočičí guláš",["hnus"],736],["Zmrzlina roztávající v análním otvoru",["hnus","sex"],737],["Dopravní kužel",["absurdni"],738],["Světelný meč",["popkultura"],739],["Moje thajská přítelkyně",["politika","sex"],740],["Guláš",["absurdni"],741],["Filozofující bezdomovec",["absurdni","politika"],742],["3 průměrní sledující na Twitchi",["popkultura"],743],["Zorro mstitel",["popkultura"],744],["My Little Pony",["popkultura"],745],["Gumová pěst",["sex"],746],["Na to nebudu odpovídat",["absurdni"],747],["Dobře rozjetá informatická párty",["absurdni"],748],["Rámus skrze který neslyšíš ani vlastní myšlenky",["absurdni"],749],["Franc Josef II.",["politika"],750],["Karlík a továrna na čokoládu",["popkultura"],751],["Milosrdné oslepnutí na nuda pláži plné důchodců",["absurdni","hnus"],752],["Tatranka v trojobalu",["popkultura"],753],["Promaštěná husička",["hnus","sex"],754],["DDOS Attack",["popkultura"],755],["Siamská dvojčata",["absurdni"],756],["Prošlá antikoncepce",["hnus","sex"],757],["Elon Musk",["popkultura"],758],["Psíčková",["absurdni"],759],["Takeshiho hrad",["popkultura"],760],["Rasistický Číňan",["politika"],761],["Vzestup třetí říše",["politika"],762],["nadrženej děda",["sex"],763],["Insulin",["absurdni"],764],["Pád ze schodů",["hnus"],765],["Dildo místo kladiva.",["sex"],766],["Čtyřicetiletý panic",["popkultura","sex"],767],["Tank T-34",["politika"],768],["Nevlastní bratranec z druhého kolene",["absurdni"],769],["Pořádná nakládačka",["hnus"],770],["Třetí světová",["politika"],771],["Sliny onkologického pacienta",["hnus"],772],["Peníze",["politika"],773],["Pořádná lajna kokainu",["absurdni"],774],["Žraní mrtvol",["hnus"],775],["Cikán, co tahá tank traktorem",["absurdni","politika"],776],["Zvracení v autobuse",["hnus"],777],["Zúžená předkožka",["hnus","sex"],778],["Zástup černých lidí žádajících práva.",["politika"],779],["fake taxi",["popkultura","sex"],780],["Rick Astley",["popkultura"],781],["Dvoumetrový zweihander.",["absurdni"],782],["2L Braníka v PET",["popkultura"],783]]};
 const count=n=>(n>=1000?legacy.black[n-1000][0]:black[n][0]).split('___').length-1;
function pool(k,packs){
 const list=packs.includes('lounge')?(k==='white'?white:black).map((_,i)=>i):[];
 legacy[k].forEach(([,tags],i)=>{if(tags.some(tag=>packs.includes(tag)))list.push(1000+i)});
 if(k==='white'&&packs.includes('joker'))for(let j=0;j<24;j++)list.push(900000+j);
 return list
}
function configure(g,a){
 const {packs=['lounge'],roomName='',capacity=6,goal=3,cardLang='en'}=a;
 need(typeof roomName==='string'&&roomName.length<=40&&Number.isInteger(capacity)&&capacity>=3&&capacity<=15&&capacity>=ids(g).length);
 need([1,3,5,7,10,12,15,18,20].includes(goal)&&['en','cs','sk'].includes(cardLang));
 const allowed=cardLang==='cs'?['lounge','joker','absurdni','sex','hnus','politika','popkultura']:['lounge','joker'];
 need(Array.isArray(packs)&&packs.length<=7&&packs.every(k=>allowed.includes(k))&&pool('black',packs).length>0);
 Object.assign(g,{roomName:roomName.trim(),capacity,goal,cardLang,packs:[...new Set(packs)]})
}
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
  d.dealt[i]=(d.size||10)-d.hands[i].length;
  while(d.hands[i].length<(d.size||10)){
   if(!d.draw.length){d.draw=shuffle(d.discard);d.discard=[]}
   d.hands[i].push(d.draw.pop())
  }
 }
}
function deal(g){
 const d=g.table;
 d.texts={};d.nextAt=0;d.preview=-1;d.submissions={};d.order=[];d.winner=null;g.round++;g.deal++;
 if(!d.pile.length)d.pile=shuffle(pool('black',g.packs||['lounge']));
 d.prompt=d.pile.pop();g.phase='submit';refill(g)
}
function reveal(g){
 const d=g.table,authors=ids(g).filter(i=>i!==g.turn);
 if(authors.every(i=>d.submissions[i])){d.order=shuffle(authors);g.phase='judge'}
}
function begin(g,now){
 g.event='';g.turn=ids(g)[0];g.round=0;g.deadline=0;
 if(g.game==='cards'){
  const packs=g.packs||['lounge'],draw=shuffle(pool('white',packs));
  g.table={draw,size:Math.min(10,Math.floor(draw.length/ids(g).length)),discard:[],hands:Object.fromEntries(ids(g).map(i=>[i,[]])),pile:shuffle(pool('black',packs))};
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
  const texts={};
  for(const id of a.picks)if(id>=900000){
   const value=a.texts?.[id];need(typeof value==='string'&&value.trim()&&value.length<=120);
   texts[id]=value.trim().replace(/\s+/g,' ')
  }
  Object.assign(d.texts??={},texts);
  d.submissions[i]=[...a.picks];reveal(g)
 }else if(a.type==='preview'||a.type==='judge'){
  need(g.phase==='judge'&&i===g.turn&&Number.isInteger(a.index)&&d.order[a.index]!==undefined);
  if(a.type==='preview'){d.preview=a.index;return}
  need(d.preview===a.index);
  for(const j of d.order)d.discard.push(...d.submissions[j]);
  d.winner=d.order[a.index];g.scores[d.winner]++;
  for(const j of d.order)d.hands[j]=d.hands[j].filter(n=>!d.submissions[j].includes(n));
  if(g.scores[d.winner]>=g.goal){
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
 const answers=won?[d.submissions[d.winner]]:g.phase==='judge'?d.order.map(j=>d.submissions[j]):[];
 const texts=Object.fromEntries(answers.flat().filter(id=>id>=900000).map(id=>[id,d.texts[id]]));
 return {texts,preview:judge?d.preview:-1,nextAt:d.nextAt,drawCount:d.draw.length,discardCount:d.discard.length,dealt:d.dealt,hand:(d.hands[i]||[]).filter(n=>!d.submissions[i]?.includes(n)),prompt:d.prompt,count:count(d.prompt),submitted:!!d.submissions[i],total:Object.keys(d.submissions).length,
  answers,winner:d.winner,chosen:won?0:-1}
}

 return {configure,begin,action,depart,tick,publicTable}
})();
const modes={A:'Classic',B:'Rotation',C:'Host-paced'};
const rules={A:'Yes keeps your turn. No passes it on.',B:'One question or guess per turn.',C:'The host decides when to pass the turn.'};

const check=(v,msg='That action is no longer available.')=>{if(!v)throw Error(msg)};
function shuffled(list){let a=[...list];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function create(name,code){
 return {code,game:'social',cardLang:'en',venue:'penthouse',goal:3,table:null,looks:[],match:0,names:[name],host:0,watch:[],gone:[],offline:[],away:[],mode:'A',seconds:0,rounds:1,allowWatch:true,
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
 if(a.type==='cardSetup'){
  check(host&&phase==='lobby'&&g.game==='cards');other.configure(g,a);g.seq++;return
 }
 if(a.type==='cardLang'){
  check(host&&phase==='lobby'&&g.game==='cards'&&['cs','sk','en'].includes(a.cardLang));
  if(a.cardLang!=='cs'&&g.packs?.some(k=>!['lounge','joker'].includes(k)))g.packs=['lounge',...(g.packs.includes('joker')?['joker']:[])];
  g.cardLang=a.cardLang;g.seq++;return
 }
 if(a.type==='select'){
  check(host&&phase==='lobby'&&['who','cards','dice','social'].includes(a.game));
  check(a.game==='cards'||players(g).length<=6);
  g.game=a.game;if(g.game==='cards')g.capacity=Math.max(g.capacity||6,players(g).length);g.event='';g.seq++;return
 }
 if(a.type==='venue'){
  check(host&&phase==='lobby'&&['penthouse','stars','ember','train','yacht'].includes(a.venue));
  g.venue=a.venue;g.seq++;return
 }
 if(a.type==='goal'){
  check(host&&phase==='lobby'&&[1,3,5,7,10,12,15,18,20].includes(a.goal));g.goal=a.goal;g.seq++;return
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
 // Only bounded avatar angles travel with presence, never the camera rotation.
 me.pose=Array.isArray(a.pose)&&a.pose.length===2&&a.pose.every(Number.isInteger)?
  [Math.max(-55,Math.min(55,a.pose[0])),Math.max(-20,Math.min(25,a.pose[1]))]:null;
 me.events=me.events.filter(e=>e.num>(a.ack||0));
 return {peers:[...peers].filter(([id])=>id!==i).map(([id,p])=>({id,session:p.session,name:room.g.names[id],pose:p.pose})),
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
  const name=String(a.name||'').trim();check(name&&name.length<=24,'Choose a name of up to 24 characters.');
  if(!joining){
   check(rooms.size<500);
   r={uid:randomUUID(),members:[],g:create(name,code),keys:[],seen:[],activity:[]};if(a.game!==undefined){check(['social','cards','who','dice'].includes(a.game));r.g.game=a.game}
   if(a.cardLang!==undefined){check(['cs','sk','en'].includes(a.cardLang));r.g.cardLang=a.cardLang}
   if(r.g.game==='cards')other.configure(r.g,a);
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
    check(g.phase==='lobby','The round has started.');check(players(g).length<(g.game==='cards'?g.capacity||6:6),'This table is full.')
   }
   g.names.push(name);g.scores.push(0);g.seq++
  }
  i=seat(r,now);(r.g.badges??={})[i]=Number.isInteger(a.badge)&&a.badge>=0&&a.badge<71?a.badge:-1;r.members[i]=member;r.g.looks[i]=member?profile(member).look:null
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