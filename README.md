Reactilla toteutettu verkkosovellus, jonka avulla käyttäjä voi muuntaa valuuttoja ajantasaisilla Euroopan keskuspankin (EKP) kursseilla, tarkastella kurssihistoriaa sekä tallentaa omia muunnoksiaan.

Käytetyt frontend-ratkaisut:
Sovellus rakennettu reactilla (vite). Ja tyyli on tehty tailwindia käyttäen. Käyttöliittymän tilanhallinnassa ja laskentojen optimoinnissa on käytetty Reactin hookeja (useState, useEffect, useMemo). Lisäksi tehdyt ja tallennetut muunnokset säilytetään selaimen paikallisessa muistissa, jotta ne pysyvät tallella sivun päivittämisen jälkeen.

Miten käyttäjä on vuorovaikutuksessa sovelluksen kanssa:
Käyttäjä syöttää muunnettavan rahamäärän ja valitsee lähtö sekä kohdevaluutan alasvetovalikoista, jolloin loppusumma päivittyy reaaliaikaisesti. Valuutat voi vaihtaa päittäin yhdellä painikkeella ja suosituimpia valuuttakursseja voi klikata suoraan kohteeksi pikavalintakorteista. Käyttäjä näkee myös viimeisimpien pankkipäivien kurssikehityksen pylväsdiagrammina sekä voi tallentaa muunnoksia omalle listalleen ja poistaa niitä tarvittaessa.

Linkittyminen kurssin oppimistavoitteisiin:
server-arkkitehtuuri ja HTTP-protokolla: Sovellus toimii selaimessa client-sovelluksena, joka hakee ajantasaiset ja historialliset kurssitiedot ulkoiselta palvelimelta (Frankfurter API) HTTP GET -pyynnöillä ja muuttaa tiedot JSON-muotoiseksi vastaukseksi.
LINKKI APIIN: https://frankfurter.dev/

Interaktiiviset ja responsiiviset verkkosivut: Käyttöliittymä on toteutettu responsiiviseksi. Tailwind CSS:n syötteisiin, valintoihin sekä painikkeisiin reagoidaan välittömästi näkymässä.
Sovelluksen rakenne on jaettu selkeisiin kokonaisuuksiin, tiedonhaku on eriytetty omaan palvelumoduuliinsa (currencyApi.js) ja johdetut arvot, kuten vaihtokurssi ja muunnettu summa on laskettu useMemo-hookilla.

Ulkoisen rajapinnan (Frankfurter API) kutsumisessa on käytetty asynkronista JavaScriptiä (async/await ja fetch) sekä virhe ja lataustilojen käsittelyä.

Kuva:
<img width="1892" height="898" alt="Näyttökuva 2026-12-09 160924" src="https://github.com/user-attachments/assets/17c7e389-1dba-4217-87e2-d0c6b618c32a" />
