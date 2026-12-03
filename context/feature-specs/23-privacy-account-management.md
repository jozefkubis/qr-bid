# Feature 23 – Privacy & Account Management

**Stav:** Schválené produktové rozhodnutie. Implementácia a produkčné overenie sú pred nami.

Vychádza z [GDPR-003 a GDPR-007](../legal-decisions.md#gdpr-003--vymazanie-účtu).

## Schválený rozsah

- Používateľ iniciuje samostatné vymazanie účtu prostredníctvom Clerk.
- QRBid overí podpis webhooku `user.deleted` pred spracovaním. Spracovanie musí byť idempotentné a obnoviteľné po zlyhaní vrátane čiastočne vykonaného čistenia. [Dokumentácia Clerk k doručovaniu udalostí](https://clerk.com/docs/guides/development/webhooks/overview)
- Súvisiace údaje v Supabase a Storage sa odstránia alebo oprávnene anonymizujú. Spracovanie musí bezpečne riešiť aktívne aukcie a rozpracované rokovania a zachovať integritu histórie ostatných používateľov.
- Ostatné GDPR žiadosti sa v MVP vybavujú manuálne cez privacy@getqrbid.com.

## Predbežná kontrola repozitára

- Hlavička používa Clerk `UserButton`. Profil v Supabase sa zakladá a synchronizuje cez `lib/supabase/profiles.ts` z overenej relácie a údajov Clerk. V repozitári sa nenašiel endpoint Clerk webhooku ani spracovanie `user.deleted`. Nastavenie samostatného vymazania a webhookov v hostovanom Clerk zostáva na overenie.
- Migrácie evidujú väzby `ON DELETE RESTRICT` z aukcií, ponúk, výsledkových kandidátov, udalostí a e-mailového outboxu na profil. Priame vymazanie referencovaného profilu preto databáza zablokuje. Fotometadáta majú kaskádovú väzbu na aukciu, kým súbory sa odstraňujú cez samostatné Storage operácie.
- Výsledkové kontakty a odosielanie notifikácií načítavajú aktuálne údaje z Clerk. Pri strate Clerk identity treba preveriť dopad na protistranu, výsledkové stavy a čakajúce notifikácie.

## Kontrola pred implementáciou a produkčným sprístupnením

Pred implementáciou preveriť Clerk dashboard, existujúce webhooky a správanie po vymazaní účtu v testovacom prostredí. Zmapovať aktuálne databázové väzby, súbory v Storage, dostupnosť verejných fotografií, relácie a platnosť tokenov, výsledkové stavy, kontakty a outbox. Pre jednotlivé stavy dohodnúť, ktoré údaje možno vymazať, anonymizovať alebo oprávnene ponechať a ako sa zachová prístup a história protistrany. Retenciu zosúladiť s GDPR-002 a budúcou Feature 24.

Samostatné mazanie musí zostať v produkcii vypnuté, kým sa end-to-end overí celý životný cyklus. Overenie má pokryť používateľa bez väzieb, vlastníka aktívnej aukcie, prihadzujúceho, účastníka rozpracovaného rokovania a spracovanie zopakovanej udalosti, chybného podpisu a zlyhania čistenia medzi databázou a Storage.
