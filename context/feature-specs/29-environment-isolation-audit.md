# Feature 29 – Izolácia prostredí a pripravenosť na vývoj

**Stav k 18. 12. 2026** – G.8.4 vrátane G.8.4.1 je lokálne dokončená. Feature 29 zostáva otvorená. Stage E je odložená.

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

Pôvodných sedem zistení a nadväzujúce rozhodnutia sú uvedené nižšie.

1. **net a cron – MISMATCH, prioritné.** V oboch projektoch majú aplikačné roly USAGE na net. Na PROD má PUBLIC široké práva k HTTP frontu a odpovediam bez RLS. Front môže obsahovať autorizačnú hlavičku. Na cron chýba klientom USAGE, ale zostali objektové práva. Neexponovanie net, cron, private a vault cez PROD Data API nevylučuje priamy SQL prístup. Odchýlky neboli akceptované. Po G.6 je migrácia ACL spravovaných objektov zamietnutá. Zachovať kontrolu prístupových ciest.
2. **Preview – MISMATCH.** Chýba `SUPABASE_SECRET_KEY`. Pred úplným testom správy fotografií doplniť iba DEV kľúč do Preview po schválení.
3. **DEV e-maily – lokálne vyriešené v G.8.4.** DEV worker zostáva vypnutý. Vlastník schválil iba syntetickú simuláciu bez zoznamu povolených príjemcov.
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

## G.7 až G.8.2 – notifikačný worker

- **G.7, manuálne potvrdené vlastníkom pre DEV.** Data API je zapnuté, exponované sú iba `public` a `graphql_public`, extra search path je `public, extensions`. Automatické sprístupnenie nových tabuliek je vypnuté.
- **G.8.1, schválené.** Zostáva Vercel Hobby a Supabase Cron. Projekt vyžaduje nulové dodatočné fixné prevádzkové náklady a žiadne nové platené služby. Budúca autorizácia použije HMAC. Zachovať databázovú finalizáciu, outbox, retry a 48 hodín od sprístupnenia ponuky.
- **G.8.2, lokálne.** Po existujúcej autorizácii a pred `claim_notification_outbox` worker kontroluje neprázdne hodnoty bez medzier a riadiacich znakov, základné HTTPS adresy aplikácie a Supabase bez prihlasovacích údajov, cesty, query a fragmentu, formát kľúčov Resend a Supabase (`sb_secret_`), typ a zhodu režimu kľúčov Clerk a prítomnosť tajomstva workera. Pri chybe vracia všeobecnú výnimku bez hodnôt. Klienti Resend a Supabase sa vytvárajú pred rezerváciou. Nepribudli premenné ani zmeny autentifikácie.
- **Overenie.** `node scripts/notification-worker.test.mjs` používa syntetické nastavenia a mocky. G.8.2 overila poradie pred rezerváciou. G.8.3 pridala lokálnu kontrolu povolenej domény a URL projektu na syntetickej konfigurácii. Testy nepotvrdzujú skutočné nastavenia nasadenia ani platnosť a príslušnosť kľúčov u poskytovateľov. Pred nasadením potvrdiť kompatibilitu formátov bez zobrazenia hodnôt.
- **Otvorené.** DEV worker ponechať vypnutý. Izoláciu DEV príjemcov rieši G.8.4. HMAC zostáva otvorené. Zachovať G.9 pre default privileges a samostatnú revíziu minimálnych aplikačných oprávnení vrátane `private.auction_has_bids`.

## G.8.3 – režimy notifikačného workera

Serverová premenná `QRBID_NOTIFICATION_WORKER_MODE` sa vyhodnotí až po kontrole existujúceho tajomstva POST požiadavky. Bez platnej autorizácie endpoint vracia 401 vo všetkých režimoch.

| Hodnota | Správanie |
|---|---|
| `disabled`, chýbajúca, prázdna alebo neznáma hodnota | Vráti `mode=disabled` bez inicializácie klientov, rezervácie a zmeny počtu pokusov. |
| `simulate` | Vytvorí jednu slovenskú správu o syntetickej ponuke cez existujúcu šablónu s doménou `simulation.example.test`. Vráti iba režim a počet simulácií. Nepoužije externé služby ani outbox. |
| `live` | Vyžaduje všetky kontroly nižšie. Nesúlad zastaví spracovanie pred rezerváciou. Platná konfigurácia zachová existujúce spracovanie aj počítadlá. |

Lokálne spustenie cez `node scripts/notification-worker.test.mjs` používa izolované syntetické prostredie. Skutočné kľúče ani nový endpoint netreba. Režimy bez doručovania nemenia čakajúce položky ani databázové lehoty.

### Povinný checklist pred merge do main a nasadením

1. Počas zmrazenia a prebiehajúcej reálnej aukcie nemergovať. Po schválení vlastníkom identifikovať posledný funkčný deployment na rollback a zodpovednú osobu na kontrolu nasadenia.
2. **Pred merge do main** musí vlastník v správnom Vercel projekte pre prostredie **Production** nastaviť `QRBID_NOTIFICATION_WORKER_MODE=live` presne malými písmenami bez medzier. Overiť rozsah a prípadné výnimky. V Preview a Development ponechať premennú nenastavenú alebo `disabled`. Bez potvrdenia zastaviť merge. Nový kód bez premennej vypne doručovanie aj pri platnom tajomstve.
3. Potvrdiť dostupnosť [systémových premenných Vercel](https://vercel.com/docs/environment-variables/system-environment-variables) za behu funkcie. Vyžadujú sa `VERCEL=1`, `VERCEL_ENV=production` a `VERCEL_TARGET_ENV=production`. Neimitovať ich vlastnými premennými. Overiť dôveryhodnosť Preview a oddelenie kľúčov.
4. Potvrdiť presné originy `QRBID_APP_URL=https://getqrbid.com` a `NEXT_PUBLIC_SUPABASE_URL=https://hylkwkpuwkpdvqczlkma.supabase.co` (koncové lomítko je povolené). Ak je skutočná kanonická adresa iná, zastaviť a zosúladiť povolenú adresu po schválení. Overiť aj produkčný cieľ existujúceho Cronu.
5. Bez zverejnenia hodnôt potvrdiť príslušnosť a kompatibilitu kľúčov Clerk (`pk_live_`, `sk_live_`), Supabase (`sb_secret_`), Resend (`re_`) a zhodu `QRBID_WORKER_SECRET` s odosielateľom. Lokálna validácia neoverí platnosť kľúčov u poskytovateľov.
6. Pred merge zopakovať izolované testy, lint, typy a náhľady. Po schválení vytvoriť nový Production deployment s potvrdenými nastaveniami. Nepoužiť starý Preview build s vývojovými hodnotami.
7. Po nasadení v rámci schváleného prevádzkového overenia sledovať najbližší pravidelný beh a agregovaný stav outboxu. Samotné HTTP 200 nestačí. Očakávajú sa počítadlá `claimed`, `sent`, `retry`, `permanentFailure`. Odpoveď `disabled` alebo `simulate`, chyba autorizácie či konfigurácie alebo rastúce oneskorenie vyžadujú zásah. Nezapisovať hlavičky, obsah správ ani tajomstvá.
8. Pri zlyhaní zastaviť nasadenie alebo po schválení obnoviť posledný kompatibilný deployment s platnou autorizáciou. Overiť spracovanie čakajúcich položiek bez ručného prepisovania stavov. Ponechať finalizačný Cron a 48-hodinové lehoty bez zmeny.

Otvorené zostávajú kompatibilita produkčných URL a kľúčov, prevádzkové overenie Preview, HMAC, minimálne aplikačné práva a G.9 pre default privileges.

## G.8.3.1 – korekcie pred commitom

- **R-01.** Prvý matcher už vylučuje API. Druhý vynechá iba cestu `/api/internal/auction-finalization` s voliteľným koncovým lomítkom. Query nemení výber. Rozhoduje normalizovaná cesta. Ostatné API a tRPC zostávajú v Clerk middleware. Samostatná POST autentifikácia ostáva povinná aj pre disabled a simulate.
- **R-02.** Po kontrole neprázdnej hodnoty a viditeľných ASCII znakov sa vyžaduje správny prefix a neprázdny zvyšok kľúča. Pri Resend a Supabase sa nepredpokladá ďalšia interná abeceda. Clerk publishable key kontroluje SDK. Legacy JWT ani vývojové kľúče Clerk sa pre live nepovoľujú.
- **R-03.** Izolované testy cez `node scripts/notification-worker.test.mjs` používajú Next.js matcher z nainštalovanej verzie, skutočný proxy callback, POST handler a aplikačné adaptéry. Mocky zastupujú SDK služieb a odovzdanie do next-intl. Overené sú aj podobné cesty, presmerovanie a volanie ochrany stránok. Bez reálneho HTTP servera sa neoveruje platformové presmerovanie koncového lomítka, produkčné prepisy URL ani správanie samotných poskytovateľov.
- **R-04.** Ďalšie kroky zostávajú otvorené a vyžadujú samostatné schválenie.

| Etapa | Otvorený rozsah |
|---|---|
| G.8.5 | HMAC autorizácia pri zachovaní Supabase Cron |
| G.8.6 | Súbeh, retry a idempotencia |
| G.8.7 | Bezpečný prechod a rollback |
| G.9 | Predvolené databázové oprávnenia (default privileges) |

Samostatne zostáva revízia minimálnych aplikačných oprávnení. Pôvodný zoznam otvorených úloh a odložená Stage E zostávajú v platnosti.

### Otvorené technické úlohy bez implementácie

- **R-05** – preveriť voliteľné `RESEND_BASE_URL` a `RESEND_DEBUG` pred produkčným nasadením.
- **R-06** – zabezpečiť reprodukovateľné náhľady aj na Node.js bez priamej podpory TypeScriptu.
- **R-07** – preveriť stabilitu priameho importu tranzitívnej závislosti `@clerk/shared/keys`.

## G.8.4 a G.8.4.1 – lokálne dokončené 18. 12. 2026

- **Rozhodnutie vlastníka.** Na localhost a DEV sa testuje iba synteticky. DEV worker zostáva vypnutý. Reálne doručovanie cez worker je zakázané na localhost, DEV aj Preview. Production vyžaduje samostatné schválenie konfigurácie a nasadenia podľa checklistu G.8.3 vrátane overenia systémových premenných Preview a oddelenia kľúčov.
- **Režimy.** Po autorizácii chýbajúci, prázdny alebo neznámy režim skončí ako `disabled` bez externých operácií. `simulate` iba lokálne vykreslí existujúcu šablónu so syntetickými údajmi. Ani jeden režim nepristupuje k outboxu či kontaktom. Jediné nájdené odoslanie aukčného e-mailu je vo vetve `live`. Náhľady iba renderujú obsah. Autentifikačné správy Clerk sú samostatné.
- **G.8.4-01.** G.8.4.1 zachováva produkčné kontroly a porovnáva normalizované originy Supabase zo zostavenia a za behu. Chýbajúca runtime URL alebo nezhoda zastaví `live` pred vytvorením klientov. Overený origin dostane priamo jeden klient pre rezerváciu aj zápis úspechu či zlyhania.
- **Dôkazy.** 23/23 izolovaných testov PASS vrátane oboch smerov nesúladu PROD a DEV, chýbajúcej runtime URL a zhodnej konfigurácie s kontrolou presnej URL klienta. Testy modelujú dosadenie pri zostavení. ESLint PASS. TypeScript PASS v izolovanej kópii po `next typegen`. Lokálna cache obsahovala typy odstránenej stránky. Nasadené prostredia ani doručovanie sa netestovali.
- **Prekrytie.** G.12 má lokálne pokrytú ochranu DEV príjemcov. G.13 má pokryté režimy, autorizáciu, izoláciu prostredí a spracovanie syntetickej úlohy. Úplný pôvodný rozsah G.12 a G.13 nie je doložený, preto ich samostatne neuzatvárame. Prevádzkové overenie, súbeh, retry a idempotencia zostávajú otvorené. G.8.5 vyžaduje samostatné schválenie.

## G.8.5.1 – QRBid Worker HMAC v1

Samostatný serverový modul `lib/notifications/worker-hmac.ts` overuje podpis a časovú platnosť. Endpoint naďalej používa pôvodné tajomstvo. HMAC nie je aktivovaný a neexistuje fallback.

### Formát požiadavky

- Iba `POST` na presnú cestu `/api/internal/auction-finalization` bez koncového lomítka a query. Budúci adaptér musí odovzdať celý cieľ vrátane prípadnej query a pôvodné bajty tela. Telo má presne dva bajty `7b 7d` ({}), bez BOM, medzier alebo nového riadka. Nepoužiť parsovanie a opätovnú serializáciu JSON.
- Každá z nasledujúcich hlavičiek je povinná práve raz. Chýbajúce, prázdne alebo zlúčené duplicitné hodnoty neprejdú.

| Hlavička | Hodnota |
|---|---|
| `x-qrbid-worker-timestamp` | Nezáporné celé Unix sekundy UTC v desiatkovej sústave, iba ASCII číslice bez znamienka a úvodných núl okrem samotnej nuly, najviac 9007199254740991. |
| `x-qrbid-worker-request-id` | Nové UUID v4 v tvare 8-4-4-4-12, malé hex znaky, verzia 4, variant 8, 9, a alebo b. |
| `x-qrbid-worker-signature` | Presne `v1=` a 64 malých hex znakov. Po kontrole formátu porovnať 32 bajtov cez `timingSafeEqual`. |

### Podpis pre PostgreSQL

Raz vypočítať čas ako `floor(extract(epoch from clock_timestamp()))::bigint` a vygenerovať UUID v4. Do hlavičiek aj správy použiť rovnaké textové hodnoty. Spojiť šesť polí v uvedenom poradí piatimi LF (bajt 0a), bez CR a bez koncového LF. Syntetický príklad pre testovací čas 1797595200:

```text
v1
POST
/api/internal/auction-finalization
1797595200
11111111-2222-4333-8444-555555555555
{}
```

Správa aj tajomstvo sú UTF-8 bez ďalšieho dekódovania alebo normalizácie. Chýbajúce, prázdne alebo výhradne biele tajomstvo odmietnuť. Pri platnom tajomstve zachovať všetky znaky vrátane okrajových medzier. Tajomstvo sa neposiela ani neloguje. Referenčný výraz pre budúce použitie s pgcrypto:

```sql
'v1=' || encode(hmac(convert_to(message, 'UTF8'), convert_to(secret, 'UTF8'), 'sha256'), 'hex')
```

Nezávislý vektor v `scripts/notification-worker-hmac.test.mjs` používa uvedenú správu a syntetický kľúč. Očakávaný podpis bol vypočítaný cez Python hmac.digest. Kompatibilita so skutočným PostgreSQL odosielateľom zatiaľ nebola testovaná.

### Časová platnosť a opakované požiadavky

Server používa celé sekundy zaokrúhlené nadol. Platí `now - 300 <= timestamp <= now + 30` vrátane oboch hraníc. Čas poskytuje server, nikdy odosielateľ ako náhradu serverových hodín. V rámci okna môže rovnaký podpis prejsť opakovane.

**Povinná nasledujúca etapa pred aktiváciou** musí po overení podpisu a pred spracovaním atómovo zaevidovať podpísané UUID v PostgreSQL a odmietnuť duplicity aj pri súbehu. Evidenciu uchovať aspoň do uplynutia platnosti požiadavky. Zostáva integrácia odosielateľa a endpointu, správa a rotácia tajomstva a schválený prechod bez fallbacku.

Lokálne prešlo 13/13 HMAC testov a 23/23 pôvodných worker testov, ESLint a TypeScript s čerstvými typmi trás v izolovanej kópii.

## G.8.5.2 – Izolované podpisovanie v PostgreSQL

Migrácia `20261218120000_feature29_worker_hmac_v1.sql` pridáva iba `private.sign_worker_hmac_v1(text, bigint, uuid)`. Prvý argument je kľúč od interného volajúceho. Predvolené argumenty generujú Unix sekundy a UUID v4 raz na volanie. Explicitné hodnoty umožňujú reprodukovať vektor G.8.5.1. Výsledný riadok obsahuje `worker_timestamp`, `request_id` a `signature`. Pri neplatných hodnotách funkcia nevráti riadok. Budúci odosielateľ musí použiť presne vrátené hodnoty a pri chýbajúcom riadku zastaviť odoslanie.

Funkcia má SECURITY INVOKER, prázdny search_path a odobraté EXECUTE pre PUBLIC, anon, authenticated a service_role. Migrácia vyžaduje, aby extensions.hmac(bytea,bytea,text) patrila pgcrypto. Pôvodné migrácie túto podmienku nezaručujú. Pri nesúlade sa migrácia zastaví. Rozšírenia ani ich práva neupravuje.

### Lokálne overenie

V čistej izolovanej UTF-8 databáze PostgreSQL 17 s dostupným pgcrypto a bez existujúcich aplikačných rolí spusti ako vlastník v jednej relácii psql z koreňa projektu. Použi výhradne lokálnu testovaciu databázu s právom vytvoriť roly a rozšírenie.

```sql
\set ON_ERROR_STOP on
begin;
create role anon;
create role authenticated;
create role service_role;
create schema private;
create schema extensions;
alter default privileges grant execute on functions to anon, authenticated, service_role;
create extension pgcrypto with schema extensions;
\i supabase/migrations/20261218120000_feature29_worker_hmac_v1.sql
\i supabase/tests/feature29_worker_hmac_v1_test.sql
rollback;
```

Prakticky overené v pamäti cez PGlite 0.4.3 (PostgreSQL 17.5, pgcrypto 1.3 v extensions). SQL test prešiel vrátane UTF-8 kľúča s medzerami. Pri priamom porovnaní s Node.js sa zhodovalo všetkých 32 bajtov referenčného aj dynamického podpisu. Oba prijal verifyWorkerHmac. Všetky tri testovacie roly dostali pri volaní chybu 42501 aj s USAGE na private. Presun pgcrypto do public v testovacej databáze viedol k očakávanému odmietnutiu migrácie.

DEV a PROD neoverené. Bez napojenia na Vault, Cron, pg_net alebo endpoint. Pred aktiváciou zostáva evidencia UUID, rozhodnutie o správe kľúča a integrácia vrátane ochrany pred logovaním parametrov. Reálny kľúč nevkladať do SQL textu.

## G.8.5.3 – Atómová evidencia použitých UUID

Migrácia `20261218130000_feature29_worker_replay.sql` ukladá v `private.worker_requests` iba UUID v4 (primárny kľúč), čas prijatia podľa databázy a expiráciu presne o 24 hodín. To pokrýva celé okno HMAC v1 aj pri predstihu 30 sekúnd. Záznam sa pri konflikte nemení. RLS je zapnuté bez klientskych politík. PUBLIC, anon, authenticated a service_role nemajú priame práva na tabuľku. Vlastník môže spustiť `select private.cleanup_worker_requests();` na zmazanie expirovaných riadkov. Funkcia vráti počet zmazaných riadkov. Bez spustenia čistenia údaje zostanú uložené aj dlhšie. Plánovanie zostáva otvorené.

### Zmluva pre budúci worker

1. Overiť HMAC v1 vrátane kanonického formátu a časového okna. RPC samotné neoveruje podpis.
2. Cez serverový klient service_role zavolať `public.consume_worker_request(p_request_id text, p_seconds bigint)` s overeným UUID a podpísanými Unix sekundami. Data API už exponuje public. SECURITY DEFINER umožňuje úzky zápis bez sprístupnenia private. Funkcia má prázdny search_path, kontroluje UUID a okno podľa databázy. INSERT ON CONFLICT DO NOTHING rozhoduje o prijatí bez predchádzajúceho čítania. Po čakaní na zámok sa pri úspešnom vložení znovu kontroluje expirácia.
3. Outbox spracovať iba po potvrdení samostatnej transakcie RPC bez chyby s výsledkom presne true. False znamená duplicitu. Neplatné alebo expirované vstupy vyvolajú chybu. Pri chybe, výpadku, neurčitom výsledku alebo timeoute zastaviť spracovanie bez fallbacku. Pri ďalšom pokuse použiť nový podpísaný request. Idempotencia outboxu zostáva potrebná.

### Lokálny test

V izolovanom prostredí G.8.5.2 spustiť po oboch migráciách ako vlastník s prázdnou evidenciou `supabase/tests/feature29_worker_replay_test.sql`. Test používa vlastné BEGIN a ROLLBACK, preto migrácie v dočasnej databáze najprv potvrdiť. Prešlo na PGlite PostgreSQL 17.5 aj natívnom PostgreSQL 19 z lokálneho balíka embedded-postgres beta vrátane SQL testu podpisovania. Prešlo 13/13 HMAC a 23/23 worker testov. Päť starších testov Feature 15 a 19 sa zastavilo na chýbajúcom pgTAP plan(integer). Ich výsledky sú neoverené.

Súbeh bol overený na natívnom PostgreSQL cez dve nezávislé spojenia. Reprodukcia v dvoch lokálnych reláciách psql v jednorazovej databáze po potvrdení migrácií:

- V B zistiť PID cez `select pg_backend_pid();`. V oboch reláciách použiť `set role service_role;`.
- V A spustiť `begin;` a potom v A aj B rovnaký príkaz s čerstvým UUID. A vráti true, B čaká.

```sql
select public.consume_worker_request('11111111-2222-4333-8444-555555555555',
  floor(extract(epoch from clock_timestamp()))::bigint);
```

- V A potvrdiť blokovanie cez `select pg_backend_pid() = any(pg_blocking_pids(PID_B));` po dosadení PID. Po COMMIT v A vráti B false. Po zopakovaní s novým UUID a ROLLBACK v A vráti B true. V oboch prípadoch ostane jeden riadok.
- Pri treťom UUID použiť v B čas o 299 sekúnd starší. Po potvrdení blokovania počkať aspoň dve sekundy a v A vykonať ROLLBACK. B skončí chybou 22023 a UUID nezostane uložené.

Hostované práva, Data API a integrácia s endpointom zostávajú neoverené. Bez aktivácie HMAC a bez zmeny Cronu.
