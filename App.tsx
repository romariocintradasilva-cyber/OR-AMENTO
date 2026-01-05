
import React, { useState, useMemo } from 'react';
import { INITIAL_STATE, PIX_INFO, BRAZIL_STATES } from './constants';
import { BudgetState, DebtItem } from './types';
import { formatCurrency, generateBudgetText, formatDisplayCurrency, parseCurrencyString } from './utils';

interface DebtSectionProps {
  title: string;
  category: 'licensing' | 'bombeiro' | 'ipva';
  emoji: string;
  items: DebtItem[];
  onChange: (category: 'licensing' | 'bombeiro' | 'ipva', year: number, field: 'value' | 'active', value: any) => void;
}

const DebtSection: React.FC<DebtSectionProps> = ({ title, category, emoji, items, onChange }) => (
  <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 mb-4">
    <div className="flex items-center gap-2 mb-3">
      <span className="text-xl">{emoji}</span>
      <h3 className="font-bold text-slate-800 uppercase tracking-wide text-sm">{title}</h3>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {items.map((item) => (
        <div key={item.year} className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${item.active ? 'bg-blue-50 border border-blue-100' : 'bg-slate-50 border border-transparent'}`}>
          <input 
            type="checkbox" 
            checked={item.active}
            onChange={(e) => onChange(category, item.year, 'active', e.target.checked)}
            className="w-5 h-5 rounded text-blue-600 focus:ring-blue-500 cursor-pointer"
          />
          <div className="flex-1">
            <label className="text-xs font-semibold text-slate-500 block">{item.year}</label>
            <div className="flex items-center">
              <span className={`text-sm mr-1 ${!item.active ? 'opacity-30' : 'text-slate-400'}`}>R$</span>
              <input 
                type="text"
                inputMode="numeric"
                disabled={!item.active}
                value={item.value > 0 ? formatDisplayCurrency(item.value) : ''}
                onChange={(e) => onChange(category, item.year, 'value', parseCurrencyString(e.target.value))}
                placeholder="0,00"
                className="w-full bg-transparent border-none p-0 focus:ring-0 text-sm font-medium text-slate-800 disabled:opacity-50"
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const App: React.FC = () => {
  const [state, setState] = useState<BudgetState>(INITIAL_STATE);
  const [copied, setCopied] = useState(false);

  const handleVehicleChange = (field: string, value: string) => {
    setState(prev => ({
      ...prev,
      vehicle: { ...prev.vehicle, [field]: value }
    }));
  };

  const handleDebtChange = (category: 'licensing' | 'bombeiro' | 'ipva', year: number, field: 'value' | 'active', value: any) => {
    setState(prev => ({
      ...prev,
      [category]: prev[category].map(item => 
        item.year === year ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleGenericDebtChange = (category: 'fines' | 'activeDebt', field: 'count' | 'total', value: number) => {
    setState(prev => ({
      ...prev,
      [category]: { ...prev[category], [field]: value }
    }));
  };

  const totalDebts = useMemo(() => {
    const lic = state.licensing.reduce((acc, i) => acc + (i.active ? i.value : 0), 0);
    const bom = state.bombeiro.reduce((acc, i) => acc + (i.active ? i.value : 0), 0);
    const ipv = state.ipva.reduce((acc, i) => acc + (i.active ? i.value : 0), 0);
    return lic + bom + ipv + state.fines.total + state.activeDebt.total;
  }, [state]);

  const grandTotal = useMemo(() => totalDebts + state.serviceFee, [totalDebts, state.serviceFee]);

  const copyToClipboard = () => {
    const text = generateBudgetText(state);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-blue-700 text-white py-8 px-4 shadow-lg mb-8">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Orçamento de Débitos</h1>
            <p className="text-blue-100 opacity-90 mt-1">Gere orçamentos profissionais em segundos para seus clientes.</p>
          </div>
          <div className="bg-blue-600/50 p-3 rounded-lg backdrop-blur-sm border border-blue-400/30">
            <p className="text-xs uppercase font-bold text-blue-100">Despachante</p>
            <p className="font-semibold">{state.vehicle.despachante}</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Section */}
        <div className="lg:col-span-2 space-y-6">
          {/* Vehicle Data */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="bg-blue-100 p-1 rounded">🚗</span> Dados do Veículo
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Placa</label>
                <input 
                  type="text"
                  value={state.vehicle.plate}
                  onChange={(e) => handleVehicleChange('plate', e.target.value.toUpperCase())}
                  placeholder="ABC-1234"
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Renavam</label>
                <input 
                  type="text"
                  value={state.vehicle.renavam}
                  onChange={(e) => handleVehicleChange('renavam', e.target.value)}
                  placeholder="00000000000"
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Estado (UF)</label>
                <select 
                  value={state.vehicle.uf}
                  onChange={(e) => handleVehicleChange('uf', e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-white cursor-pointer"
                >
                  <option value="">Selecione...</option>
                  {BRAZIL_STATES.map(uf => (
                    <option key={uf} value={uf}>{uf}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Debt Categories */}
          <DebtSection 
            title="Licenciamento" 
            category="licensing" 
            emoji="🔹" 
            items={state.licensing} 
            onChange={handleDebtChange} 
          />
          <DebtSection 
            title="IPVA" 
            category="ipva" 
            emoji="🔹" 
            items={state.ipva} 
            onChange={handleDebtChange} 
          />
          <DebtSection 
            title="Taxa de Bombeiro" 
            category="bombeiro" 
            emoji="🔹" 
            items={state.bombeiro} 
            onChange={handleDebtChange} 
          />

          {/* Fines and Active Debt */}
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <span className="bg-red-100 p-1 rounded">⚠️</span> Multas e Dívida Ativa
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <p className="text-sm font-bold text-slate-700">Multas</p>
                <div className="flex gap-2">
                  <div className="w-20">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Qtd</label>
                    <input type="number" value={state.fines.count} onChange={(e) => handleGenericDebtChange('fines', 'count', parseInt(e.target.value) || 0)} className="w-full px-3 py-2 border rounded-lg" />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Total R$</label>
                    <input 
                      type="text" 
                      inputMode="numeric"
                      value={state.fines.total > 0 ? formatDisplayCurrency(state.fines.total) : ''} 
                      placeholder="0,00" 
                      onChange={(e) => handleGenericDebtChange('fines', 'total', parseCurrencyString(e.target.value))} 
                      className="w-full px-3 py-2 border rounded-lg" 
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <p className="text-sm font-bold text-slate-700">Dívida Ativa</p>
                <div className="flex gap-2">
                  <div className="w-20">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Qtd</label>
                    <input type="number" value={state.activeDebt.count} onChange={(e) => handleGenericDebtChange('activeDebt', 'count', parseInt(e.target.value) || 0)} className="w-full px-3 py-2 border rounded-lg" />
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase">Total R$</label>
                    <input 
                      type="text" 
                      inputMode="numeric"
                      value={state.activeDebt.total > 0 ? formatDisplayCurrency(state.activeDebt.total) : ''} 
                      placeholder="0,00" 
                      onChange={(e) => handleGenericDebtChange('activeDebt', 'total', parseCurrencyString(e.target.value))} 
                      className="w-full px-3 py-2 border rounded-lg" 
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Fees */}
          <section className="bg-blue-50 p-6 rounded-2xl border border-blue-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-blue-900">Honorários de Serviço</h2>
                <p className="text-sm text-blue-700">Valor do seu serviço de despachante</p>
              </div>
              <div className="w-32 flex items-center bg-white border-2 border-blue-200 rounded-lg px-2">
                <span className="text-blue-900 font-bold mr-1">R$</span>
                <input 
                  type="text"
                  inputMode="numeric"
                  value={state.serviceFee > 0 ? formatDisplayCurrency(state.serviceFee) : ''}
                  onChange={(e) => setState(prev => ({ ...prev, serviceFee: parseCurrencyString(e.target.value) }))}
                  placeholder="0,00"
                  className="w-full py-2 bg-transparent outline-none font-bold text-blue-900 text-right"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Preview / Sticky Sidebar */}
        <div className="lg:col-span-1">
          <div className="sticky top-8 space-y-6">
            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl overflow-hidden relative">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>
              </div>
              
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">Resumo do Orçamento</h3>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-end">
                  <span className="text-slate-400 text-sm">Débitos Totais</span>
                  <span className="font-medium">{formatCurrency(totalDebts)}</span>
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-slate-400 text-sm">Honorários</span>
                  <span className="font-medium text-blue-400">{formatCurrency(state.serviceFee)}</span>
                </div>
                <div className="pt-4 border-t border-slate-800 flex justify-between items-center">
                  <span className="font-bold text-lg">Total Geral</span>
                  <span className="text-2xl font-black text-green-400">{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50 mb-6">
                <p className="text-[10px] font-bold text-slate-500 uppercase mb-2">Pagamento Via Pix</p>
                <p className="text-sm font-semibold">{PIX_INFO.name}</p>
                <p className="text-xs text-slate-400">CNPJ: {PIX_INFO.cnpj}</p>
                <p className="text-xs text-slate-400">{PIX_INFO.bank}</p>
              </div>

              <button 
                onClick={copyToClipboard}
                className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all active:scale-95 ${
                  copied ? 'bg-green-600 text-white' : 'bg-blue-600 hover:bg-blue-500 text-white'
                }`}
              >
                {copied ? (
                  <>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7"></path></svg>
                    Copiado!
                  </>
                ) : (
                  <>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
                    Copiar para WhatsApp
                  </>
                )}
              </button>
            </div>
            
            <div className="bg-amber-50 p-4 rounded-xl border border-amber-200">
              <h4 className="text-amber-800 text-xs font-bold uppercase mb-2 flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd"></path></svg>
                Dica
              </h4>
              <p className="text-xs text-amber-700 leading-relaxed">
                Preencha apenas os débitos pendentes. Ao clicar em copiar, o sistema gera o texto formatado ignorando os anos desmarcados, deixando o orçamento limpo e direto.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
