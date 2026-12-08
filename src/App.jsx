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

  const currentRate = useMemo(() => {
    if (fromCurrency === toCurrency) return 1;
    if (!ratesData || !ratesData.rates[toCurrency]) return null;
    return ratesData.rates[toCurrency];
  }, [ratesData, fromCurrency, toCurrency]);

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
            EKP kurssipäivä: <span className='text-slate-200 font-medium'>{ratesData.date}</span>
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
          {error && (
            <div className='mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm'>
              Virhe: {error}
            </div>
          )}
          <div className='grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-end'>
            <div className='space-y-2'>
              <label className='block text-xs font-medium text-slate-400 uppercase tracking-wider'>
                Muunnettava summa
              </label>
              <div className='flex bg-[#060911] border border-slate-700/80 focus-within:border-emerald-500 rounded-2xl overflow-hidden transition'>
                <input 
                  type="text"
                  min="0"
                  step="any"
                  value={amout}
                  onChange={(e) => setAmout(e.target.value)} 
                  className='w-full bg-transparent px-4 py-3.5 text-xl font-bold text-white focus:outline-none'
                  placeholder='0.00'
                />
                <select
                  value={fromCurrency}
                  onChange={(e) => setFromCurrency(e.target.value)}
                  className='bg-slate-900 border-l border-slate-800 px-4 py-3.5 font-bold text-emerald-400 focus:outline-none cursor-pointer'
                >
                  {availableCurrencies.map((code) => (
                    <option key={code} value={code}>
                      {code} {CURRENCY_NAMES[code] ? `- ${CURRENCY_NAMES[code]}` : '' }
                    </option>
                  ))} 
                </select>
              </div>
            </div>
            <div className='flex justify-center pb-1'>
              <button
                type='button'
                onClick={handleSwap}
                title='Vaihda valuutat päittäin'
                className='w-12 h-12 rounded-2xl bg-slate-800/90 hover:bg-emerald-500/20 border border-slate-700 hover:border-emerald-500/50 text-emerald-400 flex items-center justify-center text-lg font-bold transition cursor-pointer '
              >
                ⇄
              </button>
            </div>
            <div className='space-y-2'>
              <label className='block text-xs font-medium text-slate-400 uppercase tracking-wider'>
                Tulos
              </label>
              <div className='flex bg-[#060911] border border-slate-700/80 rounded-2xl overflow-hidden'>
                <div className='w-full px-4 py-3.5 text-xl font-bold text-emerald-300 truncate'>
                  {loading ? '...' : convertedAmount}
                </div>
                <select
                  value={toCurrency}
                  onChange={(e) => setToCurrency(e.target.value)}
                  className='bg-slate-900 border-l border-slate-800 px-4 py-3.5 font-bold text-cyan-400 focus:outline-none cursor-pointer'
                 >
                  {availableCurrencies.map((code) => (
                    <option key={code} value={code}>
                    {code} {CURRENCY_NAMES[code] ? `- ${CURRENCY_NAMES[code]}` : ''}
                    </option>
                  ))}
                 </select>
              </div>
            </div>
          </div>
          <div className='mt-6 pt-6 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4'>
            <div className='text-sm text-slate-300'>
              {currentRate && (
                <>
                  <span className='text-slate-400'>Vaihtokurssi: </span>
                  <span className='font-bold text-white'>
                    1 {fromCurrency} = {currentRate.toFixed(4)} {toCurrency}
                  </span>
                </> 
              )}
            </div>
            <button
              type='button'
              onClick={handleSaveConversion}
              className='px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-950 bg-gradient-to-r from-emerald-400 to-teal-400 hover:opacity-90 transition cursor-pointer shadow-lg shadow-emerald-500/15'
            >
              + Tallenna muunnos muistiin
            </button>
          </div>
        </section>
        <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
          <section className='rounded-3xl border border-slate-800/90 bg-[#0b111c] p-6'>
              <h3 className='text-base font-bold text-white mb-1'>
                kurssikehitys ({fromCurrency} → {toCurrency})
              </h3>
              <p className='text-xs text-slate-400 mb-6'>Viimeisimmät noteeratut pankkipäivät</p>

              {history.length > 0 ? (
                <div className='space-y-3'>
                  {history.map((item) => {
                    const range = maxHistRate - minHistRate;
                    const percentage = range === 0 ? 75 : 30 + ((item.rate - minHistRate) / range) * 70;
                    return (
                      <div key={item.date} className='flex items-center gap-3 text-xs'>
                        <span className='w-24 text-slate-400 shrink-0'>{item.date}</span>
                        <div className='flex-1 h-2.5 bg-slate-900 rounded-full overflow-hidden'>
                          <div
                            style={{ width: `${percentage}%`}}
                            className='h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full transition-all duration-500'
                            />
                          </div>
                          <span className='w-16 text-right font-mono font-semibold text-slate-200'>
                            {item.rate.toFixed(4)}
                          </span>
                        </div>
                      );
                    })}
                 </div>
              ) : (
                <p className='text-sm text-slate-500 py-8 text-center'>
                  Valitse kaksi eri valuuttaa nähdäksesi kurssikehityksen.
                </p>
              )}
          </section>
          <section className='rounded-3xl border border-slate-800/90 bg-[#0b111c] p-6'>
              <h3 className='text-base font-bold text-white mb-1'>
                Suositut kurssit (1 {fromCurrency})
              </h3>
              <p className='text-xs text-slate-400 mb-6'>Klikkaa valuuttaa valitaksesi sen kohteeksi</p>

              <div className='grid grid-cols-2 sm:grid-cols-3 gap-3'>
                {POPULAR_TARGETS.filter((c) => c !== fromCurrency).map((code) => {
                  const rate = ratesData?.rates?.[code];
                  return (
                    <button
                      key={code}
                      type='button'
                      onClick={() => setToCurrency(code)}
                      className={`p-3.5 rounded-2xl border text-left transition cursor-pointer ${
                        toCurrency === code
                        ? 'bg-emerald-500/10 border-emerald-500/50'
                        : 'bg-[#070b13] border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className='text-xs font-bold text-emerald-400'>{code}</div>
                      <div className='text-[11px] text-slate-400 truncate mb-1.5'>
                        {CURRENCY_NAMES[code]}
                      </div>
                      <div className='text-sm font-mono font-bold text-white'>
                        {rate ? rate.toFixed(4) : '-'}
                      </div>
                    </button>
                  );
                })}
              </div>
          </section>
        </div>
        {savedConversions.length > 0 && (
          <section className='rounded-3xl border border-slate-800/90 bg-[#0b111c] p-6'>
            <h3 className='text-base font-bold text-white mb-4'>Tallennetut muutokset</h3>
            <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3'>
              {savedConversions.map((item) => (
                <div
                  key={item.id}
                  className='p-4 rounded-2xl bg-[#070b13] border border-slate-800 flex items-start justify-between gap-2'
                
                >
                  <div>
                    <div className='text-xs text-slate-400 mb-1'>{item.date}</div>
                    <div className='text-sm font-bold text-white'>
                      {item.amout} {item.from} = {' '}
                      <span className='text-emerald-400'>
                        {item.result} {item.to}
                      </span>
                    </div>
                    <div className='text-[11px] text-slate-500 mt-1'>
                      kurssi: {item.rate.toFixed(4)}
                    </div>
                  </div>
                  <button
                    type='button'
                    onClick={() => removeSaved(item.id)}
                    className='text-slate-500 hover:text-rose-400 text-xs cursor-pointer'
                    title="Poista"
                  >
                   ✕ 
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}


