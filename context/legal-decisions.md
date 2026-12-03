# QRBid – Právne a produktové rozhodnutia

Tento dokument je záväzným produktovým vstupom pre budúce implementácie. Rozhodnutia opisujú schválený cieľový stav. Stav nasadenia a overenia eviduje [progress tracker](progress-tracker.md). Právne posúdenie súladu s GDPR, DSA a slovenskou legislatívou je podmienkou verejného spustenia.

## LEGAL-001 – Právny charakter QRBid

- QRBid je platforma na získavanie nezáväzných cenových ponúk. Prihodenie nezakladá povinnosť kúpiť ani predať predmet. Najvyššia ponuka automaticky nezakladá nárok na jeho kúpu.
- Potvrdením záujmu nevzniká automaticky kúpna zmluva. Oprávneným účastníkom sa vzájomne sprístupní meno a overený e-mail v chránenej časti aplikácie.
- Obchod prebieha mimo QRBid. QRBid nespracúva platby za predmet a nie je zmluvnou stranou následného predaja.

## LEGAL-002 – Odvolanie prihodenia

- Používateľ nemôže samostatne odvolať ani vymazať zaznamenané prihodenie. História sa uchováva podľa retenčných pravidiel v GDPR-002.
- Výsledkovú výzvu môže odmietnuť bez sankcie. Rokovanie môže ukončiť aj po potvrdení záujmu.
- Pri omyle alebo zneužití účtu môže kontaktovať podporu.

## LEGAL-003 – Povinnosti predávajúceho

- Byť vlastníkom predmetu alebo mať oprávnenie na predaj. Uviesť pravdivé informácie a známe podstatné vady, mať oprávnenie zverejniť fotografie a skutočný záujem predmet predať.
- Nemanipulovať s cenou, neprihadzovať na vlastnú aukciu a rešpektovať pravidlá úprav po prvom prihodení.
- Pri predčasnom zrušení aukcie a pri odmietnutí výsledku uviesť pravdivý dôvod. Po potvrdení záujmu komunikovať a rokovať v dobrej viere.
- Predávajúci nemá povinnosť uzatvoriť kúpnu zmluvu. Mechanizmus odmietnutia výsledku predávajúcim je plánovaný vo Feature 25.

## LEGAL-004 – Povinnosti prihadzujúceho

- Prihadzovať iba pri skutočnom záujme, používať pravdivé údaje, nemanipulovať s cenou a nezneužívať účty.
- Pred potvrdením prihodenia skontrolovať výšku ponuky a dodržať 48-hodinovú lehotu výsledkovej výzvy.
- Pred potvrdením záujmu môže výzvu odmietnuť bez dôvodu. Po potvrdení môže ukončiť rokovanie a mal by o tom predávajúceho informovať a uviesť dôvod.
- QRBid neuplatňuje finančné sankcie za neuskutočnenie kúpy.

## LEGAL-005 – Povolené a zakázané predmety

**Povolené** sú bežný hnuteľný majetok, nehnuteľnosti, parkovacie miesta, vozidlá, elektronika, nábytok, detský sortiment, športové vybavenie, zberateľské predmety, náradie a pracovné vybavenie a ostatný povolený fyzický majetok.

**Zakázané** sú zbrane, strelivo a výbušniny, drogy a omamné látky, lieky a regulované zdravotnícke výrobky, alkohol, tabakové a nikotínové výrobky, živé zvieratá, ukradnutý majetok a falzifikáty, osobné údaje, doklady a používateľské účty, pornografický obsah, kryptomeny, cenné papiere a finančné produkty, predmety porušujúce autorské práva a iný nezákonný alebo nebezpečný obsah.

Služby a digitálne produkty zatiaľ nepodporujeme. Formulár zatiaľ nebude vyžadovať kategóriu.

## LEGAL-006 – Prevádzkovateľ a obchodný model

- QRBid bude od začiatku určený širokej verejnosti. Registrovaní oprávnení používatelia budú môcť vytvárať vlastné aukcie. Aukcie zostávajú dostupné cez odkaz alebo QR kód.
- Počiatočná služba bude bezplatná, bez reklamy, provízií, predplatného a platobného systému. Prípadná budúca monetizácia je otvorené rozhodnutie.
- Preferovanou počiatočnou formou prevádzkovateľa je nepodnikajúca fyzická osoba. Právna prípustnosť tejto formy, potreba podnikateľského oprávnenia a oficiálne identifikačné údaje zostávajú otvorené.
- Bezplatnosť služby automaticky nevylučuje podnikateľské ani iné právne povinnosti.

## LEGAL-007 – Súkromní predávajúci

Prvá verejná verzia je určená pre súkromných predávajúcich. Komerčný predaj v rámci podnikateľskej činnosti zatiaľ nepovoľujeme. Firmy a realitné kancelárie možno podporiť neskôr. Feature 21 navrhuje pri vytvorení aukcie aktívne potvrdenie, že predávajúci nekoná v rámci podnikateľskej činnosti.

## LEGAL-008 – Nahlasovanie obsahu

- [Feature 22](feature-specs/22-reporting-moderation.md) má pridať tlačidlo **Nahlásiť aukciu / Report auction**, formulár aj bez prihlásenia, databázovú evidenciu, potvrdenie prijatia a upozornenie prevádzkovateľovi.
- Nahlásenia sa posudzujú individuálne a manuálne. Zásahy sa volia primerane závažnosti porušenia. Dotknutý používateľ dostane odôvodnenie a môže požiadať o prehodnotenie.
- Samotné odmietnutie kúpy alebo predaja či ukončenie rokovania sa nesankcionuje. Administratívne zásahy majú auditnú históriu.
- Pred verejným spustením musí byť dostupné administrátorské zneprístupnenie alebo odstránenie aukcie, obmedzenie alebo pozastavenie účtu a bezpečné administrátorské zrušenie aukcie pri závažnej technickej chybe.
- Rozsah zostáva bez komplikovaného administrátorského dashboardu a automatickej moderácie. Presný postup treba zosúladiť s aplikovateľnými požiadavkami DSA.

## LEGAL-009 – Používateľský obsah

- Používateľovi zostávajú práva k obsahu. QRBid získava bezplatné, nevýhradné oprávnenie na uloženie, spracovanie, zobrazovanie a sprístupňovanie v rozsahu potrebnom na poskytovanie služby.
- QRBid obsah nepredáva tretím stranám. Reklamné využitie vyžaduje samostatný súhlas príslušného nositeľa práv.

## LEGAL-010 – Zodpovednosť a technické výpadky

- QRBid nie je zmluvnou stranou pri predaji a negarantuje jeho uskutočnenie. Zákonná zodpovednosť prevádzkovateľa zostáva zachovaná.
- Pri závažnej technickej chybe bude možné aukciu pozastaviť alebo zrušiť s uvedením dôvodu a auditným záznamom. Cenové ponuky, ich poradie ani výsledok sa svojvoľne nemenia.
- Automatické predlžovanie aukcií pri technických výpadkoch zatiaľ neimplementujeme.

## LEGAL-011 – Verziovanie právnych dokumentov

- Každý dokument má vlastnú verziu a dátum účinnosti. Slovenská a anglická verzia sú obsahovo zhodné.
- Eviduje sa aktívne prijatie podmienok používateľom. Uchovávajú sa historické verzie a záznamy o ich prijatí.
- O podstatných zmenách sa používatelia informujú vopred a podľa potreby podmienky aktívne prijmú znova.
- Na evidenciu sa zbytočne nezbierajú IP adresy ani údaje o zariadeniach.

Slovenská [Ochrana osobných údajov v1.0](legal-drafts/privacy-policy.sk.md) je obsahovo schválený pracovný návrh neurčený na verejné publikovanie. Výsledky kontroly všetkých článkov, zapracované schválené spresnenia a otvorené overenia sú vo [Feature 20 Stage D.2](feature-specs/20-legal-information-pages.md#stage-d2--ochrana-osobných-údajov).

## GDPR-001 – Viditeľnosť údajov

Verejná história zobrazuje pseudonymizované označenie prihadzujúceho, sumu a čas. Používateľ vidí vlastnú profilovú fotografiu pri svojich ponukách podľa Feature 18. Identita ostatných prihadzujúcich zostáva neverejná. Meno a overený e-mail sa sprístupnia iba medzi oprávnenými účastníkmi po potvrdení záujmu podľa Feature 15. Pseudonymizácia neposkytuje úplnú anonymizáciu.

## GDPR-002 – Uchovávanie údajov

- [Feature 24](feature-specs/24-data-retention-cleanup.md) eviduje úplný schválený súpis cieľových lehôt pre účty, aukcie, fotografie, ponuky, technické a bezpečnostné záznamy, nahlásenia, moderovanie, podporu, GDPR žiadosti, prijatie podmienok a zálohy.
- Ukončené a zrušené aukcie majú cieľovú verejnú dostupnosť 90 dní a dostupnosť oprávneným účastníkom 365 dní. Po 90 dňoch musí byť obmedzený aj verejný prístup cez priame URL fotografií. Starý QR kód zobrazí informáciu o nedostupnosti aukcie.
- Výnimky z vymazávania musia mať konkrétny oprávnený dôvod, obmedzený prístup a primeranú dobu uchovávania. Preveriť ich uplatnenie pri rokovaniach, sporoch a zákonných povinnostiach.
- Lehoty sú schválený cieľový stav. Automatické čistenie, skutočné lehoty technických záznamov a konfigurácia technických záloh zostávajú na implementáciu alebo overenie.

## GDPR-003 – Vymazanie účtu

Schválený plán [Feature 23](feature-specs/23-privacy-account-management.md) umožní používateľovi iniciovať vymazanie účtu cez Clerk. QRBid bezpečne overí a idempotentne spracuje udalosť `user.deleted` s opakovaním pri zlyhaní. Súvisiace údaje v Supabase a Storage vymaže alebo oprávnene anonymizuje pri zachovaní integrity histórie ostatných používateľov a bezpečnom spracovaní aktívnych aukcií a rokovaní. Aktívna aukcia sama osebe neodôvodňuje zamietnutie vymazania. Produkčné sprístupnenie je podmienené spoľahlivým spracovaním celého životného cyklu údajov.

## GDPR-004 – Minimalizácia údajov

- Rozsah zahŕňa meno a priezvisko, overený e-mail, voliteľnú profilovú fotografiu, identifikátor účtu, údaje potrebné na fungovanie aukcií a nevyhnutné bezpečnostné a technické záznamy. Minimálny vek používateľa účtu je 18 rokov.
- Nevyžaduje sa telefónne číslo, adresa bydliska, dátum narodenia, doklad totožnosti, bankové údaje ani GPS poloha používateľa. Používateľom zadaná verejná lokalita predmetu je údaj aukcie.
- Overený e-mail nepotvrdzuje totožnosť osoby. Skutočný rozsah spracúvania preverí technický audit.

## GDPR-005 – Cookies a analytika

Cieľový rozsah zahŕňa nevyhnutné cookies, Vercel Web Analytics a Vercel Speed Insights. Vylučuje Google Analytics, marketingové cookies a reklamné sledovanie. Do analytiky sa neposielajú osobné údaje, kontaktné údaje ani výšky ponúk. Integrácia patrí do Feature 26. Potrebu súhlasu alebo cookie bannera určí technické a právne preverenie.

## GDPR-006 – Externí poskytovatelia

Zachovávame Clerk, Supabase, Vercel a GitHub. Zoho Mail slúži na komunikáciu s používateľmi, Resend na transakčné e-maily. Preferujeme európske dátové regióny. Preveríme DPA, úlohy poskytovateľov, subdodávateľov, dátové regióny, prenosy mimo EÚ/EHP a ich právne zabezpečenie. Produkčné osobné údaje neukladáme do GitHubu.

## GDPR-007 – Práva používateľov

Ostatné GDPR žiadosti vrátane exportu údajov sa v MVP vybavujú manuálne cez privacy@getqrbid.com. Prevádzkovateľ rešpektuje všetky aplikovateľné práva podľa GDPR a zákonné lehoty. Samostatné vymazanie účtu je plánované podľa GDPR-003.

## GDPR-008 – Bezpečnosť

Pred verejným spustením sa vykoná bezpečnostný a produkčný audit (Feature 27). Preverí HTTPS, autentifikáciu a autorizáciu, Supabase RLS, serverovú validáciu, transakčné prihadzovanie, ochranu API kľúčov, rate limiting, ochranu pred spamom, ochranu osobných a kontaktných údajov, zálohy a skúšku obnovy, monitoring chýb a zraniteľnosti. Súčasťou je povinné 2FA prevádzkovateľa, evidencia incidentov a postup ich riešenia vrátane prípadnej oznamovacej povinnosti podľa GDPR. Ide o rozsah budúceho auditu a požadované opatrenia.

## Kontaktné adresy

- info@getqrbid.com – všeobecné informácie
- support@getqrbid.com – používateľská a technická podpora
- privacy@getqrbid.com – ochrana osobných údajov a GDPR žiadosti
- legal@getqrbid.com – právne záležitosti
- report@getqrbid.com – nahlasovanie obsahu a porušení pravidiel

Adresy sú schválené. Doručiteľnosť a vybavovanie správ treba overiť pred publikovaním.

## Otvorené právne otázky a podmienky verejného spustenia

- Preveriť právny charakter nezáväzných ponúk, pravidlá dobrovoľných dražieb, predaj nehnuteľností, elektronický obchod a ochranu spotrebiteľa.
- Určiť právnu formu a identifikačné a kontaktné údaje prevádzkovateľa, prípadné podnikateľské oprávnenie a dopady na prevádzku služby.
- Dokončiť kontrolu právnych základov spracúvania a úplnosti informácií podľa článkov 13 a 14 GDPR. Preveriť rozsah spracúvania, retenciu a práva používateľov, aplikovateľnosť a rozsah DSA, cookies a analytiku.
- Overiť DPA s poskytovateľmi, prenosy mimo EHP, skutočné umiestnenie údajov a záloh a skutočné doby uchovávania technických záznamov.
- Dokončiť technické preverenia, bezpečnostný a produkčný audit a právnu kontrolu oboch jazykových verzií. Pred spustením potvrdiť, ktoré plánované funkcie a prevádzkové postupy musia byť pripravené, a zosúladiť zverejnené texty so skutočným chovaním služby.

## Overený stav v repozitári

Feature 15 obsahuje výsledkové výzvy, vzájomný prístup ku kontaktom, pokračovanie ďalším záujemcom a označenie predaja za dokončený. Feature 18 obsahuje pseudonymizovanú históriu a vlastný avatar. Feature 19 zachováva aukciu, fotografie a históriu po zrušení. Verejný detail a verejné URL fotografií zatiaľ nemajú plánovanú 90-dňovú hranicu. Kód registrácie deleguje polia na Clerk a konfigurácia hostovanej inštancie vyžaduje samostatné overenie. Feature 20 Stage A–C sú implementované pre lokálne testovanie podľa [špecifikácie](feature-specs/20-legal-information-pages.md). Stage D.1 je rozpracovaná a má [obsahovo schválený slovenský pracovný návrh](legal-drafts/terms-of-use.sk.md). Feature 21–27 zostávajú plánované. Toto je kontrola zdrojových súborov, stav produkcie sa posudzuje samostatne.
