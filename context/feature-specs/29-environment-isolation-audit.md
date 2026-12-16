# Feature 29 – Izolácia prostredí a pripravenosť na vývoj

**Stav k 15. 12. 2026** – Stage D.5 uzatvára dokumentáciu auditov a rozhodnutie o bežnom vývoji. Feature 29 zostáva otvorená. Stage E je odložená.

Cieľom je umožniť vývoj počas reálnej aukcie bez zásahov do produkčnej aplikácie, dát, finalizácie a notifikácií. **GO** platí pre bežný vývoj na DEV a samostatných feature vetvách. **NO-GO** platí pre produkčné zásahy počas zmrazenia.

## Rozsah a pôvod výsledkov

T označuje technické zistenie z predchádzajúcich kontrol kódu, Git, metadát služieb alebo databázových katalógov. M označuje manuálne potvrdenie vlastníka. VERIFIED platí iba pre uvedený rozsah a zdroj. PARTIAL označuje čiastočné overenie, MISMATCH konkrétnu odchýlku a UNKNOWN chýbajúci dôkaz. D.5 neobsahuje nový audit ani prevádzkové testy.

**D.5.1 – historické potvrdenie (M).** Záznamy A až D.1.1 vrátane C.1 a C.2 pochádzajú z odovzdania projektu vlastníkom dňa 15. 12. 2026. V D.5.1 neprebehlo nezávislé technické overenie. Dokončenie kontroly neznamená odstránenie zistených odchýlok. Neuvedené podrobnosti čiastkových kontrol zostávajú UNKNOWN. Staršie kontroly [Feature 27](27-security-production-readiness.md) majú vlastný rozsah.

| Etapa | Dostupný výsledok |
|---|---|
| A – GitHub | M – Kontrola dokončená. Posledný overený commit na `main` bol `cf50782`. |
| B – vývojové prostredie | M – Kontrola dokončená. Supabase CLI bolo prepojené s DEV. Obe MCP pripojenia fungovali iba na čítanie, `supabase-development` → DEV a `supabase` → PROD. |
| C – migrácie DEV | M – Kontrola dokončená. DEV evidoval 19/19 migrácií. |
| C.1 – Early Access | M – Kontrola schémy DEV skončila výsledkom PASS. |
| C.2 – história migrácií DEV | M – Oprava evidencie dokončená. Presný postup opravy je UNKNOWN. |
| D.1 – produkčná schéma | M – Audit dokončený. Migračná história PROD bola neinicializovaná. Overených bolo 18/19 výsledných stavov, 1/19 zostal PARTIAL (Feature 15 – Cron a worker). Evidovaných bolo 11/11 aplikačných tabuliek a 32/32 aplikačných funkcií. Počet funkcií nevyjadruje zhodu ich tiel s lokálnym SQL. |
| D.1.1 – bezpečnosť | M – Audit dokončený. RLS bolo zapnuté na všetkých aplikačných tabuľkách. Odchýlky práv net a cron zostávajú otvorené. Produkčné zásahy zostávajú NO-GO. D.1.2 prevzala na došetrenie správu fotografií a plánovanie Feature 15. |
| D.1.2 | T po obnove OAuth potvrdilo identitu PROD, read-only transakciu, jednoduchý SELECT a Storage. M doplnilo nastavenia Data API. Bezpečnostná akceptácia zostala PARTIAL. |
| D.2 | T porovnalo DEV, PROD a 19 lokálnych migrácií. Podmienečné GO pre DEV. M potvrdilo rozsah administratívnych prístupov. |
| D.3 | T preverilo smerovanie aplikácie, konfiguráciu služieb, deploymenty a Git. Otvorené externé väzby prešli do D.4. |
| D.4 | M doplnilo kontroly služieb. GO pre bežný vývoj na DEV a feature vetvách pri zachovaní obmedzení nižšie. |
| D.5 | Záznam výsledkov a pravidiel vývoja. Technické úlohy zostávajú otvorené. |

## Prostredia a nasadzovanie

| Aplikácia | Supabase pre databázu, Storage a Realtime | Clerk | Resend |
|---|---|---|---|
| localhost | DEV | Development | Bez kľúča |
| Vercel Preview | DEV | Development | Bez kľúča |
| Vercel Production | PROD | Production | Iba Production |

- **T** – DEV má identifikátor `cealdwrazwbfjygazsle` a MCP `supabase_development`. PROD má identifikátor `hylkwkpuwkpdvqczlkma` a MCP `supabase`. Audit oboch projektov prebehol v read-only režime. Lokálny CLI project-ref smeroval na DEV.
- **T** – Klient, server, administrátorský klient, Storage a Realtime vychádzajú zo spoločnej Supabase URL. Verejná konfigurácia localhostu a Preview sa zhodovala. Production smerovala na PROD. Overenie smerovania nezahŕňalo funkčný test každého kľúča ani starších deploymentov.
- **T + M** – Vercel používa `main` pre Production a všetky nepriradené vetvy pre Preview. História obsahovala Preview z feature a fix vetiev. Medzi kontrolovanými projektovými premennými nebol spoločný záznam pre Preview aj Production ani výnimka pre konkrétnu vetvu. M potvrdilo vypnutý Build Command Override a absenciu Deploy Hooks.
- **T + M** – V kontrolovanom repozitári nebol GitHub Actions workflow ani migračný krok v builde. M potvrdilo absenciu repository webhookov a priamych integrácií oboch Supabase projektov s GitHubom a Vercelom. Pri bežnom feature pushi sa nezistil mechanizmus produkčnej migrácie.
- **M** – Vercel a ChatGPT Codex Connector majú prístup ku všetkým repozitárom. Expo nezahŕňa QRBid. Cypress, Netlify a SonarQubeCloud boli odstránené. Vlastník spravuje Dashboard sám, neposkytol databázové prístupy ďalším osobám, ďalší vývojár nemá produkčný prístup a integrácie autorizoval vedome. Nezávislé overenie všetkých prístupov zostáva PARTIAL.

## Identita a notifikácie

- **T + M** – Verejné Clerk konfigurácie zodpovedali tabuľke. Obe inštancie existujú bez webhookov. Server získava token cez Clerk a odovzdáva ho Supabase klientovi. Pri zmene prihlásenia preveriť OAuth presmerovania.
- **T** – Finalizačný Cron beží každú minútu v oboch projektoch. Notifikačný Cron má rovnaký interval, na DEV je vypnutý a na PROD zapnutý. Aj na DEV môžu vznikať položky outboxu.
- **M** – DEV Vault je prázdny. PROD obsahuje položky `qrbid_app_url` a `qrbid_worker_secret`. Hodnoty, cieľ a zhoda s nasadeným workerom sú UNKNOWN.
- **T** – Interná databázová funkcia pri chýbajúcom cieli alebo autorizačnom údaji neodošle požiadavku. Roly `anon` a `authenticated` nemajú EXECUTE na interný cyklus ani worker. POST na `/api/internal/auction-finalization` pri chýbajúcej alebo nesprávnej autorizácii vracia 401. Po kontrole dĺžky používa `timingSafeEqual`. Aktuálny beh a doručenie sú UNKNOWN.
- **T + M** – Lokálne ani v Preview neboli nastavené `RESEND_API_KEY` a `QRBID_WORKER_SECRET`. M potvrdilo pre produkčný Resend kľúč Sending access aj výmenu a odstránenie kompromitovaného kľúča. Prípadné skoršie zneužitie a použitie náhradného kľúča aktívnym deploymentom sú UNKNOWN.

## Databázy a evidencia migrácií

**T – D.2.** DEV evidoval všetkých 19 verzií a názvov z [lokálnych migrácií](../../supabase/migrations/). Na PROD chýbala tabuľka `supabase_migrations.schema_migrations` (42P01). Historické vykonanie každej migrácie na PROD je UNKNOWN. Zhoda výsledných objektov nedokazuje postup ani poradie ich vytvorenia.

Stav zohľadňuje neskoršie migrácie. V znamená VERIFIED v kontrolovanom rozsahu, P znamená PARTIAL. História je uvedená v poradí DEV / PROD. Prierezové odchýlky oprávnení sú uvedené osobitne.

| # | Migrácia | DEV | PROD | História | Poznámka |
|---|---|---|---|---|---|
| 01 | `create_profiles_identity` | V | V | áno / UNKNOWN | Profily a RLS |
| 02 | `optimize_profiles_rls_initplan` | V | V | áno / UNKNOWN | INSERT politika neskôr odstránená |
| 03 | `create_auctions_owner_flow` | V | V | áno / UNKNOWN | Vlastnícke politiky |
| 04 | `add_auction_photos_management` | V | V | áno / UNKNOWN | Storage potvrdený v D.1.2, zápisy upravené vo Feature 19 |
| 05 | `restrict_auction_management_rpc` | V | V | áno / UNKNOWN | Obmedzenie anonymných operácií |
| 06 | `allow_owner_storage_object_lookup` | V | V | áno / UNKNOWN | Čítanie vlastníkom |
| 07 | `add_transactional_bidding` | V | V | áno / UNKNOWN | Bez nového testu prihodenia |
| 08 | `add_bids_bidder_index` | V | V | áno / UNKNOWN | Index prítomný |
| 09 | `add_bid_realtime_broadcast` | V | V | áno / UNKNOWN | Trigger aktívny |
| 10 | `fix_photo_policy_bid_permissions` | V | V | áno / UNKNOWN | Odlišné odsadenie SQL, politiky neskôr nahradené |
| 11 | `create_my_bids_overview` | V | V | áno / UNKNOWN | RPC pre moje ponuky |
| 12 | `add_auction_location` | V | V | áno / UNKNOWN | Stĺpec aj obmedzenie prítomné |
| 13 | `feature15_finalization_foundation` | V | V | áno / UNKNOWN | Finalizačné tabuľky a funkcie |
| 14 | `feature15_runtime_rpc_and_outbox` | V | V | áno / UNKNOWN | Doručenie netestované |
| 15 | `feature15_cron_and_worker_schedule` | P | P | áno / UNKNOWN | MISMATCH práv net a cron, rozdielna aktivácia workera |
| 16 | `feature15_fix_profile_sync_ambiguity` | V | V | áno / UNKNOWN | Opravený ON CONFLICT |
| 17 | `feature18_bidder_labels` | V | V | áno / UNKNOWN | Rozdiel v komentároch |
| 18 | `feature19_auction_cancellation` | V | V | áno / UNKNOWN | Správa fotografií cez serverové RPC |
| 19 | `early_access` | V | V | áno / UNKNOWN | Prevádzkové hodnoty nečítané |

V oboch prostrediach bolo 18 výsledkov VERIFIED a jeden PARTIAL. RLS bolo zapnuté na 10 tabuľkách v public a jednej v private. Kontrolované stĺpce, indexy, politiky a tabuľkové práva aplikačných rolí sa zhodovali. Z 32 tiel aplikačných funkcií sa s lokálnym SQL zhodovalo 32 na DEV a 30 na PROD po normalizácii koncov riadkov. Zvyšné dve odchýlky vysvetľujú riadky 10 a 17. Kontrola nepokrývala všetky obmedzenia ani predvolené hodnoty.

**T** – Verejný bucket `auction-photos` mal v oboch prostrediach limit 5 242 880 bajtov a povoľoval image/jpeg, image/png a image/webp.

**M – PROD Data API.** Exponované sú iba `public` a `graphql_public`. Doplnková vyhľadávacia cesta obsahuje public a extensions. Limit je 1 000 riadkov, veľkosť poolu automatická. Automatické exponovanie nových tabuliek je zapnuté. Metodika počítadiel 0/11 tabuliek a 1/32 funkcií je UNKNOWN. T potvrdilo v public pre anon dve spustiteľné funkcie a pre authenticated tri čitateľné tabuľky a 16 spustiteľných funkcií. Čísla Dashboardu nenahrádzajú kontrolu práv a RLS.

## Pripravenosť a otvorené úlohy

Bežný lokálny vývoj, push do feature vetvy a Preview verejných stránok majú GO podľa [pravidiel vývoja](../ai-workflow-rules.md). Databázové testy patria na DEV so syntetickými dátami. Pred testami fotografií overiť DEV serverovú konfiguráciu. DEV odosielanie e-mailov zostáva vypnuté. Bez zmeny konfigurácie netreba opakovať celý audit.

Nasledujúcich sedem úloh je evidovaných bez implementácie.

1. **net a cron – MISMATCH, prioritné.** V oboch projektoch majú aplikačné roly USAGE na net. Na PROD má PUBLIC široké práva k HTTP frontu a odpovediam bez RLS. Front môže obsahovať autorizačnú hlavičku. Na cron chýba klientom USAGE, ale zostali objektové práva. Neexponovanie net, cron, private a vault cez PROD Data API nevylučuje priamy SQL prístup. Odchýlky neboli akceptované. Najskôr preveriť závislosti a nacvičiť obmedzenie práv na izolovanom DEV.
2. **Preview – MISMATCH.** Chýba `SUPABASE_SECRET_KEY`. Pred úplným testom správy fotografií doplniť iba DEV kľúč do Preview po schválení.
3. **DEV e-maily – MISMATCH.** Pred aktiváciou obmedziť príjemcov na schválené testovacie adresy, overiť cieľ a oddelenie autorizácie, preveriť čakajúci outbox a validovať konfiguráciu pred rezerváciou. Dnes worker rezervuje položky skôr a používa skutočný kontakt z Clerk.
4. **Predvolené práva – MISMATCH.** Pre nové tabuľky v public vytvorené rolou postgres má PROD širšie CRUD práva. Pri supabase_admin sú široké v oboch projektoch. Iba DEV má trigger `ensure_rls`. Rola `service_role` mala v public SELECT na 0/10 oproti 10/10 tabuľkám a EXECUTE na 4/21 oproti 20/21 aplikačným funkciám (DEV oproti PROD). Posúdiť vypnutie automatického exponovania a zosúladiť minimálne práva podľa [štandardov](../code-standards.md).
5. **Ochrana main.** M potvrdilo absenciu ochrany vetvy aj rulesets. Zaviesť ochranu pred priamym pushom a neúmyselným nasadením.
6. **Dočasné súbory.** Odstrániť sledovanie `supabase/.temp/cli-latest` so zachovaním lokálnej kópie. V `supabase/.gitignore` spresniť existujúce pravidlo `.temp` na `/.temp/`. Samotná úprava pravidla sledovanie neukončí.
7. **Externé konfigurácie – PARTIAL.** Pri dotknutých zmenách preveriť príslušnosť serverových kľúčov, OAuth presmerovania, zdieľané nastavenia a rozsah GitHub Apps. Prevádzkové overenie Vault, workera a Resend riešiť osobitne bez zverejnenia hodnôt.

## Stage E – odložená

Zosúladenie produkčnej migračnej histórie vyžaduje súčasné splnenie všetkých šiestich podmienok.

- Reálna aukcia sa skončila.
- Finalizácia sa skončila.
- Aktuálna záloha je overená.
- Obnoviteľnosť databázy a Storage je overená.
- Izolovaná skúška postupu bola úspešná.
- Vlastník dal samostatný výslovný súhlas.

Pri budúcej skúške porovnať izolovanú obnovu s čistou databázou vytvorenou z 19 migrácií, vysvetliť rozdiely a nacvičiť zosúladenie evidencie aj návratový postup. Chýbajúca evidencia neoprávňuje opakovane aplikovať migrácie na PROD. Historické overenie zálohy nenahrádza aktuálne overenie.
