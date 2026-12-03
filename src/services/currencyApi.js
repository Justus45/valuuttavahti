//API perusosoite: Euroopan keskuspankin valuuttakurssi, ei vaadi API-avainta.
const BASE_URL = 'https://api.frankfurter.app';

// Hakee ajantasaiset valuuttakurssit valitulle lähtövaluutalle.
export const getLatestRates = async (base = 'EUR') => {
    // asynkronisen HTTP get-pyyntö lähetys rajapintaan.
    const response = await fetch(`${BASE_URL}/latest?from=${base}`);
    //Antaa virheen, HTTP-vastaus ei onnistu.
    if (!response.ok) throw new Error('Valuuttakurssien haku epäonnistui');
    return response.json(); //Vastaus json muotoon.
};

// Hakee viimeisen 10 päivän kurssihistorian kahden valuutan välillä
export const getHistoricalRates = async (base = 'EUR', target = 'USD') => {
    // Jos lähtö, sekä kohdevaluutta ovat samat historiaa ei haeta.
    if (base === target) return [];

    //Laskee aikavälin: 10 päivää taaksepäin tähän päivään
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - 10);

    // Muotoilee päivämäärän muotoon vuosi-kuukausi-päivä, jota API edellyttää.
    const formatDate = (date) => date.toISOString().split('T')[0];
    // Hakee kurssit aikaväliltä valitulle valuuttaparille
    const response = await fetch(
        `${BASE_URL}/${formatDate(startDate)}..${formatDate(endDate)}?from=${base}&to=${target}`
    );
    if (!response.ok) throw new Error('Historiatietojen haku epäonnistui');

    const data = await response.json();

    // Muuttaa API:n palauttaman päivämäärä objektin siistiksi taulukoksi pylväsdiagrammia varten
    return Object.entries(data.rates).map(([date, rates]) => ({
        date,
        rate: rates[target],
    }));

}