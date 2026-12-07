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

  return (
    <div className='min-h-screen bg-[#060b14] text-slate-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-200'>
      <header className='sticky top-0 z-30 bg-[#060b14]/90 backdrop-blur-md border-b border-slate-800/80'>
      <div className='max-w-5xl mx-auto px-6 py-4 flex items-center justify-between'>
        <div className='flex items-center gap-3'>
          <div className='w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-slate-950 font-black text-lg'>
            €/$
          </div>
          <div>
            <h1 className='text-xl font-bold tracking-tight text-white leading-none'>
              ValuuttaVahti
            </h1>
            <span className='text-[10px] font-semibold tracking-widest uppercase text-emerald-400'>
              Reaaliaikainen valuuttamuunnin
            </span>
          </div>
        </div>
        {ratesData?.date && (
          <div className='text-xs text-slate-400 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-full'>
            EKP kurssipäivä: <span className='text-slate-200 font-medium'>{ratesData.data}</span>
          </div>
        )}
      </div>
      </header>
      <main className='max-w-5xl mx-auto px-6 py-8 space-y-8'>
        <section className='relative rounded-3xl border border-slate-800/90 bg-gradient-to-b from-[#0d1522] to-[#090e18] p-6 sm:p-10 shadow-2xl'>
          <div className='mb-6'>
            <h2 className='text-2xl sm:text-3xl font-extrabold text-white mb-2'>
              Muunna valuuttoja{' '}
              <span className='bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent'>
                ajantasaisilla kursseilla
              </span>
            </h2>
            <p className='text-sm text-slate-400'>
              Syötä summa ja valitse valuutat. Tiedot haetaan suoraan Euroopan keskuspankin tiedoista.
            </p>
          </div>
        </section>
      </main>

    </div>
}


