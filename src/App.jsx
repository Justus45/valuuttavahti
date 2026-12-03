import { useState, useEffect, useMemo } from 'react';
import { getLatestRates, getHistoricalRates } from './services/currencyApi';

const CURRENCY_NAMES = {
  EUR: 'Euro',
  USD: 'Yhdysvaltain dollari',
  GBP: 'Englannin punta',
  SEK: 'Ruotsin kruunu',
  NOK: 'Norjan kruunu',
  CHF: 'Sveitsin frangi',
  JPY: 'Japanin jeni',
  CAD: 'Kanadan dollari',
  AUD: 'Australian dollari',
  PLN: 'Puolan zloty',
};

//Pikavalinnat suosituimmille valuutoille
const POPULAR_TARGETS = ['USD', 'GBP', 'SEK', 'NOK', 'CHF', 'JPY'];

export default function App() {
  //Muunnettava rahamäärä sekä lähtö -ja kohdevaluutta
  const [amout, setAmout] = useState('100');
  const [fromCurrency, setFromCurrency] = useState('EUR');
  const [toCurrency, setToCurrency] = useState('USD');

  //APISTA haetut kurssit, kurssihistoria, lataustila ja mahdollinen virheilmoitus.
  const [ratesData, setRatesData] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Tallennetut muunnokset ladataan alussa selaimen localstoragesta.
  const [savedConversions, setSavedConversions] = useState(() => {
    try {
      const saved = localStorage.getItem('valuuttavahti_saved');
      return saved ? JSON.parse(saved): [];
    } catch {
      return [];
    }
  });
}


