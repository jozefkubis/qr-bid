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

- Aktuálny vývojár je fyzická osoba bez živnosti alebo s.r.o.
- Počiatočná verzia je bezplatná, bez poplatkov za vytvorenie aukcie, provízií z predaja a platobného systému. Monetizáciu posúdime podľa úspešnosti projektu.
- Otvorené zostávajú právna forma prevádzkovateľa, oficiálne identifikačné údaje, kontaktné e-mailové adresy a potreba podnikateľského oprávnenia pred verejným spustením. Použijú sa iba potvrdené údaje.
- Bezplatnosť služby automaticky nevylučuje podnikateľské ani iné právne povinnosti.

## LEGAL-007 – Súkromní predávajúci

Prvá verejná verzia je určená pre súkromných predávajúcich. Komerčný predaj v rámci podnikateľskej činnosti zatiaľ nepovoľujeme. Firmy a realitné kancelárie možno podporiť neskôr. Feature 21 navrhuje pri vytvorení aukcie aktívne potvrdenie, že predávajúci nekoná v rámci podnikateľskej činnosti.

## LEGAL-008 – Nahlasovanie obsahu

Feature 22 má pridať tlačidlo **Nahlásiť aukciu / Report auction**, formulár aj bez prihlásenia, databázovú evidenciu, e-mailové potvrdenie prijatia a upozornenie prevádzkovateľovi. Nahlásenia sa budú posudzovať manuálne s primeranými možnosťami moderovania obsahu a účtov, bez komplikovaného administrátorského dashboardu a automatickej moderácie. Presné náležitosti treba zosúladiť s aplikovateľnými požiadavkami DSA.

## GDPR-001 – Viditeľnosť údajov

Verejná história zobrazuje pseudonymizované označenie prihadzujúceho, sumu a čas. Používateľ vidí vlastnú profilovú fotografiu pri svojich ponukách podľa Feature 18. Identita ostatných prihadzujúcich zostáva neverejná. Meno a overený e-mail sa sprístupnia iba medzi oprávnenými účastníkmi po potvrdení záujmu podľa Feature 15. Pseudonymizácia neposkytuje úplnú anonymizáciu.

## GDPR-002 – Uchovávanie údajov

- Ukončené a zrušené aukcie sú verejne dostupné 90 dní a ich história je oprávneným účastníkom dostupná 365 dní. Potom sa odstránia nepotrebné údaje a fotografie. Starý QR kód zobrazí informáciu o nedostupnosti aukcie.
- Primerané výnimky sa týkajú prebiehajúcich rokovaní, sporov a zákonných povinností.
- Automatické čistenie patrí do Feature 24. Presný začiatok lehôt, rozsah údajov, oprávnenia, spôsob čistenia a výnimky treba právne a technicky preveriť.

## GDPR-003 – Vymazanie účtu

Používateľ požiada cez profil alebo e-mail. Po automatickom potvrdení prijatia prevádzkovateľ žiadosť manuálne posúdi a informuje používateľa o vybavení. Nepotrebné údaje sa odstránia z Clerk, Supabase a ďalších relevantných systémov. Podľa okolností sa použije anonymizácia alebo vymazanie. Zachovajú sa iba údaje s právnym opodstatnením ďalšieho spracúvania. Aktívna aukcia sama osebe neodôvodňuje zamietnutie žiadosti. Používateľský tok patrí do Feature 23.

## GDPR-004 – Minimalizácia údajov

- Rozsah zahŕňa meno a priezvisko, overený e-mail, voliteľnú profilovú fotografiu, identifikátor účtu, údaje potrebné na fungovanie aukcií a nevyhnutné bezpečnostné a technické záznamy. Minimálny vek používateľa účtu je 18 rokov.
- Nevyžaduje sa telefónne číslo, adresa bydliska, dátum narodenia, doklad totožnosti, bankové údaje ani GPS poloha používateľa. Používateľom zadaná verejná lokalita predmetu je údaj aukcie.
- Overený e-mail nepotvrdzuje totožnosť osoby. Skutočný rozsah spracúvania preverí technický audit.

## GDPR-005 – Cookies a analytika

Cieľový rozsah zahŕňa nevyhnutné cookies, Vercel Web Analytics a Vercel Speed Insights. Vylučuje Google Analytics, marketingové cookies a reklamné sledovanie. Do analytiky sa neposielajú osobné údaje, kontaktné údaje ani výšky ponúk. Integrácia patrí do Feature 26. Potrebu súhlasu alebo cookie bannera určí technické a právne preverenie.

## GDPR-006 – Externí poskytovatelia

Zachovávame Clerk, Supabase, Vercel, Resend a GitHub. Preferujeme európske dátové regióny. Preveríme DPA, úlohy poskytovateľov, subdodávateľov, dátové regióny, prenosy mimo EÚ/EHP a ich právne zabezpečenie. Produkčné osobné údaje neukladáme do GitHubu.

## GDPR-007 – Práva používateľov

Feature 23 pridá do profilu sekciu **Súkromie a osobné údaje / Privacy & personal data** na podanie žiadosti o export, vymazanie účtu a kontaktovanie prevádzkovateľa. Žiadosti sa spočiatku vybavujú manuálne. Prevádzkovateľ rešpektuje všetky aplikovateľné práva podľa GDPR a zákonné lehoty.

## GDPR-008 – Bezpečnosť

Pred verejným spustením sa vykoná bezpečnostný a produkčný audit (Feature 27). Preverí HTTPS, autentifikáciu a autorizáciu, Supabase RLS, serverovú validáciu, transakčné prihadzovanie, ochranu API kľúčov, rate limiting, ochranu pred spamom, ochranu osobných a kontaktných údajov, zálohy a skúšku obnovy, monitoring chýb a zraniteľnosti. Súčasťou je povinné 2FA prevádzkovateľa, evidencia incidentov a postup ich riešenia vrátane prípadnej oznamovacej povinnosti podľa GDPR. Ide o rozsah budúceho auditu a požadované opatrenia.

## Otvorené právne otázky a podmienky verejného spustenia

- Preveriť právny charakter nezáväzných ponúk, pravidlá dobrovoľných dražieb, predaj nehnuteľností, elektronický obchod a ochranu spotrebiteľa.
- Určiť právnu formu a identifikačné a kontaktné údaje prevádzkovateľa, prípadné podnikateľské oprávnenie a dopady na prevádzku služby.
- Preveriť GDPR vrátane právnych základov, rozsahu spracúvania, retencie a práv používateľov, aplikovateľnosť a rozsah DSA, cookies a analytiku.
- Dokončiť technické preverenia, bezpečnostný a produkčný audit a právnu kontrolu oboch jazykových verzií. Pred spustením potvrdiť, ktoré plánované funkcie a prevádzkové postupy musia byť pripravené, a zosúladiť zverejnené texty so skutočným chovaním služby.

## Overený stav v repozitári

Feature 15 obsahuje výsledkové výzvy, vzájomný prístup ku kontaktom, pokračovanie ďalším záujemcom a označenie predaja za dokončený. Feature 18 obsahuje pseudonymizovanú históriu a vlastný avatar. Feature 19 zachováva aukciu, fotografie a históriu po zrušení. Verejný detail a verejné URL fotografií zatiaľ nemajú plánovanú 90-dňovú hranicu. Kód registrácie deleguje polia na Clerk a konfigurácia hostovanej inštancie vyžaduje samostatné overenie. Feature 20–27 sú plánované. Toto je kontrola zdrojových súborov, stav produkcie sa posudzuje samostatne.
