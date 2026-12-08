# Feature 28 – Early Access

**Stav:** Implementované, overené a akceptované vlastníkom vo vývojovom prostredí. Vývoj po testovaní opäť používa režim restricted s účtom A. Produkcia čaká na samostatné schválenie. Cieľom je pilot jednej vlastnej aukcie.

## Správanie

- Aukciu môže vytvoriť jeden schválený účet prevádzkovateľa na prostredie. Pravidlá pre registráciu, prihlásenie a ponuky sa riadia existujúcim tokom. Verejné aukcie ostávajú dostupné cez zdieľaný odkaz.
- Tlačidlo **Create Auction** ostáva viditeľné. Na existujúcej trase vytvorenia aukcie dostane oprávnený používateľ formulár. Ostatní dostanú krátku informačnú stránku v dizajne Terra a v aktívnom jazyku SK/EN. Zobrazenie informácie je dostupné aj bez prihlásenia počas Early Access. V otvorenom režime sa obnoví bežný prihlasovací tok pri vytváraní.
- Návrh nadpisu: **Vytváranie aukcií sprístupníme neskôr** / **Auction creation will open later**. Vysvetlenie uvedie, že služba je v skorom prístupe a že aukcie sa dajú zobraziť cez zdieľaný odkaz a po prihlásení je možné prihadzovať. Odkaz vedie na existujúcu stránku Ako to funguje.

## Vynútenie

- Jeden konfiguračný riadok v privátnej schéme každého Supabase projektu. Režim `restricted` povoľuje iba jednu presnú dvojicu dôveryhodného Clerk issueru a používateľského `sub`. Vývoj a produkcia majú vlastné hodnoty. Režim `open` explicitne povoľuje vytváranie prihláseným účtom dôveryhodného issueru pri zachovaní existujúcich kontrol. V oboch režimoch je povinný platný issuer, v obmedzenom aj schválený subjekt. Chýbajúci riadok, neúplná konfigurácia, neplatná identita alebo chyba vyhodnotenia zamietnu zápis. Konfigurácia je dostupná iba správcovi databázy.
- Jedna databázová kontrola. Na existujúci používateľský `INSERT` do `auctions` sa pridá reštriktívna RLS politika, ktorá sa kombinuje s vlastníckym pravidlom. Prihlásená aplikácia získa iba odpoveď áno/nie cez RPC viazané na overenú reláciu volajúceho. Anonymnej trase databáza sprístupní len príznak explicitne otvoreného režimu pre rozhodnutie medzi informáciou a prihlásením. Trasa a Server Action volajú kontrolu na serveri, akcia pred synchronizáciou profilu, insertom a uploadom. Databáza vynucuje oprávnenie aj pri priamom Data API volaní alebo zmene konfigurácie po zobrazení formulára.
- Priame klientské zápisy do aktuálneho bucketu `auction-photos` a foto metadát ostanú uzavreté. Server pred privilegovaným uploadom skontroluje oprávnenie aj vlastníctvo. Existujúce RPC na publikovanie fotiek pri pridávaní metadát overí rovnaké oprávnenie pre identitu potvrdenú serverom a ponechá súčasnú kontrolu vlastníctva a stavu aukcie. Pri zamietnutí publikovania sa využije existujúce čistenie dočasných objektov. Oprávnené odstránenie existujúcej fotky a čistenie po zlyhaní sa riadia súčasnými vlastníckymi pravidlami. Pred implementáciou preveriť všetky vstupy k uploadu a existujúci fallback pre staršiu schému. Pri chýbajúcej autorizačnej funkcii vytváranie a pridávanie fotiek zlyhá bezpečne.
- Prevádzkovateľ manuálne prepne konkrétny projekt na `open` jednou zmenou konfiguračného riadka v SQL Editore. Návrat na `restricted` obnoví obmedzenie s nakonfigurovanou dvojicou. Zmena sa prejaví pri ďalšom serverovom overení. Bez administračného rozhrania, termínu automatického otvorenia a nasadenia pri prepnutí.

## Manuálne prepnutie

V SQL Editore najprv skontrolovať ref cieľového projektu. Po aplikovaní migrácie sa prvotná konfigurácia nastaví so skutočným issuerom a Clerk ID schváleného účtu z príslušnej inštancie. Hodnoty sa nevkladajú do Gitu ani aplikačných premenných.

```sql
insert into private.auction_creation_config (mode, clerk_issuer, operator_clerk_subject)
values ('restricted', '<CLERK_ISSUER>', '<CLERK_USER_ID>')
on conflict (singleton) do update
set mode = excluded.mode,
    clerk_issuer = excluded.clerk_issuer,
    operator_clerk_subject = excluded.operator_clerk_subject;
```

Po schválení otvorenia stačí zmena režimu. ID prevádzkovateľa sa zachová pre návrat.

```sql
update private.auction_creation_config set mode = 'open' where singleton;
-- Návrat do pilotného režimu
-- update private.auction_creation_config set mode = 'restricted' where singleton;
```

## Akceptácia vo vývoji

- S reálnymi reláciami prevádzkovateľa, druhého používateľa a anonymného návštevníka overiť CTA, stránku SK/EN a vytvorenie aukcie s fotkou. Zachovať verejné čítanie, prihlásenie a prihadzovanie.
- Overiť zamietnutie priameho INSERT, odoslania Server Action po odobratí oprávnenia, privilegovaného RPC a priameho nahratia do Storage z neoprávnenej relácie. Po zamietnutí skontrolovať, že nevznikli riadky, metadáta ani objekty.
- Vo vývoji overiť chýbajúcu konfiguráciu, nesúlad identity, manuálne otvorenie a návrat do obmedzeného režimu. Notifikačný worker ostáva vypnutý.

## Výsledky

- **PASS – lokálny PostgreSQL.** Migrácia, zamietnutie pri chýbajúcej konfigurácii, neplatná konfigurácia, cudzí issuer, zamietnutie cudzieho INSERT a zmeny konfigurácie, oprávnenia foto RPC a RLS Storage, verejné čítanie, prijatie ponuky a prepnutie open/restricted vrátane návratu. Test používal oddelené databázové roly a simulované JWT claims, Storage schému bez vzdialeného objektového úložiska a vlastné izolované dáta.
- **PASS – lokálna aplikácia.** Informačná stránka SK/EN pri chýbajúcej feature migrácii, dve skutočné Clerk Development relácie, zobrazenie prihlasovacieho a registračného formulára a existujúcej verejnej aukcie. TypeScript a ESLint prešli.
- **PASS – hostovaný vývoj s prázdnou konfiguráciou.** Po aplikovaní migrácie v projekte `cealdwrazwbfjygazsle` oba účty aj anonymný klient dostali rozhodnutie `restricted`. Formulár sa nezobrazil, priamy INSERT zo skutočnej Clerk relácie bol zamietnutý a skúšobný riadok nevznikol.
- **PASS – hostovaný vývoj v režime restricted.** Účet A vytvoril aukciu s fotkou `56cdbd82-302a-466b-83cd-ad9596f5d267` cez formulár. Verejný detail a objekt boli čitateľné. Účet B nemohol vložiť aukciu cez Data API, zmeniť konfiguráciu, volať foto RPC ani nahrať objekt. Po zamietnutiach sa stav nezmenil. Platná ponuka účtu B bola uložená.
- **PASS – hostované prepnutie režimov.** Po manuálnom prepnutí na open účet B bez nasadenia dostal formulár a vytvoril skúšobnú aukciu cez Data API (`9b65c618-1353-4a3d-af6b-780df7d004f7`). Anonymný návštevník bol presmerovaný na prihlásenie. Po obnovení restricted už otvorený formulár B odmietol odoslanie, nový riadok nevznikol a priamy INSERT B bol tiež zamietnutý. Účet A formulár stále videl.
- **Rozsah overenia registrácie.** Registračný formulár sa načítal, úplný tok registrácie nového účtu je povinný pred produkčným spustením. Obe existujúce Clerk relácie boli pri hostovaných testoch platné.

Existujúci foto RPC má nový podpis. Pri schvaľovaní nasadenia koordinovať migráciu a vydanie aplikácie, aby staré vydanie počas prechodu neodosielalo požiadavky so starým podpisom. Produkčné nasadenie a nastavenie produkčnej identity vyžadujú samostatné schválenie.
