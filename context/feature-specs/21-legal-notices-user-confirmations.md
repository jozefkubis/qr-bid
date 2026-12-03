# Feature 21 – Legal Notices & User Confirmations

**Stav:** Aktívne prijatie a jeho evidencia sú schválené podľa LEGAL-011. Technické riešenie a ostatné navrhnuté potvrdenia čakajú na schválenie implementácie.

Vychádza z [právnych rozhodnutí](../legal-decisions.md), [Feature 20](20-legal-information-pages.md) a zachováva [Feature 15](15-auction-finalization-qrbid.md), [Feature 18](18-bidder-labels-qrbid.md) a [Feature 19](19-auction-cancellation-qrbid.md).

## Upozornenia a potvrdenia

| Krok | Návrh zobrazenia a interakcie | Evidencia a hranice |
| --- | --- | --- |
| Registrácia | Aktívne prijatie Podmienok používania s odkazom pred dokončením registrácie. Samostatný informačný odkaz na ochranu osobných údajov. Navrhnúť potvrdenie veku 18+ bez zberu dátumu narodenia. | Overiť podporu v existujúcom Clerk SignUp vrátane sociálnej registrácie. Evidovať aktívne prijatú verziu podmienok podľa LEGAL-011. |
| Vytvorenie aukcie | Nezaškrtnuté potvrdenie súkromného predaja. Pri formulári stručne pripomenúť oprávnenie predať a zverejniť fotky, pravdivý opis a známe vady. Odkázať na pravidlá a zakázané predmety. | Potvrdenie vynútiť aj na serveri. Potrebu evidencie jeho znenia a rozsah väzby na aukciu schváliť pred implementáciou. Bez povinnej kategórie. |
| Potvrdenie prihodenia | Použiť existujúci dialóg so sumou a aktívnym potvrdením. Krátko vysvetliť nezáväznosť a zachovanie zaznamenanej ponuky bez samostatného odvolania. | Využiť existujúci záznam bidu a idempotenciu. Zachovať serverovú validáciu a pseudonymizovanú históriu vrátane vlastného avatara. |
| Predčasné zrušenie | Existujúci dialóg s aktívnym potvrdením a povinným pravdivým verejným dôvodom. Pripomenúť nevratnosť, zachovanie histórie, absenciu víťaza a vynechanie osobných údajov z dôvodu. | Zachovať 500-znakový limit, existujúci čas a dôvod zrušenia. Zrušenie nezakladá finalizáciu. |
| Ukončenie aukcie | Informačný stav po pevnom termíne. Pripomenúť, že skončilo prihadzovanie a najvyššia ponuka automaticky nezakladá nárok na kúpu. | Bez potvrdenia a bez zmeny výberu kandidátov. Verejný stav bez mien, kontaktov a poradia kandidátov. |
| Výsledková výzva | Informačný text pri vlastnej sume, presnom termíne a akciách. Lehota je 48 hodín od vydania výzvy v platforme podľa databázového času, nezávisle od doručenia e-mailu. | Použiť databázový termín. Zachovať jednu aktívnu výzvu a existujúce spracovanie expirácie. |
| Potvrdenie záujmu | Pred existujúcou aktívnou akciou uviesť, že obom stranám sprístupní meno a overený e-mail, umožní priamy kontakt a automaticky nezakladá zmluvu ani predaj. | Zachovať výsledkovú udalosť a chránené kontakty iba pre oprávnenú dvojicu. Žiadny súhlas s GDPR. |
| Odmietnutie záujmu | Existujúca aktívna akcia. Krátky text vysvetlí odmietnutie bez dôvodu a sankcie pred potvrdením. | Zachovať uzavretie výzvy a postup k ďalšiemu kandidátovi. |
| Ukončenie rokovania | Pri potvrdenom výsledku informovať, že rokovanie možno ukončiť a záujemca by mal informovať predávajúceho s dôvodom. Pred existujúcou akciou vlastníka **Pokračovať ďalším záujemcom** vysvetliť ukončenie prístupu ku kontaktom. | Aktívna akcia vlastníka zostáva jediným existujúcim prechodom po odstúpení záujemcu. Bez nového formulára či povinného poľa. Samostatné odmietnutie výsledku predávajúcim patrí do Feature 25. |
| Dokončenie predaja | Pri existujúcej aktívnej akcii vlastníka uviesť, že označuje predaj uskutočnený mimo QRBid. | Zachovať samostatnú evidenciu dokončenia po potvrdení záujmu a existujúce oprávnenie vlastníka. |
| E-mailové notifikácie | Lokalizovaný informačný text podľa existujúcej udalosti. Výzva obsahuje presný termín, výsledková správa vedie do chránenej časti. Správa o dokončení vysvetľuje evidovaný stav. | Zachovať príjemcov, jazyk s EN fallbackom, opakovanie a termín. Nevkladať vzájomné kontakty do správ. Zrušenie zostáva informačným stavom v aplikácii podľa Feature 19. |

## Otvorené overenie e-mailových adries

Overiť, či nastavenia Clerk vyžadujú overenú e-mailovú adresu pred vytvorením aukcie a prihodením pri všetkých podporovaných spôsoboch registrácie vrátane sociálnej registrácie. Existujúce akcie overujú reláciu a profil. Potrebu samostatnej serverovej kontroly posúdiť po overení konfigurácie. Potvrdenie veku 18+ a súkromného predaja zostáva v rozsahu Feature 21.

## Evidencia a implementačný plán

1. Zmapovať existujúce komponenty, serverové akcie a e-mailové šablóny. Použiť pojmy a schválené odkazy Feature 20. Spracovať krátke rovnocenné texty v SK a EN s Terra komponentmi a čitateľnosťou na mobile.
2. Navrhnúť registračné potvrdenie previazané so serverom overenou identitou. Pre evidenciu podmienok navrhnúť uchovanie identifikátor účtu, verziu dokumentu a serverový čas prijatia. Overiť varianty registrácie, opakovanie požiadavky, existujúce účty, zmenu verzie, prístup a retenciu záznamu. Doplňujúce údaje zbierať iba pri preukázanej potrebe.
3. Informovanie o súkromí má vlastný odkaz a informačný text. Prijatie podmienok vyjadruje prijatie pravidiel služby. Univerzálny povinný súhlas so spracúvaním údajov sa nepoužije. Doménové akcie používajú existujúcu evidenciu. Schválená cieľová lehota evidencie prijatia podmienok je počas existencie účtu a 3 roky po jeho zrušení podľa [Feature 24](24-data-retention-cleanup.md). Účel a retenciu prípadných ďalších záznamov treba samostatne posúdiť.
4. Zapracovať texty a potvrdenia po krokoch a overiť existujúce stavy, mutácie a e-maily. Samostatne schváliť presné právne znenie a techniku evidencie pred implementáciou.

Pri podstatnej zmene podmienok používateľov vopred informovať a podľa potreby vyžiadať opätovné aktívne prijatie. Uchovávať historické verzie a záznamy o prijatí bez zbytočného zberu IP adries alebo údajov o zariadeniach. Navrhnúť zachovanie prístupu k uplatňovaniu práv a správe existujúcich záležitostí aj pri obmedzení nových aukcií a ponúk.

## Akceptačné kritériá

- Všetky uvedené kroky majú krátke SK a EN texty. Pri 320 px sú suma, termín, následok a rozhodovacie akcie dostupné aj klávesnicou, s čitateľným fokusom a zrozumiteľnými chybami.
- Povinné potvrdenia sú predvolene prázdne. Registrácia bez aktívneho prijatia platnej verzie neprejde ani alternatívnou registračnou cestou. Opakovanie zápisu nevytvára duplicitné prijatie. Informovanie o súkromí sa zobrazuje samostatne.
- Regresná kontrola s dvoma účtami a odhláseným návštevníkom potvrdí pseudonymizovanú verejnú históriu, vlastný avatar, zachovanie histórie pri zrušení a prístup ku kontaktom iba po potvrdení pre aktuálnu oprávnenú dvojicu. Po evidovanom odstúpení bývalá dvojica stratí prístup.
- Odmietnutie pred potvrdením funguje bez dôvodu a sankcie, expirácia a e-mailové opakovania nemenia lehotu a dokončenie predaja ostáva samostatnou akciou vlastníka. Výsledkový e-mail a aplikácia uvádzajú rovnaký termín a odkaz vedie do správnej chránenej časti.
