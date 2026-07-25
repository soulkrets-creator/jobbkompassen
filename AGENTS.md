# Projektregler för Jobbkompassen

- Webbplatsen ska vara en enda statisk sida: `index.html`.
- Innehållet ska bara handla om jobbflöden och utbildningar.
- All text i gränssnitt och exempeldata ska vara på svenska.
- Inga personuppgifter eller känsliga handlingar får läggas in.
- Inga externa analysverktyg, cookies, webblagring, databaser, PHP-filer eller onödiga beroenden.
- `noindex` ska finnas i `index.html` och `robots.txt` ska blockera indexering.
- RSS ska hämtas direkt i webbläsaren och falla tillbaka till tydliga länkar om hämtning blockeras.
- Sidan ska fungera även när RSS inte kan hämtas.
- Alla externa länkar ska öppnas i ny flik med `noopener noreferrer`.
- Nya utbildningar och RSS-adresser redigeras i `assets/js/content.js`.