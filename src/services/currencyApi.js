// Viten kehityspalvelimen proxy-polku, joka ohjaa pyynnöt Frankfurter API:lle
// (Euroopan keskuspankin valuuttakurssit, ei vaadi API-avainta)
const BASE_URL = import.meta.env.DEV ? '/frankfurter' : 'https://api.frankfurter.dev/v1';

// Hakee ajantasaiset valuuttakurssit valitulle lähtövaluutalle
export const getLatestRates = async (base = 'EUR') => {
  // Lähettää asynkronisen HTTP GET -pyynnön rajapintaan
  const response = await fetch(`${BASE_URL}/latest?from=${base}`);

  // Heittää virheen, jos HTTP-vastaus ei ole onnistunut
  if (!response.ok) throw new Error('Valuuttakurssien haku epäonnistui');

  // Jäsentää ja palauttaa vastauksen JSON-muodossa
  return response.json();
};

// Hakee viimeisen 10 päivän kurssihistorian kahden valuutan välillä
export const getHistoricalRates = async (base = 'EUR', target = 'USD') => {
  // Jos lähtö- ja kohdevaluutta ovat samat, historiaa ei tarvitse hakea
  if (base === target) return [];

  // Laskee aikavälin: 10 päivää taaksepäin tähän päivään
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - 10);

  // Muotoilee päivämäärän muotoon YYYY-MM-DD, jota rajapinta edellyttää
  const formatDate = (date) => date.toISOString().split('T')[0];

  // Hakee kurssit aikaväliltä valitulle valuuttaparille
  const response = await fetch(
    `${BASE_URL}/${formatDate(startDate)}..${formatDate(endDate)}?from=${base}&to=${target}`
  );
  if (!response.ok) throw new Error('Historiatietojen haku epäonnistui');

  const data = await response.json();

  // Muuttaa API:n palauttaman päivämääräobjektin siistiksi taulukoksi pylväsdiagrammia varten
  return Object.entries(data.rates).map(([date, rates]) => ({
    date,
    rate: rates[target],
  }));
};