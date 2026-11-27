# Classic Design – weboldal

Egyedi lépcsők, beltéri ajtók, konyha- és nappali bútorok, stílusbútorok és belsőépítészet. Statikus HTML/CSS/JS oldal, build lépés nélkül.

- `index.html` és a többi `.html` fájl: az oldalak
- `css/`, `js/`, `fonts/`: stílus, szkriptek, helyben tárolt betűtípusok
- `img/`: a képek három méretben (`-s` 480 px, `-m` 800 px, `-l` 1600 px)
- `kuldes.php`: a kapcsolati űrlap feldolgozása PHP-s tárhelyen. GitHub Pages-en az űrlap helyette a látogató levelezőprogramját nyitja meg.
- `.htaccess`: a régi `.php` címek átirányítása Apache tárhelyen
- `js/motion.js`: görgetéshez kötött animációk (beúszó címek és képek, parallaxis, oldalra lapozó „A megrendelés menete” szekció). Ha a látogató a rendszerében kikapcsolta az animációkat, az oldal animáció nélkül jelenik meg.

A „megrendelés menete” 1–7. lépésének képei az Unsplash ingyenesen felhasználható fotói (`img/folyamat/`), a 8. kép saját munka.
