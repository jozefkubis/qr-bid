# Feature 20 – Legal & Information Pages

**Stav:** Stage A implementovaná a manuálne akceptovaná. Stage B implementovaná a čaká na manuálnu akceptáciu. Stage C implementovaná a čaká na manuálnu akceptáciu. Stage D je v plánovaní a Stage D.1 je rozpracovaná.

Riadiaci dokument je [Právne a produktové rozhodnutia](../legal-decisions.md). Domovská stránka už obsahuje sekciu Ako to funguje.

## Etapy

| Etapa | Rozsah |
| --- | --- |
| Stage A – Shared information layout & footer | Spoločná pätička, layout, SK/EN navigácia a lokálne ukážky ôsmich trás. |
| Stage B – How It Works & FAQ | Schválený informačný obsah pre `/how-it-works` a `/faq`. |
| Stage C – Auction Rules & Prohibited Items | Schválený obsah pre `/auction-rules` a `/prohibited-items`. |
| Stage D – Terms of Use, Privacy Policy, Cookie Policy & Contact | Schválený obsah pre `/terms`, `/privacy`, `/cookies` a `/contact`. |

### Stage A a postupné sprístupnenie

Pre pilot sú v lokálnom produkčnom builde dostupné slovenské trasy `/sk/terms`, `/sk/privacy` a `/sk/contact` cez existujúcu informačnú trasu. Právne stránky sa vykresľujú zo slovenských pracovných návrhov a slovenská pätička odkazuje na všetky tri stránky. Adresa bydliska a účinnosť ostávajú otvorené pred zverejnením.

- `InformationPageLayout` používa hlavičku z lokalizovaného layoutu a vykresľuje jednu spoločnú pätičku. Podporuje voliteľný podnadpis, dátum účinnosti, verziu a zoznam dostupných súvisiacich stránok.
- Povolené slugy a skupiny pätičky sú v `lib/information-pages.ts`. Lokálne `npm run dev` otvára dokončené testovacie stránky a priamy prístup k štyrom pracovným ukážkam Stage D v SK aj EN. Pätička v lokálnom vývoji odkazuje na štyri stránky Stage B a C. Pracovné ukážky majú `noindex` a v produkčnom builde vracajú 404.
- Po schválení konkrétnej stránky vytvoriť jej statickú trasu pod `app/[locale]/` so schváleným SK a EN obsahom. Statická trasa má prednosť pred dynamickou ukážkou. Pri schválení verejného sprístupnenia pridať slug medzi publikované odkazy. Overiť obe verzie a prepojenia v produkčnom builde pred nasadením. Právne dokumenty doplniť o schválenú verziu a dátum účinnosti.

### Stage B – Ako to funguje a Časté otázky

- Dve statické trasy v SK a EN používajú spoločný serverový `InformationPageLayout`. Schválené znenie a lokalizované metaúdaje sú v `messages/sk.json` a `messages/en.json` pod `Information.HowItWorks` a `Information.Faq`.
- Ako to funguje má dva päťkrokové návody pre predávajúceho a prihadzujúceho, prehľad výhod a odkazy na vytvorenie aukcie a FAQ. Stĺpce sa zobrazia vedľa seba od 768 px. FAQ zoskupuje 24 otázok do štyroch tém. Natívne prvky `details` sú predvolene zatvorené a dajú sa otvárať nezávisle. FAQ odkazuje späť na návod.
- `publishedInformationPages` ostáva prázdny. Statické stránky sú dostupné v lokálnom vývoji a majú `noindex`. Pred publikovaním preveriť právne formulácie a potvrdiť funkčný kontakt na podporu. Odkazy sa riadia dostupnosťou cieľovej stránky.
- Stage C doplnila do návodu a FAQ povinnú lokalitu predmetu a schválenú podmienku overeného e-mailu pri prihadzovaní. Serverová akcia vytvorenia vyžaduje lokalitu s 2–120 znakmi. Serverová akcia prihodenia vyžaduje reláciu a databázová funkcia profil. Obe cesty bez samostatnej kontroly stavu overenia e-mailu. Pred publikovaním treba overiť, či nastavenie Clerk vylučuje neoverený účet, alebo schváliť doplnenie serverovej kontroly. Text o veku a súkromnom predaji opisuje schválené produktové pravidlá. Ich technické vynucovanie patrí do Feature 21.

### Stage C – Pravidlá aukcií a povolené a zakázané predmety

- Obe statické trasy používajú `InformationPageLayout` s predvolenou šírkou a lokalizovanými metaúdajmi. Produktovo schválené pracovné znenie je v katalógoch pod `Information.AuctionRules` a `Information.ProhibitedItems`.
- Pravidlá majú 14 číslovaných sekcií a natívny obsah s rovnakými kotvami v oboch jazykoch. Zoznam predmetov rozlišuje povolené, zakázané a nepodporované položky nadpisom, ikonou a akcentom Terra. Verzia a účinnosť zostávajú nevyplnené do schválenia.
- Prepojenia medzi dokončenými stránkami sa zobrazujú podľa dostupnosti. V lokálnom kóde je pre pilot v zozname `publishedInformationPages` iba návod Ako to funguje (SK a EN). Odkaz sa zobrazuje aj v pätičke detailu reálnej aukcie. Odkazy na Podmienky používania a Kontakt sa zobrazia po sprístupnení cieľovej stránky.
- Kontrola zdrojového kódu potvrdila pevný termín, minimálne navýšenie, zákaz vlastného prihodenia, blokovanie úprav vrátane fotografií po prvej ponuke, zrušenie, výsledkové poradie, 48-hodinovú lehotu od vydania, chránené kontakty, pokračovanie po odstúpení a evidenciu dokončenia. Pred publikovaním odporúčame spresniť, že doplnenie informácií sa týka aktívnej aukcie. Funkčný kontakt podpory a právne posúdenie zostávajú otvorené. Samostatné odmietnutie výsledku predávajúcim patrí do Feature 25.

## Trasy a obsah

Tabuľka uvádza logické cesty. Existujúci next-intl používa povinný prefix `/sk` alebo `/en` a predvolený jazyk EN. Slugy zostanú rovnaké v oboch jazykoch. Schválené stránky budú po sprístupnení verejné bez prihlásenia.

| Cesta | SK / EN | Štruktúra obsahu |
| --- | --- | --- |
| `/terms` | Podmienky používania / Terms of Use | Prevádzkovateľ, rozsah a bezplatnosť služby, účty a vek 18+, súkromný predaj, pravidlá používania, obsah a povinnosti, nezáväzné ponuky, dohoda a platba mimo QRBid, kontakt a zmeny podmienok. |
| `/privacy` | Ochrana osobných údajov / Privacy Policy | Prevádzkovateľ a kontakt, kategórie a zdroje údajov, účely a overené právne základy, verejné a chránené údaje, príjemcovia a prenosy, retencia, práva a dostupný postup žiadosti. |
| `/cookies` | Pravidlá používania cookies / Cookie Policy | Overený inventár cookies a podobných technológií, účely, poskytovatelia, trvanie a dostupné nastavenia. Analytiku opísať až podľa skutočnej integrácie a právneho posúdenia. |
| `/auction-rules` | Pravidlá aukcií / Auction Rules | Povinnosti účastníkov, publikovanie a úpravy po prvom prihodení, nezáväzné ponuky a história, predčasné zrušenie, pevný koniec, 48-hodinová výzva, odmietnutie, kontakty, rokovanie a evidencia dokončeného predaja. |
| `/prohibited-items` | Povolené a zakázané predmety / Allowed and Prohibited Items | Povolený fyzický majetok, úplný zoznam zákazov podľa LEGAL-005, hranice pre služby a digitálne produkty, odkaz na dostupný spôsob kontaktu. Odkaz na nahlasovací formulár až po Feature 22. |
| `/contact` | Kontakt / Contact | Potvrdené údaje prevádzkovateľa a kanály pre podporu, ochranu súkromia a otázky k obsahu podľa skutočne dostupných postupov. Transakčnú adresu automaticky nepoužiť ako adresu podpory. |
| `/faq` | Časté otázky / FAQ | Stručné odpovede k účtu, zdieľaniu QR, výške ponuky, zrušeniu, lehote, odmietnutiu, výmene kontaktov a platbe mimo QRBid. Odkazy na súvisiace pravidlá. |
| `/how-it-works` | Ako to funguje / How It Works | Krátky priebeh vytvorenia a zdieľania aukcie, prihodenie, riadny koniec alebo zrušenie, výsledková výzva, potvrdenie záujmu a dohoda mimo platformy. Vychádza z existujúcej domovskej sekcie. |

## Implementačný plán

1. Pripraviť mapu trás a prepojení. Použiť existujúce `i18n/navigation` odkazy, spoločný layout a lokalizované titulky a metaúdaje. Pri prepnutí jazyka zachovať otvorený dokument.
2. Použiť Terra tokeny, čitateľný stĺpec, logické nadpisy a viditeľný fokus. Právne dokumenty (Terms, Privacy, Cookies, Auction Rules a Prohibited Items) majú zobrazenú verziu a dátum účinnosti s významovou paritou medzi SK a EN.
3. Sprístupniť všetkých osem odkazov v spoločnej pätičke na mobile aj desktope. Prepojiť Terms s pravidlami a zakázanými predmetmi, Privacy s Cookies a Contact a FAQ a How It Works s pravidlami. FAQ a How It Works ostanú jednoduché statické informačné stránky.
4. Oddeliť prípravu obsahu od zverejnenia. Pred sprístupnením potvrdiť údaje prevádzkovateľa, výsledky právneho a technického preverenia a dostupné používateľské postupy. Zosúladiť obe jazykové verzie s nasadeným stavom a schváliť účinnosť a verziu.

## Akceptačné kritériá

- Všetkých 16 lokalizovaných stránok je po schválení dostupných aj bez relácie. Pätička na mobile aj desktope vedie na správne lokalizované trasy a prepínač jazyka zachová dokument.
- Pri šírke 320 px aj na desktope sú odseky a navigácia čitateľné bez vodorovného posuvu. Nadpisy a odkazy sú zrozumiteľné aj pri navigácii klávesnicou a čítačkou obrazovky.
- SK a EN majú zhodný význam a konzistentné pojmy **prihodenie / bid**, **výsledková výzva / result offer**, **potvrdiť záujem / confirm interest** a **dokončený predaj / completed sale**. Právne dokumenty zobrazujú schválenú rovnakú verziu a účinnosť.
- Zverejnený obsah používa potvrdené identifikačné údaje a existujúce funkcie. Finálne právne texty sa zverejnia až po schválení.

## Stage D.1 – Podmienky používania

**Stav:** Rozpracované. Slovenský [pracovný návrh v1.0](../legal-drafts/terms-of-use.sk.md) je obsahovo schválený a zatiaľ neurčený na verejné publikovanie. V návrhu je uvedený Jozef Kubis ako fyzická osoba. Adresa prevádzkovateľa a dátum účinnosti zostávajú otvorené. Obsahovo zhodná anglická verzia je budúca úloha. Pravidlá verziovania a prijatia upravuje [LEGAL-011](../legal-decisions.md#legal-011--verziovanie-právnych-dokumentov). Kontaktná stránka má vychádzať zo [schválených adries](../legal-decisions.md#kontaktné-adresy).

### Kontrola oproti pravidlám a repozitáru

| Článok | Zistenie a stav |
| --- | --- |
| 2, 5–8, 12–13 | Model nezáväzných ponúk a dohoda mimo QRBid sú schválené. Kód blokuje prihodenie vlastníka a samostatnú úpravu alebo vymazanie ponuky. Vlastník môže aukciu predčasne zrušiť s dôvodom. Výsledkový tok umožňuje posun po odmietnutí alebo expirácii a sprístupňuje meno a overený e-mail oprávnenej dvojici v chránenej časti. |
| 3–4 | Podmienky účtu 18+ a súkromného predaja sú schválené pravidlá. Ich potvrdenia plánuje Feature 21. Verejný detail je čitateľný bez účtu. Vytvorenie a prihodenie kontrolujú reláciu a profil. Samostatnú serverovú kontrolu overeného e-mailu tieto akcie nevykonávajú. Treba overiť nastavenia Clerk vrátane sociálnej registrácie. |
| 7 | Databáza počíta 48 hodín od vydania výzvy (`issued_at`), bez ohľadu na otvorenie stránky alebo doručenie e-mailu. Pravidlá aukcií hovoria o vydaní výzvy. Samostatné odmietnutie výsledku predávajúcim s pravdivým dôvodom patrí do Feature 25. |
| 9–10, 14 | Pravidlá aukcií a zoznam zakázaných predmetov existujú lokálne. Nahlasovací formulár, moderovanie, odôvodnenie, prehodnotenie a auditná história administratívnych zásahov sú plánované. Zrušenie vlastníkom podľa Feature 19 je implementované. Administratívne pozastavenie alebo zrušenie pri technickom výpadku zatiaľ chýba. |
| 15–16 | Ochrana osobných údajov a Pravidlá cookies sú pracovné stránky. Životný cyklus vymazania účtu pokryje [Feature 23](23-privacy-account-management.md). Automatickú retenciu a čistenie pokryje Feature 24. |
| 17, 19 | Evidencia aktívneho prijatia podmienok, opätovné prijatie a pravidlá prístupu po zmene verzie patria do Feature 21. Kontaktné adresy sú schválené. Doručiteľnosť a prevádzkový postup ostávajú na overenie. |

### Schválené spresnenia a otvorené úlohy

- Článok 3 odlišuje verejné prezeranie bez registrácie od funkcií vyžadujúcich účet a vek najmenej 18 rokov. Overenie e-mailu vrátane sociálnej registrácie je otvorená úloha Feature 21.
- Článok 7 viaže začiatok 48-hodinovej lehoty na vydanie výzvy v systéme. Otvorenie stránky ani doručenie e-mailu lehotu nemenia. Odmietnutie výsledku predávajúcim s pravdivým dôvodom zostáva vo Feature 25.
- Po schválení času sprístupnenia Feature 23 zosúladiť článok 16 a dokument o ochrane osobných údajov so skutočne dostupným postupom vymazania účtu.
- Pred verejným spustením zabezpečiť schválené minimum podľa [Feature 22](22-reporting-moderation.md) a zosúladiť články 10 a 14 so skutočne dostupnými postupmi.

Kontrola vychádza zo zdrojového kódu, migrácií a projektových rozhodnutí. Produkčné nastavenia Clerk, správanie nasadenej aplikácie a funkčnosť schránok sa v tejto fáze neoverovali.


## Stage D.2 – Ochrana osobných údajov

**Stav:** Rozpracované. Slovenský [pracovný návrh v1.0](../legal-drafts/privacy-policy.sk.md) obsahuje všetkých 20 schválených článkov a je neurčený na verejné publikovanie. Kontrola pracovného návrhu prebehla a schválené spresnenia sú zapracované. Právne a technické overenia pred publikovaním zostávajú otvorené.

- Schválené cieľové lehoty sú v [Feature 24](24-data-retention-cleanup.md). Repozitár zatiaľ neobmedzuje verejný detail ani priame verejné URL fotografií po 90 dňoch. Automatické odstraňovanie údajov patrí do Feature 24 a vymazanie účtu cez Clerk do [Feature 23](23-privacy-account-management.md).
- Pred publikovaním zostávajú otvorené identifikácia prevádzkovateľa, dátum účinnosti, DPA s poskytovateľmi, prenosy mimo EHP, skutočné umiestnenie údajov a záloh a doby uchovávania technických záznamov. Finálne preveriť právne základy spracúvania a úplnosť informácií podľa článkov 13 a 14 GDPR.

### Kontrola všetkých článkov a otvorené overenia

| Článok | Zistenie a prípadný návrh |
| --- | --- |
| 1 | Úvod zodpovedá účelu dokumentu. Deklaráciu súladu posúdiť pri finálnej právnej kontrole. |
| 2 | Doména a kontakt sú schválené. Doplnené meno Jozef Kubis a postavenie fyzickej osoby. Adresa prevádzkovateľa zostáva otvorená. |
| 3 | Zásady minimalizácie a absencia reklamného profilovania zodpovedajú schválenému modelu. Skutočnú prax preveriť pri audite poskytovateľov. |
| 4 | Clerk zabezpečuje autentifikáciu a profilový tok synchronizuje meno a jazyk. Potvrdenie veku a prijatie podmienok patria do Feature 21, evidencia nahlásení a moderovania do Feature 22. Návrh uvádza povinnú verejnú lokalitu pri nových aukciách a odlišuje ju od adresy bydliska a GPS polohy. Otvorené zostáva odlíšenie plánovaných záznamov od existujúcich a prípadné spresnenie serverového času prijatia ponuky. Rozsah technických údajov zostáva na overenie. |
| 5 | Zoznam zodpovedá GDPR-004. Skutočné registračné polia Clerk vrátane sociálnej registrácie zostávajú na overenie. |
| 6 | Účely zodpovedajú schváleným tokom. Pri právnej kontrole priradiť základy ku konkrétnym operáciám, preveriť nevyhnutnosť podľa čl. 6 ods. 1 písm. b), konkrétne zákonné povinnosti a oprávnené záujmy. |
| 7 | Verejná história používa pseudonymizované označenia. Vlastný avatar vidí prihlásený prihadzujúci. Návrh výslovne uvádza prístup komukoľvek s odkazom aj bez registrácie. Preveriť informovanie o údajoch tretích osôb v používateľskom obsahu. |
| 8 | Návrh výslovne obmedzuje prístup ku kontaktom na oprávnenú dvojicu v chránenej časti po potvrdení záujmu. Formuláciu o zodpovednosti za ďalšie spracovanie preveriť právne. |
| 9 | Poskytovatelia a ich účely zodpovedajú GDPR-006. Overiť ich úlohy, DPA, subdodávateľov a skutočný rozsah sprístupnenia. |
| 10 | Konkrétne krajiny, dátové regióny, umiestnenie záloh a mechanizmy prenosov mimo EHP zostávajú otvorené. Doplniť podľa zmlúv a konfigurácie. |
| 11 | Pilot neuplatňuje plánované lehoty Feature 24. Ukončený detail a priame URL fotografií zostávajú dostupné. Overiť skutočné lehoty technických záznamov, komunikácie a záloh. |
| 12 | Pilot uvádza manuálnu žiadosť cez privacy@getqrbid.com. Aplikačný handler `user.deleted` a automatické čistenie Supabase a Storage zatiaľ chýbajú. |
| 13 | Autentifikácia, serverové kontroly a databázové oprávnenia majú oporu v repozitári. Prevádzkové záznamy a postup pri incidente preveriť vo Feature 27. |
| 14 | Manuálne uplatňovanie práv cez privacy@getqrbid.com zodpovedá GDPR-007. Návrh uvádza najviac jeden mesiac na odpoveď a na oznámenie prípadného predĺženia s dôvodmi. Predĺženie je možné v zákonom odôvodnených prípadoch najviac o ďalšie dva mesiace. |
| 15 | Uvedený slovenský úrad a doména zodpovedajú oficiálnemu zdroju. Priamy odkaz na oficiálny postup úradu je doplnený. |
| 16 | Repozitár používa autentifikačné a jazykové mechanizmy s cookies. Inventár nasadených technológií, dobu uchovávania a potrebu súhlasu treba preveriť pred publikovaním. |
| 17 | Hranica 18+ je zosúladená s článkom 3 podmienok a platí pre funkcie účtu. Aukcie možno s odkazom prezerať bez registrácie a bez tejto vekovej podmienky. Potvrdenie veku a uplatňovanie opatrení zostávajú na preverenie. |
| 18 | Výsledkové spracovanie automaticky vyhodnocuje ponuky v rámci modelu nezáväzných ponúk. Záver o čl. 22 GDPR ponechať na finálne právne posúdenie. |
| 19 | Verzia, účinnosť a informovanie o podstatných zmenách zodpovedajú LEGAL-011. Dátum účinnosti a vykonanie informovania zostávajú otvorené. |
| 20 | Kontakty sú zo schváleného zoznamu. Overiť ich doručiteľnosť a pripravenosť súvisiacich dokumentov pred odkazovaním z verejnej stránky. |

Pri kontrole úplnosti podľa článkov 13 a 14 GDPR preveriť najmä zdroje údajov zo sociálneho prihlásenia a údaje tretích osôb v aukčnom obsahu, povinnosť poskytnúť vyžadované údaje a následky ich neposkytnutia. [GDPR na EUR-Lexe](https://eur-lex.europa.eu/eli/reg/2016/679/oj) · [Konanie o ochrane osobných údajov](https://dataprotection.gov.sk/sk/urad/konanie-ochrane-osobnych-udajov/)
