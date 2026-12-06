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
  useEffect(() => {
    localStorage.setItem('valuuttavahti_saved', JSON.stringify(savedConversions));
  }, [savedConversions]);

  // Haetaan ajantasaiset kurssit aina kun lähtövaluutta vaihtuu
  useEffect(() => {
    let isMounted = true;
    const fetchRates = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getLatestRates(fromCurrency);
        if (isMounted) {
          setRatesData(data);
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchRates();
    return () => { isMounted = false; };
  }, [fromCurrency]);

  // Haetaan kurssihistoria aina kun valuuttapari muuttuu
  useEffect(() => {
    let isMounted = true;
    const fetchHistory = async () => {
      try {
        const histData = await getHistoricalRates(fromCurrency, toCurrency);
        if (isMounted) setHistory(histData);
      } catch {
        if (isMounted)setHistory([]);
      }
    };
    fetchHistory();
    return () => { isMounted = false; };
  }, [fromCurrency, toCurrency]);

  const availableCurrencies = useMemo(() => {
    if (!ratesData) return Object.keys(CURRENCY_NAMES);
    return [ratesData.base, ...Object.keys(ratesData.rates)].sort();
  }, [ratesData]);

  const convertedAmount = useMemo(() => {
    const num = parseFloat(amout);
    if (isNaN(num) || !currentRate) return '0.00';
    return (num * currentRate).toFixed(2);
  }, [amout, currentRate]);

  const handleSwap = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency)
  };

  const handleSaveConversion = () => {
    if (!currentRate || !amout || parseFloat(amout) <= 0) return;
    const newItem = {
      id: Date.now(),
      amout: parseFloat(amout),
      from: fromCurrency,
      to: toCurrency,
      result: convertedAmount,
      rate: currentRate,
      date: new Date().toLocaleDateString('fi-FI'),
    };
    setSavedConversions((prev) => [newItem, ...prev.slice(0, 7)]);
  };
  const removeSaved = (id) => {
    setSavedConversions((prev) => prev.filter((item) => item.id !== id));
  };
  // Laskee skaalauksen pylväsdiagrammille
  const minHistRate = history.length ? Math.min(...history.map((h) => h.rate)) : 0;
  const maxHistRate = history.length ? Math.max(...history.map((h) => h.rate)) : 1;
}


