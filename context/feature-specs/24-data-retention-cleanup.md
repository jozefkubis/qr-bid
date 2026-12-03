# Feature 24 – Data Retention & Cleanup

**Stav:** Schválené cieľové lehoty. Technický návrh, implementácia automatického čistenia a overenie konfigurácie poskytovateľov sú otvorené.

Vychádza z [GDPR-002](../legal-decisions.md#gdpr-002--uchovávanie-údajov) a nadväzuje na [Feature 22](22-reporting-moderation.md) a [Feature 23](23-privacy-account-management.md).

| Údaj alebo dostupnosť | Schválená lehota |
| --- | --- |
| Používateľský účet | Počas jeho existencie |
| Verejná dostupnosť ukončenej aukcie | 90 dní |
| Dostupnosť aukcie oprávneným účastníkom | 365 dní |
| História cenových ponúk | 365 dní od ukončenia aukcie |
| Fotografie predmetov | Najviac 365 dní od ukončenia aukcie |
| Bežné technické záznamy | 30 dní |
| Bezpečnostné záznamy | 90 dní |
| Nahlásenia obsahu | 365 dní od vybavenia |
| História moderovania | 365 dní od zásahu |
| Komunikácia s podporou | 365 dní od vybavenia |
| Záznamy o vybavení GDPR žiadostí | 3 roky od vybavenia |
| Evidencia prijatia podmienok | Počas existencie účtu a 3 roky po jeho zrušení |
| Technické zálohy | Podľa overenej konfigurácie poskytovateľov |

Po 90 dňoch sa musí obmedziť verejný prístup k detailu ukončenej aukcie aj k jej fotografiám cez už vydané priame URL. Starý QR kód zobrazí informáciu o nedostupnosti aukcie. Skončenie verejnej dostupnosti a fyzické odstránenie údajov sú samostatné kroky. Výnimka z vymazávania vyžaduje konkrétny oprávnený dôvod, obmedzený prístup a primeranú dobu uchovávania.

## Stav a otvorené overenia

- Repozitár používa verejný Storage bucket `auction-photos` a priame verejné URL. Časová hranica verejného detailu a fotografií zatiaľ chýba. Samotné skrytie detailu v aplikácii priame URL nezneprístupní.
- Pri technickom návrhu zosúladiť uplatnenie lehôt na ukončené a zrušené aukcie, prístup oprávnených účastníkov, vymazanie účtu a prípady oprávneného ďalšieho uchovávania.
- Overiť skutočné lehoty technických záznamov, umiestnenie údajov a záloh a konfiguráciu poskytovateľov. Pred implementáciou treba určiť vykonanie a overenie automatického čistenia vrátane súborov v Storage.
