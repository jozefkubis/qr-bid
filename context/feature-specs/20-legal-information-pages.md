# Feature 20 – Legal & Information Pages

**Stav:** Stage A implementovaná a manuálne akceptovaná. Stage B implementovaná a čaká na manuálnu akceptáciu. Stage C implementovaná a čaká na manuálnu akceptáciu. Stage D je plánovaná.

Riadiaci dokument je [Právne a produktové rozhodnutia](../legal-decisions.md). Domovská stránka už obsahuje sekciu Ako to funguje.

## Etapy

| Etapa | Rozsah |
| --- | --- |
| Stage A – Shared information layout & footer | Spoločná pätička, layout, SK/EN navigácia a lokálne ukážky ôsmich trás. |
| Stage B – How It Works & FAQ | Schválený informačný obsah pre `/how-it-works` a `/faq`. |
| Stage C – Auction Rules & Prohibited Items | Schválený obsah pre `/auction-rules` a `/prohibited-items`. |
| Stage D – Terms of Use, Privacy Policy, Cookie Policy & Contact | Schválený obsah pre `/terms`, `/privacy`, `/cookies` a `/contact`. |

### Stage A a postupné sprístupnenie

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
- Prepojenia medzi štyrmi dokončenými stránkami sa zobrazujú podľa dostupnosti. Odkazy na Podmienky používania a Kontakt sa zobrazia po sprístupnení cieľovej stránky. `publishedInformationPages` ostáva prázdny, priame produkčné URL vracajú 404.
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
