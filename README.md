# Jobbkompassen

Jobbkompassen är en statisk portal för aktuella jobbflöden och utbildningslänkar.

## Lokal testning

Öppna inte sidan genom att dubbelklicka på `index.html`. Starta i stället en lokal testserver:

```txt
python -m http.server 8000
```

Öppna sedan `http://localhost:8000/rss-test.html` och därefter `http://localhost:8000/`.

## RSS

`rss-test.html` testar ett enda precist Indeed-flöde och visar diagnostik för Feed.mikle-skriptet. `index.html` visar två RSS-widgetar med Feed.mikle/FeedWind-skriptet.

Om widgeten visar att innehåll saknas beror det på att Feed.mikle eller Indeed inte returnerar poster för flödet. Då fungerar de direkta Indeed-söklänkarna som reserv.

## Integritet

Webbplatsen använder ingen PHP, databas, webblagring, cookies eller användarkonton. Inga personuppgifter ska läggas in.
