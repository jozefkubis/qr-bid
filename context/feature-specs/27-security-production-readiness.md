# Feature 27 – Security & Production Readiness

**Stav:** Stage A dokončená. Stage B dokončená a schválená. Stage C.1 schválená. Stage C.2 úspešná podľa potvrdenia vlastníka. Stage C.3 a C.3.1 dokončené. Vlastník schválil uzavretie auditu schémy `net` bez databázovej opravy. Stage C.4.1 až C.4.3 dokončené. Stage C.4.4 dokončená, všetkých päť blokov PASS. Stage C.4.5 dokončená a lokálne vývojové prostredie akceptované. Vercel Preview patrí do Stage C.5. Stage D až I čakajú na realizáciu. Feature 20 Stage D.3 je pozastavená do opakovaného produkčného auditu cookies.

## Schválený cieľ

| Prostredie | Aplikácia | Identita | Databáza a Storage | Výsledkové e-maily |
| --- | --- | --- | --- | --- |
| Development | Lokálny Next.js a Vercel Preview | Clerk Development | Supabase `qrbid-development` | Predvolene vypnuté. Bez volania produkčného workera. |
| Production | `getqrbid.com` a Vercel Production | Budúca inštancia Clerk Production | Existujúci Supabase projekt QRBid | Produkčný Resend cez existujúci worker. |

Vlastník manuálne vytvoril `qrbid-development` na pláne Free so zapnutým Data API, vypnutými automatickými API grantmi pre nové tabuľky a zapnutým automatickým RLS pre nové tabuľky. Dostupný zoznam projektov cez konektor nový projekt nezobrazil. Identitu projektu, nastavenia a prístup je potrebné potvrdiť v Dashboarde. Vývoj sa inicializuje zo schémy v Gite. Testovacie účty, aukcie, ponuky, outbox a objekty z existujúceho projektu sa nekopírujú. Prioritou sú nulové dodatočné mesačné náklady. Prípadný platený doplnok alebo plán vyžaduje samostatné rozhodnutie. Free projekt sa môže pri nečinnosti pozastaviť. [Supabase cenník](https://supabase.com/pricing) · [Pozastavenie Free projektu](https://supabase.com/docs/guides/platform/free-project-pausing)

## Etapy a akceptácia

| Etapa | Stav | Rozsah a podmienka prijatia |
| --- | --- | --- |
| A – Technický audit | Dokončená | Zmapované identity, prostredia, databázové väzby, notifikácie a produkčné zistenia z auditu cookies. |
| B – Migračná špecifikácia | Dokončená | Vlastník schválil špecifikáciu a prvý read-only krok Stage C. |
| C – Oddelenie vývojového prostredia | Rozpracovaná | Prázdna schéma z migrácií, Clerk Development funguje pre lokál aj Preview. Vývojové dáta a fotky vznikajú iba vo vývojovom projekte. Bez vývojových volaní produkčného workera a bez odoslaných výsledkových e-mailov. |
| D – Clerk Production a DNS | Plánovaná | Produkčná inštancia, overené DNS a TLS, nastavené registračné údaje a e-mailové prihlasovanie, pripravený produkčný issuer a náhradný postup. |
| E – Záloha a vyčistenie testovacích údajov | Plánovaná, samostatné schválenie | Zmrazené zápisy a workery, overená obnova DB aj Storage, schválený manifest, čisté výsledky kontroly referencií a zachovaný systém. |
| F – Produkčné prepnutie | Plánovaná | Nový Vercel Production build a výlučne produkčný Clerk issuer v produkčnom Supabase. Vývojový token je odmietnutý. Cron a worker spustené po kontrole. |
| G – Google OAuth | Plánovaná | Produkčné OAuth údaje, presná Clerk redirect URI, schválené domény a Google brand verification. Overené prihlásenie a registrácia s návratom do QRBid. |
| H – Bezpečnostné a funkčné testovanie | Plánovaná | Prejdú SK/EN, verejný a chránený prístup, izolácia A/B, aukcia, fotky, bid, Realtime, finalizácia, výsledky a kontrolované doručenie e-mailu. |
| I – Opakovaný audit cookies | Plánovaná | Inventár anonymnej návštevy, jazyka, Clerk relácie, OAuth a odhlásenia vrátane úložísk, príznakov a expirácie. Výsledok odovzdať do Feature 20 Stage D.3. |

## Zistenia Stage A

- `getqrbid.com` používa Clerk Development. Manuálny anonymný test zachytil päť Clerk cookies, štyri položky Clerk v Local Storage vrátane `clerk_telemetry_throttler`, úspešné POST na `clerk-telemetry.com/event` a hostiteľa `clerk.accounts.dev`. Session Storage a IndexedDB boli pri meraní prázdne. `qrbid_locale` je vlastný zápis QRBid po manuálnej zmene jazyka. V zdrojovom kóde sa nenašla integrácia Vercel Web Analytics, Speed Insights ani marketingového sledovania. Výsledok zachytáva stav pred migráciou.
- Vercel potvrdil overenú doménu `getqrbid.com` pre projekt `qr-bid`. Verejné premenné Supabase boli spoločnými projektovými položkami pre Preview a Production, Clerk kľúče boli v dostupných projektových metadátach iba pre Production. Lokál mal URL existujúceho hostovaného projektu. Efektívne nastavenia už nasadených buildov, zdedené premenné a prípadné výnimky vetiev treba preveriť pred prepnutím.
- [ClerkProvider](../../app/[locale]/layout.tsx), [Proxy](../../proxy.ts), prihlasovacie a registračné trasy, [serverový Supabase klient](../../lib/supabase/server.ts) a [synchronizácia profilu](../../lib/supabase/profiles.ts) používajú natívny Clerk session JWT. Supabase dôveruje nakonfigurovanému issueru a jeho podpisovým kľúčom. Rola `authenticated` otvára iba explicitne povolené operácie. Textový `sub` sa mapuje na `profiles.clerk_user_id`, databázové FK používajú interné UUID. Profil vzniká alebo sa aktualizuje cez RPC `sync_current_profile`. Spracovanie webhooku `user.deleted` je plánované vo Feature 23.
- V existujúcom hostovanom projekte audit zaznamenal 4 profily, 13 aukcií, 61 ponúk, 7 objektov a 39 outbox riadkov v stave `sent`. Oba minútové Cron joby boli aktívne. Ide o snímku, ktorú treba obnoviť pred Stage E. Worker používa Clerk ID príjemcu na dohľadanie overeného e-mailu. Úloha založená pre vývojovú identitu by po výmene Clerk kľúča mohla zlyhať a opakovať sa. [Worker](../../lib/notifications/process-auction-outbox.ts) · [Cron migrácia](../../supabase/migrations/20261120211128_feature15_cron_and_worker_schedule.sql)

## Stage C – Rozsah inicializácie

### Stage C.1 – Výsledok kontroly iba na čítanie

- `supabase-development` potvrdilo dostupnosť databázy a ref `cealdwrazwbfjygazsle`. SQL bežalo ako `supabase_read_only_user` s `transaction_read_only = on`. Existujúce MCP a lokálna URL odkazujú na odlišný ref `hylkwkpuwkpdvqczlkma`.
- História migrácií je prázdna. V schémach `public` a `private` sa nenašli aplikačné objekty. `public` obsahuje platformovú funkciu `rls_auto_enable` a `private` ešte neexistuje. Storage nemá žiadne buckety. Platformové schémy `auth`, `storage`, `realtime` a roly `anon`, `authenticated`, `service_role` sú prítomné.
- Automatické RLS má zapnutý event trigger `ensure_rls`. Predvolené ACL pre nové tabuľky vytvorené rolou `postgres` v `public` neudeľujú rolám API dátové práva `SELECT`, `INSERT`, `UPDATE` ani `DELETE`. Pri tabuľkách vytvorených rolou `supabase_admin` katalóg uvádza odlišné predvolené ACL.
- `supabase_vault` 0.3.2 je nainštalované. Kontrola iba podľa názvu potvrdila absenciu `qrbid_app_url` aj `qrbid_worker_secret`. `pg_cron` 1.6.4 a `pg_net` 0.20.4 sú v katalógu dostupné, zatiaľ nenainštalované. Tabuľka `cron.job` ešte neexistuje. Katalóg potvrdzuje prítomnosť `realtime.send`.
- Otvorené pred pokračovaním sú efektívne nastavenia Data API a exponovaných schém, dostupnosť verejného Realtime Broadcastu a oprávnenie budúcej migračnej roly inštalovať rozšírenia. Supabase Management API zamietlo prístup k detailu projektu. Lokálna konfigurácia nemieri na vývoj. Vercel konektor projekt vo vyhľadávaní nezobrazil a pre doménu vrátil 403, preto globálna kontrola cieľov existujúcich buildov a externých workerov ostáva otvorená.

Databázy sa nemenili. Migrácie aj dry run čakajú na ďalšie schválenie.

### Stage C.2 – Overenie nastavení a príprava dry runu

- Vývojové Data API odpovedá. Kontrolný GET v `public` vrátil `PGRST205` pre zámerne neexistujúcu tabuľku. Dotaz s profilom `private` vrátil `PGRST106` so zoznamom exponovaných schém `public, graphql_public`.
- Anonymný klient s vývojovým publishable kľúčom sa prihlásil na verejný Realtime kanál so stavom `SUBSCRIBED` a odpojil sa bez odoslania správy. Doručenie aplikačných udalostí sa overí po inicializácii schémy.
- Opakovaná kontrola potvrdila, že obe položky workera vo Vault chýbajú a `cron.job` ešte neexistuje. Katalóg potvrdzuje dostupnosť `pg_cron` a `pg_net`. Úspešná inštalácia cez budúcu migračnú rolu sa preukáže až pri schválenom vykonaní migrácie.
- Supabase CLI 3.4.0 funguje z lokálnej npm cache s `DO_NOT_TRACK=1`. Lokálny help potvrdil explicitné `--remote=<ref>`, `--dry-run`, `--skip-vault` a `--workdir`. Izolovaný adresár obsahuje iba konfiguráciu Supabase a 18 SQL súborov z commitu `355c254`, porovnaných s pracovným stromom.
- V Dashboarde vývojového projektu treba ešte potvrdiť názov a plán projektu, stav prepínača `Automatically expose new tables` a dostupnosť rozšírení v `Database → Extensions`. Katalóg potvrdzuje efektívne predvolené granty roly `postgres` a zapnutý trigger automatického RLS. Vercel nasadenia a externé workery zostávajú na manuálne potvrdenie, keďže konektor vrátil 403.

Príkaz na samostatné schválenie:

```bash
env -u SUPABASE_YES DO_NOT_TRACK=1 \
  /home/jozefk/.npm/_npx/aa8e5c70f9d8d161/node_modules/.bin/supabase \
  db push --dry-run --skip-vault --remote=cealdwrazwbfjygazsle \
  --workdir /tmp/qrbid-stage-c2.UJEGj3PZ
```

Po schválení najprv overiť výpis `migration list` s rovnakým explicitným refom a pracovným adresárom. Očakávanie je 18 lokálnych a nula vzdialených verzií. Vo výstupe dry runu overiť riadok `Target:` a všetkých 18 súborov. Dry run vypíše plán bez vykonania SQL migrácií. Pripojenie CLI k databáze zatiaľ nebolo skúšané. Pri chýbajúcej autorizácii použiť autorizovaný vývojový prístup na CLI, bez zdieľania prihlasovacích údajov v chate.

#### Stage C.2 – Výsledok po schválení dry runu

Vývojové MCP potvrdilo URL s refom `cealdwrazwbfjygazsle` a nula vzdialených migrácií. Izolovaná kópia obsahovala 18 lokálnych migračných súborov zhodných s pracovným stromom. CLI `migration list` vypísalo `Target: project cealdwrazwbfjygazsle`, ale skončilo chybou `DbConfigIpv6Error` pred načítaním histórie. Rovnaký výsledok malo opakovanie s povoleným prístupom k sieti.

Podmienka potvrdenia histórie cez CLI nebola splnená, preto sa schválený príkaz dry runu nespustil. CLI navrhlo vývojový connection pooler cez IPv4. Prípadný ďalší pokus vyžaduje overiť pooler výhradne pre vývojový ref, potvrdiť históriu a predložiť upravený príkaz na samostatné schválenie. Migrácie, produkcia ani lokálna konfigurácia sa nemenili.

#### Stage C.2 – Príprava vývojového Session Poolera

Oficiálna dokumentácia potvrdzuje, že zdieľaný Supavisor v režime Session používa IPv4 a port `5432`. Cieľ musí mať používateľa `postgres.cealdwrazwbfjygazsle` a databázu `postgres`. Presný host treba prevziať z vývojového Dashboardu cez **Connect → Session pooler**, pretože názov obsahuje index poolera, ktorý sa nedá odvodiť z regiónu. Z Dashboardu stačí poskytnúť host. [Pripojenia Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres)

Vlastník potvrdil host `aws-0-eu-west-1.pooler.supabase.com` z vývojového Dashboardu. S povoleným prístupom k sieti DNS vrátilo tri IPv4 adresy a TCP spojenie na port 5432 sa úspešne otvorilo na prvej adrese. Kontrola skončila pred databázovým prihlasovaním.

Pripravené príkazy používajú izolovaný adresár a URI bez hesla. Heslo sa zadá skryto cez `read -rs` v samostatnej terminálovej relácii a príkaz ho dostane cez `PGPASSWORD`. Podpora autentifikácie týmto spôsobom sa overí pri schválenej kontrole histórie. Ak CLI pripojenie odmietne, cieľ nesedí alebo výpis neobsahuje 18 lokálnych a 0 vzdialených verzií, zastaviť.

```bash
CLI=/home/jozefk/.npm/_npx/aa8e5c70f9d8d161/node_modules/.bin/supabase
WORKDIR=/tmp/qrbid-stage-c2.UJEGj3PZ
REMOTE='postgresql://postgres.cealdwrazwbfjygazsle@aws-0-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require'

env -u SUPABASE_YES DO_NOT_TRACK=1 "$CLI" \
  migration list --remote="$REMOTE" --workdir "$WORKDIR"

env -u SUPABASE_YES DO_NOT_TRACK=1 "$CLI" \
  db push --dry-run --skip-vault --remote="$REMOTE" --workdir "$WORKDIR"
```

Vlastník schválil postup cez IPv4 Session Pooler vrátane kontroly histórie a podmieneného dry runu. Na autentifikovanú kontrolu treba zadať vývojové heslo priamo do samostatného lokálneho terminálu. Heslo sa zadá skryto a exportuje iba v podshelli. Po jeho ukončení sa z prostredia odstráni. Po úspešnom výpise histórie sa dry run potvrdí až po kontrole cieľa a zhode 18 lokálnych a 0 vzdialených verzií. Výsledky autentifikovanej kontroly a dry runu čakajú na bezpečné zadanie hesla v termináli vlastníka.

Pri následnom pokuse vlastník hlásil chybu SCRAM `client password must be a string`. Lokálny test binárky CLI 3.4.0 proti syntetickej SCRAM výzve overil, že pri explicitnej URL príkaz prevezme `PGPASSWORD` z prostredia procesu. Samotné `SUPABASE_DB_PASSWORD` pri URL vyvolalo rovnakú chybu ako chýbajúce heslo. Heslo v URI tiež fungovalo v lokálnom teste, ale pre QRBid použiť skrytý vstup a odovzdanie cez prostredie. Príčinu chýbajúceho hesla pri pôvodnom pokuse a platnosť autentifikácie na vývoji treba ešte overiť. Diagnostika sa nepripájala k databázam.

Statická kontrola pokrýva 18 očíslovaných [migrácií](../../supabase/migrations/) od `20261113145055` po `20261127181515`. Na čerstvom **hostovanom Supabase** obsahujú schému QRBid, jej postupné úpravy aj explicitné grants používané aplikáciou. Predpokladajú platformové schémy a roly Supabase vrátane `auth`, `storage`, `realtime`, `anon`, `authenticated` a `service_role`. Čistý replay nebol spustený. Manuálne projektové nastavenia, identita Clerk, tajomstvá a odmietnutie vývojového odosielania sa overujú osobitne.

| Oblasť | Čo sa vytvorí a čo overiť |
| --- | --- |
| Účty a aukcie | `profiles` má unikátne Clerk ID. `auctions.owner_id` odkazuje na profil. `bids` odkazuje na aukciu a profil, `auction_notes` na aukciu. Overiť FK, indexy, RLS a existenciu výsledných RPC pre synchronizáciu, editáciu, rušenie, prihadzovanie a verejný detail. |
| Fotografie | `auction_photos.auction_id` odkazuje na aukciu s cascade pre metadáta. Migrácia vytvára verejný bucket `auction-photos` s limitom 5 MiB na objekt a MIME JPEG, PNG a WebP. Posledná migrácia presúva zápisy objektov na server a zmeny metadát na `change_owned_auction_photos`. Overiť súlad bucketu a politík, verejné čítanie a zamietnutie priameho zápisu. |
| Výsledky | `auction_finalizations` odkazuje na aukciu. `auction_result_candidates` odkazuje na finalizáciu, profil a zdrojový bid. `auction_result_offers` odkazuje na finalizáciu a kandidáta. `confirmed_offer_id` odkazuje späť na offer. `auction_finalization_events` odkazuje na finalizáciu a podľa typu na offer alebo aktéra. `notification_outbox` odkazuje na udalosť a profil príjemcu. Overiť RLS, obmedzené RPC, spracovanie ukončenia a stav outboxu. |
| Realtime | Trigger po vložení ponuky a kód zrušenia aukcie volajú platformové `realtime.send` na verejný Broadcast kanál. Overiť povolený verejný Broadcast podporujúci anonymný detail a oba typy udalostí. Táto integrácia používa Broadcast. Pre jej funkciu netreba pridávať aplikačné tabuľky do publikácie Postgres Changes. |
| Rozšírenia a joby | Migrácia vytvára `pg_cron`, `pg_net`, `supabase_vault`, privátnu funkciu volania workera a oba minútové joby. V rámci preflightu overiť platformové funkcie, povolenia na vytvorenie rozšírení, absenciu oboch worker Vault položiek a dostupnosť služby Realtime. |

### API grants pri vypnutom automatickom udeľovaní

**Statická kontrola nenašla aplikačný prístup, pre ktorý by bolo treba doplniť automatický alebo plošný GRANT.** V novom projekte treba funkčnosť potvrdiť Data API požiadavkami a efektívnymi oprávneniami po migrácii.

| Objekt | Očakávaný prístup po poslednej migrácii |
| --- | --- |
| `public.profiles` | `authenticated` má priamy `SELECT` pod RLS. Zápis prechádza cez povolené `sync_current_profile`. |
| `public.auctions` | `authenticated` má pod RLS priamy `SELECT` a `INSERT` na explicitne povolených stĺpcoch. Ide o stĺpcový grant, preto testovať aj `has_column_privilege` a skutočný insert. Úprava, rušenie a mazanie sú cez RPC. Anonymný detail používa `get_public_auction`. |
| `public.auction_photos` | `authenticated` má `SELECT` pod RLS. Priame `INSERT` a `DELETE` posledná migrácia odoberá. Server používa explicitný `EXECUTE` pre `service_role` a Storage API. |
| `bids`, `auction_notes`, finalizačné tabuľky a `notification_outbox` | Priamy prístup rolí `anon` a `authenticated` je odobratý. Povolené operácie používajú explicitné `EXECUTE` na príslušných RPC. Outbox worker má `EXECUTE` cez `service_role`. |
| Supabase platformové schémy | Potvrdiť, že Data API exponuje `public`, privátne schémy zostávajú mimo exponovaných schém a Storage/Realtime fungujú s platformovými oprávneniami. Overiť efektívne ACL aj vrátane dedenia cez `PUBLIC`, RLS, `SECURITY DEFINER` a `search_path`. |

Ak sa na čistom projekte preukáže chýbajúci grant alebo iný predpoklad, najprv identifikovať konkrétnu rolu, objekt a operáciu. Prípadný úzky grant navrhnúť ako novú schválenú migráciu; existujúcu históriu zachovať. [Supabase zmena automatických grantov](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically)

### Pôvodný plán Stage C

Schválené rozdelenie lokálu a Preview je uvedené v Stage C.4 a C.5 nižšie.

1. **Read-only preflight.** V Supabase Dashboarde potvrdiť project ref `qrbid-development`, porovnať ho s ref existujúceho QRBid projektu a overiť stav nového projektu, dátové nastavenia, prázdnu aplikačnú schému, históriu migrácií a chýbajúce Vault položky `qrbid_app_url` a `qrbid_worker_secret`. Pri kontrole Vault zisťovať iba existenciu názvov. Overiť, že na vývoj necieli žiadny existujúci build alebo worker.
2. **Skontrolovať cieľ CLI a zoznam migrácií.** Použiť izolovaný checkout pre Stage C a skontrolovať verziu CLI a help. Pri CLI s podporou explicitného remote ref použiť `supabase migration list --remote=<DEV_REF>` a `supabase db push --dry-run --remote=<DEV_REF>`. Ak verzia vyžaduje link, linkovať výhradne izolovaný checkout na manuálne potvrdený vývojový ref a použiť syntax danej verzie pre linked migrácie. Overiť `Target:` alebo ekvivalent a zoznam 18 očakávaných súborov. Pri nesúlade identity alebo histórie zastaviť. Produkčný DB prístup nedržať v pracovnom prostredí určenom na vývojové migrácie. Nepoužiť generický vzdialený príkaz so zdedeným targetom ani vynútené potvrdenie.
3. **Inicializovať vývojovú schému.** Po schválení spustiť ekvivalent prevereného `db push` na rovnakom explicitnom vývojovom cieli, s potvrdením a bez seedov, importu, `config push`, resetu či repair histórie. Skontrolovať aplikované verzie a databázový katalóg. Pri chybe preveriť, ktoré verzie sa zapísali, pred akýmkoľvek opakovaním.
4. **Zaistiť vývojové joby.** Migrácia založí oba joby ako aktívne. Už pred jej spustením musia chýbať obe Vault položky potrebné pre worker. Privátna funkcia pri chýbajúcej URL alebo tajomstve skončí bez `net.http_post`. Po replayi deaktivovať vo vývoji iba `qrbid-auction-notification-worker`, zachovať jeho definíciu a overiť stav a absenciu výstupných volaní. `qrbid-auction-finalization-cycle` môže zostať aktívny pre testovanie životného cyklu s vývojovým outboxom bez doručovania.
5. **Zapnúť natívne Clerk Third-Party Auth.** Vo vývojovom Supabase nakonfigurovať iba issuer vývojovej inštancie Clerk a v nej potvrdiť existujúcu integráciu a claim `role: authenticated`. Produkčný issuer do vývoja nepridávať. Otestovať overený `iss`, `sub`, rolu a expiráciu bez výpisu tokenu. Keďže existujúca verejná aplikácia ešte používa Clerk Development, úplné odmietnutie vývojového issuera v existujúcom Supabase patrí do Stage F. [Natívna integrácia](https://supabase.com/docs/guides/auth/third-party/clerk)
6. **Pripojiť aplikáciu.** Po schválení nastaviť v `.env.local` aj v cieľových Vercel Preview premenných `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` a serverový `SUPABASE_SECRET_KEY` výhradne z vývojového projektu. Serverový kľúč potrebuje aktuálna správa fotografií. Pridať vývojový pár `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` a `CLERK_SECRET_KEY`. Pri `QRBID_APP_URL`, `QRBID_WORKER_SECRET` a `RESEND_API_KEY` skontrolovať aj dedenie a lokálny proces. Worker premenné a Resend v Development a Preview ponechať nenastavené. Produkčné premenné ponechať v Production. Preveriť každú výnimku vetvy a staré Preview buildy s pôvodnými premennými, ktoré zmena nastavení spätne neprepíše. Nový Preview build a obmedzenie prístupu na staré Preview URL riešiť pri schválenom vykonaní Stage C. [Vercel premenné](https://vercel.com/docs/environment-variables/managing-environment-variables)
7. **Oddeliť MCP.** Nakonfigurovať samostatné, jasne pomenované pripojenia `supabase-development` a `supabase-production`. Každé zacieliť cez `project_ref` a predvolene používať `read_only=true`; pre produkciu ponechať read-only aj ďalej. Overiť projektovú URL cez každé pripojenie pred SQL kontrolou. Pre schválenú inicializáciu použiť explicitný vývojový cieľ CLI. [Supabase MCP](https://supabase.com/docs/guides/ai-tools/mcp) · [Supabase CLI a cieľ](https://supabase.com/docs/guides/local-development/local-and-hosted-projects)
8. **Akceptácia.** Skontrolovať 10 aplikačných tabuliek, prázdne dáta pred smoke testom, bucket, FK, ACL, RLS, RPC, trigger, rozšírenia a stav Cron. Spustiť relevantné existujúce SQL testy v izolovanej vývojovej databáze. V lokále aj novom Preview otestovať anonymné čítanie a zákaz privilegovaných RPC, profily A/B, cudziu aukciu, vytvorenie aukcie s fotkou, bid, zrušenie, verejný Broadcast a finalizáciu bez doručenia. Overiť, že všetky nové skúšobné riadky a objekty vznikli iba v novom projekte. Pri zlyhaní zastaviť presun klientov na neoverené prostredie. Prípadné opravy robiť na potvrdenom vývojovom cieli.

### Stage C.3 – Príprava migrácie vývojovej databázy

Vlastník potvrdil úspešnú autentifikáciu cez IPv4 Session Pooler s `PGPASSWORD`, výpis 18 lokálnych a 0 vzdialených migrácií a úspešný dry run s celým zoznamom. Tieto výsledky nahrádzajú pôvodný neúspešný pokus cez IPv6. V tejto etape sme samostatne cez read-only MCP potvrdili vývojovú URL s refom `cealdwrazwbfjygazsle`, prázdnu históriu, 0 aplikačných tabuliek, 0 Auth účtov, 0 Storage bucketov a objektov a 0 Vault položiek. `cron.job` ešte neexistuje. Izolovaných 18 súborov a konfigurácia sú bajtovo zhodné s repozitárom.

**Predpoklady.** Schémy `auth`, `storage`, `realtime`, `extensions` a `vault`, roly `anon`, `authenticated` a `service_role` a funkcia `realtime.send` existujú. `postgres` má CREATE na databáze, v `public` a `extensions`, INSERT na `storage.buckets` a SELECT na `vault.decrypted_secrets`. `supabase_vault` 0.3.2 je nainštalované. Katalóg ponúka `pg_cron` 1.6.4 a `pg_net` 0.20.4. `postgres` nemá príznak superuser a dostupné read-only pripojenie nesprístupnilo allowlist inštalácie. Skutočnú inštaláciu a účinok REVOKE na spravovaných objektoch treba overiť pri vykonaní. [Inštalácia Cronu](https://supabase.com/docs/guides/cron/install) · [Oprávnenia spravovaných objektov](https://supabase.com/kb/troubleshooting/revoking-privileges-on-storage-pg-cron-vault-and-extension-objects-has-no-effect-916576)

**Pred zápisom** znova overiť cez vývojové MCP URL, prázdnu históriu, absenciu `qrbid_app_url` a `qrbid_worker_secret` iba podľa názvu a potvrdiť, že žiadny existujúci build ani externý worker nemieri na vývoj. Posledná kontrola Vercel konektora vrátila 403 a túto podmienku musí potvrdiť vlastník. Počas migrácie nepripájať klientov a nepridávať tajomstvá. Statická kontrola potvrdila, že `private.invoke_auction_notification_worker()` skončí pred `net.http_post`, keď chýba ktorákoľvek z dvoch položiek. Finalizačný job spracúva databázový životný cyklus a outbox. Odosielanie cez Resend je až v aplikačnom workeri. `--skip-vault` zakáže zápis Vault z konfigurácie a príkaz neobsahuje voľby pre seedy ani roly.

**Opakovaná kontrola pred migráciou.** Vývojové MCP potvrdilo správny ref, prázdnu históriu, 0 Vault položiek a absenciu `cron.job`. Izolované migračné súbory a konfigurácia sa naďalej zhodujú s repozitárom. Po výbere správneho Vercel tímu konektor našiel projekt `qr-bid`. Aktuálna `NEXT_PUBLIC_SUPABASE_URL` pre Production a Preview smeruje na existujúci projekt `hylkwkpuwkpdvqczlkma`. Konfigurácia `QRBID_WORKER_SECRET` a `RESEND_API_KEY` je označená iba pre Production, bez čítania hodnôt. Konektor zobrazil 48 nasadení v stave READY, ale dostupný detail neobsahoval uložené hodnoty prostredia nasadenia. Historické ciele a konfigurácia externých workerov preto čakajú na manuálne potvrdenie. Migrácia a deaktivácia Cronu sa nespustili.

**Manuálna kontrola vlastníka a odovzdanie.** Vlastník potvrdil, že `NEXT_PUBLIC_SUPABASE_URL` pre Production a Preview smeruje na `hylkwkpuwkpdvqczlkma`, externé workery ani plánovače nepoužíva a aplikáciu k novému vývojovému projektu zatiaľ nepripojil. Staršie nasadenia neboli overené jednotlivo a ich efektívne ciele zostávajú neoverené. Tesne pred odovzdaním read-only MCP znova potvrdilo `cealdwrazwbfjygazsle`, 0 migrácií, 0 Vault položiek vrátane oboch názvov workera a absenciu `cron.job`. Porovnanie potvrdilo 18 nezmenených migračných súborov a zhodnú konfiguráciu. Migráciu a deaktiváciu Cronu vykoná manuálne vlastník.

**Príkaz na manuálne vykonanie.** Použiť bežný lokálny Bash s interaktívnym vstupom. Pred potvrdením CLI skontrolovať, že plán zahŕňa presne dohodnutých 18 súborov, bez ďalších operácií. Pri odlišnom výstupe potvrdenie odmietnuť. [Potvrdenie zmien v CLI v3](https://supabase.com/docs/guides/local-development/local-and-hosted-projects)

```bash
(
  set +x
  set -euo pipefail
  CLI=/home/jozefk/.npm/_npx/aa8e5c70f9d8d161/node_modules/.bin/supabase
  WORKDIR=/tmp/qrbid-stage-c2.UJEGj3PZ
  SOURCE=/home/jozefk/Plocha/qr-bid/supabase
  REMOTE='postgresql://postgres.cealdwrazwbfjygazsle@aws-0-eu-west-1.pooler.supabase.com:5432/postgres?sslmode=require'
  diff -r "$SOURCE/migrations" "$WORKDIR/supabase/migrations"
  cmp "$SOURCE/config.toml" "$WORKDIR/supabase/config.toml"
  test "$(find "$WORKDIR/supabase/migrations" -maxdepth 1 -type f -name '*.sql' | wc -l)" -eq 18
  IFS= read -rs -p 'Heslo vývojovej databázy: ' qrbid_dev_password
  printf '\n'
  test -n "$qrbid_dev_password"
  unset SUPABASE_YES SUPABASE_DB_PASSWORD
  PGPASSWORD="$qrbid_dev_password" DO_NOT_TRACK=1 "$CLI" \
    db push --skip-vault --remote="$REMOTE" --workdir "$WORKDIR"
)
```

**Bezprostredne po pokuse** v Dashboarde s overeným vývojovým refom otvoriť Integrations → Cron → Jobs a prepnúť presne `qrbid-auction-notification-worker` na Inactive. Ak už SQL zaviedlo Cron, krok platí aj po čiastočnom zlyhaní. SQL ekvivalent použiť v SQL Editore vývojového projektu po overení, že nasledujúci dotaz vrátil práve jeden notifikačný job. Definícia jobu sa zachová a finalizačný job môže zostať aktívny. [Deaktivácia Cron jobu](https://supabase.com/docs/guides/cron/quickstart)

```sql
select jobid, jobname, username, active
from cron.job
where jobname in ('qrbid-auction-notification-worker', 'qrbid-auction-finalization-cycle');

select cron.alter_job(job_id := jobid, active := false)
from cron.job
where jobname = 'qrbid-auction-notification-worker' and active;

select jobname, active from cron.job
where jobname in ('qrbid-auction-notification-worker', 'qrbid-auction-finalization-cycle');
```

**Kontroly po migrácii**

- Porovnať všetkých 18 vzdialených verzií s lokálnym zoznamom. V `pg_class`, `pg_namespace`, `pg_constraint` a `pg_indexes` overiť 10 aplikačných tabuliek v `public`, privátnu schému, FK a indexy podľa migrácií.
- V `pg_proc` a `pg_trigger` overiť podpisy RPC pre profily, ponuky, aukcie, výsledky a worker, nastavenia `SECURITY DEFINER` a `search_path` a povolený trigger `broadcast_auction_bid_after_insert`. Pri zrušení overiť volanie `realtime.send` v definícii RPC. Po bezpečnom pripojení klientov overiť obe udalosti s vývojovými testovacími dátami.
- Skontrolovať `pg_policies`, zapnuté RLS a efektívne ACL pre `anon`, `authenticated`, `service_role` a `PUBLIC`, vrátane stĺpcového INSERT na `auctions` a EXECUTE pre privilegované RPC. Overiť, že Data API stále exponuje len `public` a `graphql_public`.
- Overiť verejný bucket `auction-photos` s limitom 5 MiB, MIME JPEG/PNG/WebP, nula objektov a politiky `storage.objects`. Po pripojení vývojových klientov overiť verejné čítanie a zamietnutie priameho zápisu.
- Overiť verzie rozšírení, neaktívny notifikačný job, očakávaný stav finalizačného jobu a absenciu oboch názvov vo Vault. V `cron.job_run_details`, `net.http_request_queue` a `net._http_response` skontrolovať stav a počty od migrácie, bez načítania hlavičiek alebo tiel. Pri neočakávaných volaniach zastaviť ďalšie kroky.
- Pred zápisovými testami zmerať nula riadkov vo všetkých 10 aplikačných tabuľkách vrátane outboxu, nula Auth účtov a nula Storage objektov. Spustiť Security Advisor na vývojovom projekte a porovnať nálezy s očakávanými expozíciami a efektívnymi grantmi. Pri neočakávanej expozícii nepripájať aplikáciu.

**Čiastočné zlyhanie.** Zastaviť a uložiť sanitizovaný výpis, názov poslednej úspešnej a zlyhanej migrácie. Ak notifikačný job vznikol, deaktivovať ho a potvrdiť Vault a absenciu odchádzajúcich volaní. Znova prečítať históriu a katalóg na vývoji a porovnať aj objekty z verzie bez záznamu. Pokračovanie je možné až po vysvetlení nesúladu a ďalšom schválení. Opakovanie zvážiť iba po potvrdení, že zapísané verzie tvoria úplný prefix a zlyhaná verzia nezanechala čiastočné zmeny. Reset, repair ani úprava pôvodných migrácií nie sú súčasťou tohto postupu.

### Stage C.3 – Záverečný read-only audit

- Vývojové MCP potvrdilo `cealdwrazwbfjygazsle` a read-only transakciu. Všetkých 18 aplikovaných verzií aj názvov presne zodpovedá repozitáru. Katalóg obsahuje 10 aplikačných tabuliek v `public`, 17 FK, 26 indexov, 29 aplikačných funkcií v `public` a `private` a platformovú `rls_auto_enable`. Trigger `broadcast_auction_bid_after_insert` je zapnutý. Funkcia triggera aj RPC zrušenia používajú `realtime.send`.
- RLS je zapnuté na všetkých 10 tabuľkách. Štyri aplikačné politiky pokrývajú vlastné profily, aukcie a fotky. Priamy prístup `authenticated` je SELECT na `profiles`, `auctions` a `auction_photos` a stĺpcový INSERT na `auctions`. `anon` nemá priame tabuľkové granty. Anonymný aukčný detail má explicitný EXECUTE. Fotografie a tri outbox RPC sú dostupné cez `service_role`. Pri tejto roli zostali na aplikačných tabuľkách aj predvolené TRUNCATE, REFERENCES a TRIGGER. Pred produkčným nasadením posúdiť, ktoré z nich treba ponechať.
- `auction-photos` je verejný bucket s limitom 5 MiB a MIME JPEG, PNG a WebP. Storage politika umožňuje vlastníkovi SELECT metadát vlastnej aktívnej aukcie. Priame politiky zápisu pre klientov chýbajú podľa poslednej migrácie. Bucket je bez objektov. Všetkých 10 tabuliek vrátane outboxu a `auth.users` má nula riadkov.
- `pg_cron` 1.6.4, `pg_net` 0.20.4 a `supabase_vault` 0.3.2 sú nainštalované. Notifikačný job je neaktívny a finalizačný aktívny. Pri kontrole bolo v histórii päť úspešných finalizačných behov a tri úspešné vykonania notifikačnej SQL funkcie. Vault je prázdny a fronta aj evidencia odpovedí pg_net mali nula riadkov. Úspech SQL jobu sám o sebe nepotvrdzuje HTTP volanie ani doručenie e-mailu. Doručenie aplikačných Broadcast udalostí a skúška Storage s objektom ostávajú na funkčný test s vývojovými dátami.
- **Východisko pre audit oprávnení `net`.** Roly `anon` a `authenticated` si ponechali efektívne USAGE na schéme, EXECUTE na HTTP funkciách, SELECT/INSERT na fronte a SELECT na odpovediach. Fronta má grant aj cez `PUBLIC`, hoci migračný SQL obsahuje REVOKE. Predchádzajúca kontrola Data API potvrdila iba `public` a `graphql_public`. Samotné SQL ACL teda nepreukazujú vystavenie cez HTTP API. Úplný rozsah oprávnení a rozhodnutie o akceptácii sú zaznamenané v Stage C.3.1. [Oprávnenia spravovaných objektov](https://supabase.com/kb/troubleshooting/revoking-privileges-on-storage-pg-cron-vault-and-extension-objects-has-no-effect-916576)
- **Security Advisor.** Sedem INFO za RLS bez politiky zodpovedá tabuľkám dostupným cez vybrané RPC. WARN obsahujú dva nálezy pre `anon` a 16 pre `authenticated`. Aplikačné RPC granty porovnať s integračnými testami autorizácie. Platformová `rls_auto_enable()` má výsledný typ `event_trigger` a zapnutý trigger `ensure_rls`. Advisor ju označil pre obe roly. Pred zmenou grantov overiť jej dosiahnuteľnosť cez API a podporovaný postup Supabase.
- **Performance Advisor.** Sedem FK bez pokrývajúceho indexu je v tabuľkách `auction_finalization_events` (3), `auction_finalizations` (1), `auction_result_candidates` (2) a `notification_outbox` (1). Šesť existujúcich indexov zatiaľ nemá zaznamenané použitie. Zachovať ich a kandidátov na nové indexy vyhodnotiť na reprezentatívnych dátach a plánoch dopytov. [Supabase Advisors](https://supabase.com/docs/guides/observability/advisors)

Migrácia schémy a deaktivácia notifikačného jobu sú overené. Po schválenom uzavretí C.3.1 je Stage C.3 dokončená. Lokálna funkčná akceptácia patrí do Stage C.4 a akceptácia Preview do Stage C.5.

### Stage C.3.1 – Bezpečnostný audit schémy `net` (dokončený)

**Overené cez MCP.** Výhradne `supabase-development` potvrdilo pred každou SQL kontrolou projekt `qrbid-development` s refom `cealdwrazwbfjygazsle`. Pripojenie bolo nastavené s `read_only=true` a SQL potvrdilo `supabase_read_only_user` a `transaction_read_only = on`.

**Overené vlastníkom v Dashboarde vývojového projektu `qrbid-development` (`cealdwrazwbfjygazsle`).** Data API je zapnuté. Exponované sú iba `public` a `graphql_public`. Schémy `private` a `net` nie sú exponované. Dodatočný search path obsahuje `public` a `extensions`. Automatická expozícia nových tabuliek je vypnutá a Max rows je 1000. Dodatočný search path slúži na rozpoznávanie nekvalifikovaných názvov pri SQL požiadavke a sám osebe nevytvára endpointy. [Supabase Data API](https://supabase.com/docs/guides/api/securing-your-api) · [PostgREST – dodatočný search path](https://docs.postgrest.org/en/stable/references/configuration.html#db-extra-search-path)

**Overené efektívne SQL oprávnenia.** Výsledky sú zhodné pre `anon` a `authenticated`.

| Objekt alebo atribút | Výsledok pre obe roly |
| --- | --- |
| Schéma `net` | `USAGE` priamo aj cez `PUBLIC`, bez `CREATE` |
| Všetkých 12 funkcií v `net` | `EXECUTE` cez `PUBLIC` |
| `net.http_request_queue` a `net._http_response` | `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER` a `MAINTAIN` cez `PUBLIC`. RLS je vypnuté na oboch tabuľkách. |
| Sekvencia `net.http_request_queue_id_seq` | `USAGE`, `SELECT`, `UPDATE` cez `PUBLIC` |
| Prihlásenie a členstvo | `NOLOGIN`, bez členstva v ďalších rolách. `authenticator` má povolené prepnúť sa do oboch rolí. |

**Overené vlastníctvo.** `pg_net` 0.20.4 je registrované v `extensions`. Rozšírenie, schému `net`, jej funkcie, tabuľky a sekvenciu vlastní `supabase_admin`, ktorý udelil zostávajúce granty. Katalóg potvrdil aktívny event trigger `issue_pg_net_access` pre `CREATE EXTENSION`. `postgres` nemá grant option pre kontrolované `USAGE` na schéme ani `SELECT` na fronte. To zodpovedá vysvetleniu Supabase, prečo migračné REVOKE neodobrali spravované granty. Historické varovania pri migrácii neboli overené. [Supabase KB – spravované granty](https://supabase.com/kb/troubleshooting/revoking-privileges-on-storage-pg_cron-vault-and-extension-objects-has-no-effect-916576) · [Supabase KB – pg_net](https://supabase.com/kb/troubleshooting/revoking-access-to-pg_net-objects-has-no-effect-0bbc16)

**Overené statickou kontrolou.** V preverených aplikačných RPC, privátnych pomocných funkciách, pohľadoch a triggeroch sa nenašla cesta z klientskych rolí k funkciám, fronte ani odpovediam `net`. Aplikačné funkcie `SECURITY DEFINER` vlastní `postgres` a majú pevný prázdny search path. Jediné nájdené aplikačné volanie `net.http_post` je v `private.invoke_auction_notification_worker()`, bez argumentov a bez efektívneho `EXECUTE` pre `anon`, `authenticated` aj `service_role`. URL a autentifikačná hlavička vychádzajú z konfigurácie vo Vaulte, cesta je pevná a telo je `{}`. Notifikačný job je neaktívny. Aktívny finalizačný job spracúva životný cyklus a aplikačný outbox bez vyvolania notifikačného workera. [Migračná definícia](../../supabase/migrations/20261120211128_feature15_cron_and_worker_schedule.sql) · [Supabase – databázové funkcie](https://supabase.com/docs/guides/database/functions)

**Akceptácia.** Vlastník schválil uzavretie C.3.1 bez databázovej opravy. Potvrdená konfigurácia neposkytuje priamu expozíciu `net` cez Data API. Klientske roly sa nemôžu prihlásiť do PostgreSQL a statická kontrola nenašla nepriamu cestu cez existujúce aplikačné objekty. Za týchto podmienok sú existujúce granty spravovaného rozšírenia akceptované.

**Zostávajúce riziká a obmedzenia.** Priame SQL pripojenie iných rolí môže cez `PUBLIC` sprístupniť frontu, hlavičky požiadaviek a odpovede alebo umožniť vykonanie HTTP volaní. Budúce RPC, pohľady, triggery alebo zmeny expozície môžu vytvoriť novú klientsku cestu k týmto objektom. Audit neoveril úplný inventár externých SQL klientov ani funkčné testy aktuálnych klientov a RPC cez API. Nečítal obsah Vaultu, fronty ani odpovedí a nevykonal aplikačné funkcie ani HTTP volania cez `pg_net`. Efektívne ciele starších Vercel nasadení zostávajú jednotlivo neoverené.

**Povinná opakovaná kontrola pred aktiváciou notifikačného workera.** Na zamýšľanom cieľovom projekte znova potvrdiť exponované schémy a dodatočný search path, efektívne granty a roly s priamym SQL prístupom, nové RPC, pohľady a triggery, oprávnenia privátnej funkcie a autorizáciu cieľového endpointu. Preveriť riziko sprístupnenia autentifikačnej hlavičky vo fronte a potvrdiť cieľ workera bez výpisu tajomstiev. Aktivácia čaká na úspešnú kontrolu a samostatné schválenie.

### Stage C.4 – Pripojenie a akceptácia lokálu

| Krok | Stav a rozsah |
| --- | --- |
| C.4.1 | Dokončený. Diagnostika odhalila produkčný cieľ v pôvodnom `.env.local` aj v starých artefaktoch Next.js. |
| C.4.2 | Dokončený. Lokál používa vývojový Supabase a anonymný test prešiel. |
| C.4.3 | Dokončený. Natívna integrácia Clerk Development a overenie prihlásenej relácie. |
| C.4.4 | Dokončený. Všetkých päť funkčných a bezpečnostných blokov prešlo. |
| C.4.5 | Dokončený. Lokálne vývojové prostredie akceptované a testovacie dáta zaevidované. |

#### C.4.2 – Výsledok overenia

- Vlastník manuálne nastavil URL a oba Supabase kľúče z projektu `qrbid-development` (`cealdwrazwbfjygazsle`). `@next/env` pred štartom potvrdil presnú vývojovú URL, prítomnosť oboch kľúčov a absenciu `RESEND_API_KEY`, `QRBID_APP_URL` a `QRBID_WORKER_SECRET`. Pôvod kľúčov potvrdil vlastník v Dashboarde. `.env.local` je ignorovaný a Git ho nesleduje. Clerk premenné sa nemenili.
- Po odstránení starého `.next` čistý štart na `localhost:3461` vrátil pre `/sk` HTTP 200. Pri detaile neexistujúcej aukcie server zaznamenal anonymné RPC `get_public_auction` s HTTP 200 na vývojovom Supabase a aplikácia vrátila očakávanú HTTP 404. V serverovej diagnostike nebola pozorovaná komunikácia s produkčným Supabase. Produkčný host sa nenašiel v 53 kontrolovaných nových klientskych JavaScript súboroch ani v oboch kontrolovaných HTML odpovediach.
- Vlastník v súkromnom okne Firefoxu bez prihlásenia potvrdil funkčnú úvodnú stránku, očakávanú 404 a žiadne požiadavky pri filtri `supabase.co` v karte Network. Overené RPC prebehlo zo servera. Test nevytvoril aukcie ani iné skúšobné dáta. Kontrola nepokrývala prihlásené RPC, Storage ani Realtime s reálnou aukciou.

#### C.4.3 – Výsledok integrácie Clerk Development

- Vlastník potvrdil zhodu oboch lokálnych Clerk kľúčov s inštanciou Development a zapnutú natívnu integráciu Supabase na strane Clerk. Do **Authentication → Third-Party Auth** v projekte `qrbid-development` (`cealdwrazwbfjygazsle`) manuálne pridal a následne overil poskytovateľa Clerk s adresou `https://dynamic-mole-2401.clerk.accounts.dev`. Aplikácia používa existujúci Clerk session token bez vlastnej JWT šablóny.
- Pred kontrolovaným prihlásením bola overená efektívna URL vývojového Supabase a absencia `RESEND_API_KEY`, `QRBID_APP_URL` a `QRBID_WORKER_SECRET`. Prvá požiadavka `sync_current_profile` vrátila HTTP 401 s chybou `PGRST301` pri overení podpisového kľúča JWT. Presná príčina nebola potvrdená. Pri ďalších sledovaných požiadavkách sa chyba neopakovala.
- Server zaznamenal HTTP 200 pre `sync_current_profile`, čítanie `auctions` aj `get_owned_bid_summaries` výhradne na vývojovom hoste `cealdwrazwbfjygazsle.supabase.co`. Prihlásená stránka **Moje aukcie** zobrazila očakávaný prázdny zoznam. Read-only MCP na potvrdenom vývojovom projekte overilo presne jeden profil priradený ku kontrolovanej Clerk relácii.
- Dočasná diagnostika mimo repozitára potvrdila, že `iss` zodpovedá doméne Clerk Development, `sub` sa zhoduje s identifikátorom používateľa overeným cez Clerk, rola je `authenticated` a token v čase kontroly spĺňal `exp` aj prípadné `nbf`. Výstup obsahoval iba booleovské výsledky. Diagnostické načítanie zablokovalo zápis profilu.
- Diagnostický proces a dočasné súbory vrátane výsledku boli odstránené. Po obnovení štandardného lokálneho servera bez diagnostiky vrátili úvodná stránka aj **Moje aukcie** HTTP 200 a detail neexistujúcej aukcie očakávanú 404. Vlastník schválil uzavretie C.4.3.

[Supabase – Clerk Third-Party Auth](https://supabase.com/docs/guides/auth/third-party/clerk) · [Clerk – natívna integrácia Supabase](https://clerk.com/docs/guides/development/integrations/databases/supabase)

#### C.4.4 – Návrh funkčných a bezpečnostných testov lokálu

Vlastník schválil spoločné vykonanie všetkých piatich blokov. Po úspešnom bloku pokračovať automaticky. Pri bezpečnostnom probléme alebo neočakávanom výsledku sekvenciu zastaviť. Pred blokom overiť efektívny cieľ `qrbid-development` (`cealdwrazwbfjygazsle`), neprítomnosť premenných doručovania a neaktívny notifikačný Cron. Použiť kontrolované účty A/B, skutočné anonymné a používateľské oprávnenia a identifikovateľné vývojové dáta. Po zamietnutých operáciách porovnať skutočný uložený stav. Výsledky zaznamenať bez kľúčov, tokenov a osobných údajov. Preview patrí do C.5.

| Blok | Rozsah | Podmienka prijatia |
| --- | --- | --- |
| 1. Prístup a izolácia účtov | Overiť anonymnú a prihlásenú reláciu v oddelených oknách. S účtami A/B skontrolovať vlastný profil, neprístupnosť cudzieho profilu a zamietnutie privilegovaných RPC. | Každý účet vidí iba oprávnené údaje. Pri nepovolenej operácii sa databázový stav nezmení. |
| 2. Aukcia a fotky | A vytvorí označenú skúšobnú aukciu s fotkou. Overiť uloženie metadát a objektu, anonymný detail cez priamy odkaz a zákaz neoprávnenej správy aukcie alebo fotky z účtu B. | Vlastník a návštevník vidia povolené údaje, cudzia úprava je zamietnutá a skúšobná aukcia aj objekt sú iba vo vývoji. |
| 3. Ponuka a Realtime | B podá platnú ponuku a skúsi ponuku pod povoleným minimom. V druhom okne sledovať aktualizáciu verejného detailu. Overiť zákaz ponuky vlastníka. | Platná ponuka sa uloží raz a detail ju zobrazí bez obnovenia stránky. Neplatná ponuka ani ponuka vlastníka sa neuloží. |
| 4. Zrušenie | Na samostatnej skúšobnej aukcii vyskúšať zamietnutie zrušenia účtom B a povolené zrušenie účtom A. Overiť zmenu verejného zobrazenia a zamietnutie následnej ponuky. | Zrušenie vykoná iba vlastník. Aukcia prestane prijímať ponuky a zmena sa prejaví v druhom okne. |
| 5. Finalizácia bez doručenia | Na samostatnej aukcii počkať na koniec a spracovanie vývojovým finalizačným Cronom. Overiť výsledný stav, oprávnenosť prístupu a očakávaný stav outboxu iba na čítanie. | Finalizácia a outbox zodpovedajú schválenému toku. Notifikačný worker ostáva vypnutý a počas testu sa neodošle výsledková správa. |

V bloku 3 navyše poslať súbežne dve ponuky s rovnakou minimálnou prípustnou sumou a rôznymi identifikátormi požiadavky. Overiť, že sa uloží práve jedna. V bloku 5 overiť skrytie kontaktov pred potvrdením záujmu a po potvrdení obojstranný prístup výhradne pre vlastníka a aktuálneho potvrdeného uchádzača. Skúšobné dáta evidovať pre C.4.5. Prípadné odstránenie schváliť osobitne.

**Výsledok pokusu.** Vlastník v Dashboarde vývojového projektu potvrdil jeden vypnutý notifikačný Cron, jeden aktívny minútový finalizačný Cron a nula konfiguračných položiek workera vo Vaulte. Data API prijalo verejný kľúč a zamietlo anonymné čítanie profilov (`42501`). Blok 1 je **BLOCKED** pre nedokončenú prípravu relácie A. Po odoslaní formulára Clerk Development automatizácia v očakávanom čase nenašla výzvu na overenie testovacieho e-mailu. Príčina ani vznik účtu nie sú potvrdené. Bloky 2–5 sa nespustili. Test nevytvoril aukcie, fotky ani ponuky a nevolal notifikačný worker. Pred pokračovaním treba overiť stav registrácie A alebo pripraviť dve funkčné vývojové relácie. Pre blok 5 zostáva potrebný vývojový read-only prístup k outboxu alebo sanitizovaný výsledok z Dashboardu.

**Opakovaný pokus.** Obe izolované relácie majú očakávané testovacie identity, overený primárny e-mail a autentifikovanú rolu Clerk Development. Pri otvorení Moje aukcie aplikácia pre oba účty zastavila synchronizáciu profilu, pretože v Clerk chýba celé meno. Čítanie vlastného Supabase profilu vrátilo nula riadkov. Blok 1 zostáva **BLOCKED** a bloky 2–5 sa nespustili. Pred pokračovaním doplniť mená výhradne na testovacích účtoch.

**Blok 1 – PASS.** Po doplnení celých mien aplikácia synchronizovala oba vývojové profily. Relácie A a B mali odlišné profily a navzájom ich nevideli. Anonymný prístup k profilom aj volanie privilegovaného RPC z anonymnej a oboch prihlásených relácií boli zamietnuté. Vlastné profily zostali čitateľné s rovnakými identifikátormi.

**Bloky 2–4 – PASS.** Vývojová aukcia s fotkou `b7cb1b0f-38f8-4b6f-9786-69001a3fae09` bola dostupná anonymne. Cudzí detail správy zobrazil stránku 404 a cudzí účet nevidel riadok cez Data API. Zamietnuté operácie s fotkou nezmenili databázový riadok, metadáta ani bajty objektu. Prijatá ponuka sa zobrazila bez obnovenia stránky. Ponuka pod minimom a ponuka vlastníka nezmenili uloženú históriu. Dve súbežné ponuky s rôznymi identifikátormi a rovnakou minimálnou sumou skončili jedným prijatím a jedným zamietnutím. Na aukcii `ea400f19-6111-45bf-ac36-5d9845e4c6e4` cudzí pokus o zrušenie nezmenil riadok. Zrušenie vlastníkom sa zobrazilo cez Realtime a následná ponuka nezmenila uloženú históriu.

**Blok 5 – PASS.** Aukciu `5c3ba35c-87a0-40da-9e3c-b6240d15dec7` spracoval prirodzený finalizačný Cron. Pred potvrdením sa kontakty nezobrazili, vlastník nemohol potvrdiť cudzí výsledkový návrh a uložený návrh sa nezmenil. Po potvrdení účtom B videli vlastník a uchádzač vzájomný overený e-mail v chránených obrazovkách. Anonymný detail kontakty nezobrazil a RPC nepovolili čítanie s opačnou rolou. Read-only dotaz vo vývojovom Dashboarde potvrdil jednu položku `offer_issued` a dve položky `interest_confirmed`. Všetky tri boli `pending`, s nulou pokusov a bez údajov o odoslaní. Notifikačný Cron bol vypnutý a Vault neobsahoval konfiguračné položky workera.

#### C.4.5 – Akceptácia lokálneho vývojového prostredia

Vlastník potvrdil výsledok C.4.4 a požiadal o uzavretie lokálnej akceptácie. Akceptácia vychádza z doložených kontrol C.4.2 až C.4.4. Lokálny Next.js používal Clerk Development a vývojový Supabase `qrbid-development` (`cealdwrazwbfjygazsle`). Všetkých päť blokov prešlo vrátane súbežných ponúk, zachovania databázového stavu po zamietnutiach, ochrany kontaktov a finalizácie bez doručenia. Úspešné kontroly sa pri uzatvorení neopakovali.

Na vývoji zostávajú kontrolované účty A/B a ich profily, aukcia s fotkou a dvomi ponukami `b7cb1b0f-38f8-4b6f-9786-69001a3fae09`, zrušená aukcia `ea400f19-6111-45bf-ac36-5d9845e4c6e4` a finalizovaná aukcia s potvrdeným záujmom a tromi čakajúcimi položkami outboxu `5c3ba35c-87a0-40da-9e3c-b6240d15dec7`. Dáta sú evidované pre prípadné samostatne schválené čistenie. Notifikačný worker ostáva vypnutý. Akceptácia Preview patrí do C.5.

### Stage C.5 – Read-only audit Preview a produkcie

- **PASS.** Lokálny vývoj používa `cealdwrazwbfjygazsle`, Clerk Development a nemá premenné doručovania. Feature 28 je vo vývoji akceptovaná v restricted režime. Vercel Authentication zachytila tri vzorkované jedinečné URL produkčných nasadení a dva tímové aliasy. Verejné domény `getqrbid.com` a `qr-bid.vercel.app` boli dostupné.
- **ACTION REQUIRED.** Vercel URL a verejný Supabase kľúč sú zdieľané pre Production a Preview. URL smeruje na produkčný ref `hylkwkpuwkpdvqczlkma`. Serverový Supabase kľúč, oba Clerk kľúče, Resend a dve premenné workera majú iba Production scope. Pre Vercel Development sa v projektovom výpise nenašli príslušné premenné ani výnimky vetiev. Pripojiť Preview a Vercel Development k vývojovým službám. Inventár Vercelu vrátil 40 READY produkčných nasadení a nula Preview. Detail nasadenia neposkytol historické hodnoty. Aktuálna ochrana URL a zmena projektových premenných nedokazujú odpojenie historických buildov od produkčného Supabase.
- **BLOCKER – identita.** Aktuálny verejný build používa vydavateľa Clerk Development, rovnako ako aktuálny Production publishable key vo Verceli. Produkčné Supabase Data API prijalo skutočný vývojový JWT (HTTP 200 pri limite nula, anonymná kontrola 401). Produkčná Clerk inštancia ani úplný zoznam dôvery v Supabase nie sú potvrdené. Pred pilotom treba dokončiť produkčného issuera, použiť produkčný pár kľúčov a potvrdiť zamietnutie vývojového JWT.
- **BLOCKER – schéma.** V produkcii sú prítomné finalizácia, starší foto RPC, zrušenie a outbox. Feature 28 v katalógu chýba a neexistuje tabuľka migračnej histórie. Pred aplikovaním pripraviť porovnanie existujúcej schémy a použiť iba chýbajúce kompatibilné migrácie. Produkcia eviduje 13 aukcií, z nich žiadnu prebiehajúcu, a 7 objektov s fotkami. Prípadné čistenie patrí do samostatného schváleného kroku.
- **DORUČOVANIE – otvorené overenie.** Databázovú aj Storage zálohu vlastník následne akceptoval s obmedzeniami uvedenými v časti Manuálna záloha produkcie. Produkčný finalizačný a notifikačný Cron sú aktívne každú minútu. Oba názvy konfigurácie workera existujú vo Vaulte a outbox eviduje historické odoslania bez čakajúcich položiek v čase auditu. Vercel má produkčne nastavený Resend kľúč a aplikačnú URL zodpovedajúcu hlavnej doméne. Zhoda cieľa vo Vaulte a kľúčov, aktuálna dostupnosť Resendu a produkčné doručenie neboli overené. Na vývoji je posledný doložený notifikačný Cron vypnutý. Pred použitím produkčného workera platí kontrola z C.3.1.

Pred pilotom je povinná úplná registrácia nového používateľa s overením e-mailu a návratom do aplikácie na produkčnom Clerk. Audit nepridal ani nemenil produkčné nastavenia. Konfigurácia a akceptácia Preview sa vykonajú až po schválení.



Konfigurácia a akceptácia Vercel Preview sa vykonajú po samostatnom schválení. Overiť efektívne ciele a výnimky vetiev, preveriť staršie Preview nasadenia, pripojiť nové Preview výlučne k vývojovým službám a zopakovať funkčné kontroly bez doručovania.

#### Manuálna záloha produkcie

Na Free pláne vlastník potvrdil neprítomnosť automatickej zálohy. Samostatný šifrovaný Storage archív z 2026-12-06 obsahuje všetkých sedem objektov bucketu `auction-photos` s pôvodnými cestami a manifestom. Dešifrovanie a SHA-256 všetkých položiek prešli. Archív je mimo repozitára a záloha sa neopakovala.

Dňa 2026-12-07 vlastník manuálne resetoval databázové heslo. Po druhom kontrolovanom resete prešlo prihlásenie cez produkčný Session Pooler na porte 5432 a `SELECT 1`. Príčina predchádzajúcich zamietnutí sa nepotvrdila. Verejná stránka `/sk` aj detail existujúcej produkčnej aukcie vrátili HTTP 200 bez vytvorenia testovacích dát.

- **Export a integrita.** Logický archív `production-db-20261207T133402Z.dump.gpg` s AES-256 je v súkromnom adresári mimo repozitára. Overené dešifrovanie a SHA-256 šifrovaného archívu `8fcf67ad3168708291dc6e578873636a2a5215f31f4cf6b2e4758aa453e8dbb9`. Pri opakovanej skúške sa použil pôvodný archív.
- **Izolovaná obnova.** Prvá skúška zlyhala pri priradení vlastníka event triggera `issue_graphql_placeholder`. Spravovaná rola `supabase_admin` je superuser a pôvodný lokálny zástupca tento atribút nemal. V dočasnom PostgreSQL 17.11 sa správca obnovy oddelil od roly `postgres` a lokálnym rolám sa nastavili zistené atribúty a členstvá bez produkčných prihlasovacích údajov. Celý archív prešiel v jednej transakcii s ukončením pri chybe, bez `--no-owner`, bez vypnutia obnovy ACL a bez vynechania objektov. Izolovaný proces nemal sieťový prístup a spúšťanie úloh Cronu bolo vypnuté.
- **Overenie obnovy.** S read-only inventárom produkcie sa zhodovalo 10 aplikačných tabuliek a 29 rutín v `public` a `private`, 12 používateľských triggerov a 5 RLS politík v `public`, `private` a `storage`, aj 6 aktívnych event triggerov vlastnených rolou `supabase_admin`. Zhodovalo sa 13 aukcií, 4 profily, 61 ponúk, 7 foto metadát a 7 záznamov objektov Storage. RLS bola zapnutá pre aukcie aj objekty Storage. Rola `anon` úspešne zavolala verejné RPC k existujúcej aukcii a nemala priamy `SELECT` na aukcie. Rola `authenticated` mala `SELECT` na aukcie, bez JWT claims nedostala žiadne riadky a nemala priamy `SELECT` na ponuky.
- **Rozsah skúšky.** Logický export jednej databázy neobsahuje globálne roly a prihlasovacie údaje. Lokálne roly boli pripravené pre kontrolu vlastníctva a oprávnení. Lokálny obraz použil `supabase_vault` 0.3.2 oproti produkčnej 0.3.1. Čitateľnosť hodnôt Vault a funkčnosť Clerk, Data API, Realtime, Storage API a doručovania po obnove sa netestovali. Databázové záznamy Storage neobsahujú samotné súbory.

#### Príprava prechodu na Clerk Production – read-only audit 2026-12-07

- **Clerk.** Lokál a aktuálny verejný build používajú Clerk Development s issuerom `https://dynamic-mole-2401.clerk.accounts.dev`. Rovnaký issuer vychádza z aktuálneho verejného Clerk kľúča Vercel Production. Backend API vývojovej inštancie našlo šesť účtov. Všetky štyri Clerk subjekty z produkčnej tabuľky profilov majú zhodu vo vývojovej inštancii. Dva profily vlastnia aukcie a všetky štyri majú ponuky. Produkčná inštancia, jej issuer, DNS stav, metódy prihlásenia a počet účtov čakajú na overenie v Clerk Dashboarde.
- **Supabase.** Lokál smeruje na `cealdwrazwbfjygazsle`. Predchádzajúca akceptácia tam overila natívnu integráciu s Clerk Development. Produkcia je `hylkwkpuwkpdvqczlkma`. Predchádzajúci read-only test doložil prijatie vývojového JWT v produkcii. Živý úplný zoznam dôvery v Third-Party Auth sa konektorom nepodarilo overiť. Produkčný SQL katalóg stále nemá konfiguráciu Feature 28. Používateľská identita sa viaže na jedinečný `profiles.clerk_user_id = sub`, aukcie a ponuky na interné UUID profilu a odovzdávanie kontaktov na aktuálny Clerk účet.
- **Vercel.** Preview a Production zdieľajú `NEXT_PUBLIC_SUPABASE_URL` a `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` s produkčným cieľom. Obe premenné Clerk, `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `QRBID_WORKER_SECRET` a `QRBID_APP_URL` majú iba Production scope. V projektovom výpise sa nenašiel Development scope ani vetvové výnimky pre tieto premenné. Typ serverového Clerk kľúča sa neoveroval čítaním hodnoty.
- **Staršie nasadenia.** Vercel vrátil 40 READY produkčných nasadení a žiadne Preview v projektovom inventári. Tri vzorkované jedinečné URL anonymne vrátili HTTP 302 a projekt uvádza ochranu s výnimkou produkčných domén. Efektívne premenné, výnimky ochrany a prístup privilegovanými kľúčmi pri každom historickom nasadení zostávajú neoverené. Úprava projektových premenných ani odstránenie vývojového issueru nedokáže spätne odobrať funkčný privilegovaný kľúč zo starého nasadenia. [Premenné Vercel](https://vercel.com/docs/environment-variables) · [Ochrana nasadení](https://vercel.com/docs/deployment-protection)

**Navrhnuté poradie po schválení**

1. V Clerk Dashboarde potvrdiť stav Production, Frontend API, DNS/TLS, povolené originy, produkčné overovanie e-mailu a požadované polia. V oboch Supabase Dashboardoch zachytiť presný zoznam Third-Party Auth issuerov. Z čerstvého overeného tokenu každej inštancie potvrdiť iba `iss`, rolu a časovú platnosť bez zdieľania tokenu. Zaznamenať aktuálne Vercel nasadenie, aliasy, výnimky ochrany a spôsob návratu.
2. Schváliť rozhodnutie pre každý zo štyroch profilov. Testovacie účty a ich dáta riešiť iba v samostatne schválenom rozsahu čistenia. Pri účtoch na zachovanie pripraviť jednoznačné mapovanie starého a nového `sub`, zachovať UUID profilu a overiť vlastníctvo, ponuky aj vyhľadávanie kontaktov. Clerk import vytvára nové `user_` ID, staré je `external_id`. Import sám nezachová aplikáciou používané `sub` ani relácie. E-mail sám neurčuje prepojenie. [Migrácia Clerk](https://clerk.com/docs/guides/development/migrating/clerk-to-clerk)
3. Oddeliť Vercel Development a Preview na Clerk Development a vývojový Supabase vrátane všetkých potrebných kľúčov. Produkčné doručovanie a worker ponechať výhradne v Production. Skontrolovať vetvové výnimky, vlastné domény, priame URL, ochranu a prístupové výnimky. Pripraviť odpojenie starých nasadení od produkcie vrátane koordinovanej výmeny privilegovaných kľúčov, ak sa ich prítomnosť nedá spoľahlivo vylúčiť. Pred odpojením preveriť závislosti workera a dostupnosť použiteľného rollback buildu.
4. V izolácii nacvičiť mapovanie a rollback. V schválenom údržbovom okne uzavrieť zápisy a pozastaviť doručovanie podľa schváleného postupu. Overiť kompatibilitu živej schémy s Feature 28 a starým foto RPC. Načasovať schválenú migráciu, nastavenie `restricted` na produkčné `iss + sub`, nastavenie výlučnej dôvery produkčnému Clerk issueru v produkčnom Supabase a vytvorenie nového Vercel Production buildu s párom Production kľúčov. Overiť kompatibilný build pred priradením verejných aliasov a zachovať údržbu pri zlyhaní ktorejkoľvek kontroly. [Natívna integrácia Clerk a Supabase](https://clerk.com/docs/guides/development/integrations/databases/supabase)
5. Pred uvoľnením zápisov overiť produkčný JWT na produkčnom Data API, odmietnutie vývojového JWT na produkčnom Data API a opačnú izoláciu vývojového projektu. Prejsť verejný detail, novú registráciu s overením, existujúce zachované vlastníctvo a Early Access pre prevádzkovateľa, druhý účet aj anonymný prístup. Overiť foto RPC, ponuku, RLS a worker podľa schváleného testu. Doručovanie zapnúť po overení cieľov a odolnosti voči opakovanému odoslaniu.

**Rollback.** Pred uvoľnením zápisov držať údržbu a doručovanie vypnuté. Vrátiť iba v tejto zmene urobené mapovania a nekompatibilné SQL zmeny schváleným reverzným postupom. Overiť kompatibilný obraz aplikácie, jeho kľúče a issuer. Ak je schválený dočasný návrat k vývojovej identite, zosúladiť dôveru Supabase s konkrétnym rollback buildom, overiť jeho priame API a až potom presmerovať aliasy a otvoriť prevádzku. Vercel Instant Rollback prepína na starý build s jeho pôvodným prostredím. Po vzniku nových produkčných zápisov alebo nevratnom čistení držať údržbu a uprednostniť opravu dopredu. Ak by bola nevyhnutná obnova, vyžaduje samostatné schválenie a zosúladenie DB, Storage, Clerk identít a outboxu. [Vercel Instant Rollback](https://vercel.com/docs/instant-rollback)

## Stage D až I – Prevádzkové podmienky

- **Clerk a DNS.** Pripraviť produkčnú inštanciu a záznamy podľa jej Dashboardu. Overiť TLS, Clerk Frontend API, Account Portal, e-mailové overenie, požadované meno a povolené metódy. Zvážiť presný allowlist `authorizedParties` a otestovať schválené originy. Zachovať súčasné webové a e-mailové DNS záznamy. V produkcii overiť neprítomnosť vývojovej telemetrie. [Clerk Production](https://clerk.com/docs/guides/development/deployment/production) · [Clerk telemetria](https://clerk.com/legal/telemetry)
- **Záloha a čistenie.** Po samostatnom schválení zmraziť aplikačné aj priame zápisy, oba existujúce joby a dobehnutie workera. Vytvoriť šifrovanú DB zálohu, samostatnú zálohu súborov s manifestom a skúšku obnovy bez odosielania. Podľa živých FK a schváleného manifestu odstrániť outbox, udalosti, uvoľniť `confirmed_offer_id`, odstrániť offers, kandidátov, finalizácie, bids a notes, aukcie s foto metadátami a potom profily. Objekty odstrániť cez Storage API podľa manifestu a overiť oba smery väzby aj staré verejné URL. Počítaj s oddeleným zlyhaním DB a Storage. Zrušenie vývojových relácií a mazanie Clerk účtov sa schvaľuje samostatne. [Supabase zálohy](https://supabase.com/docs/guides/platform/backups)
- **Produkčné prepnutie a návrat.** Nový Production build musí mať kompletný pár produkčných Clerk kľúčov. Koordinovať oddelenie issuerov, produkčný worker, Vault a nové nasadenie. Produkčný Supabase má odmietať vývojový Clerk JWT aj cez priame API. Pred čistením je možné koordinovať návrat nasadenia a dôvery voči issueru v údržbe. Vercel rollback neobnovuje externé systémy. Po vymazaní alebo vzniku produkčných dát preferovať opravu smerom dopredu. Obnova by vyžadovala zosúladenie DB, Storage, identít a potlačenie opakovaného odoslania. [Vercel rollback](https://vercel.com/docs/deployments/rollback-production)
- **Google OAuth.** Produkčný webový OAuth klient s vlastnými prihlasovacími údajmi patrí do Clerk Dashboardu. Použiť presnú redirect URI z Clerk, overiť autorizované domény, nastaviť branding a podporu, základné scopes `openid`, `email`, `profile` a potrebné publikovateľné URL. Prejsť Google brand verification. E-mailový tok možno akceptovať pred zapnutím Google. [Clerk Google](https://clerk.com/docs/guides/configure/auth-strategies/social-connections/google) · [Google brand verification](https://developers.google.com/identity/verification/authentication-verification)
- **Testovanie a cookies.** Overiť anonymný a prihlásený tok aj v čistom profile, oba jazyky, presmerovania, A/B izoláciu, oddelenie issuerov, fotky, bid, Realtime, finalizáciu a notifikácie na kontrolované schránky. Potom zopakovať meranie cookies a všetkých browserových úložísk vrátane redirectov, obnovy relácie, odhlásenia a zapnutých providerov. Výsledky Stage I použije [Feature 20](20-legal-information-pages.md).

Pred neskoršími etapami ostáva schváliť údržbové okno, hranicu rollbacku, rozsah čistenia a lehotu držania zálohy, časovanie Google oproti e-mailovému vstupu a prípadné platené funkcie. Táto špecifikácia pripravuje tieto rozhodnutia aj bez zápisu do infraštruktúry.
