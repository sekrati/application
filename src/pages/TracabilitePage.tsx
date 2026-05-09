import React, { useState } from 'react';
import { useStore, TraceabiliteResult, TraceabiliteAvalResult } from '../store/useStore';
import { Search, ArrowRight, ArrowDown, CheckCircle, Package, Factory, Archive, Truck, AlertTriangle } from 'lucide-react';
import { formatDate } from '../utils/generators';

export default function TracabilitePage() {
  const { traceabiliteAmont, traceabiliteAval, matieresPremières, stockPF } = useStore();
  const [mode, setMode] = useState<'amont' | 'aval'>('amont');
  const [lotRecherche, setLotRecherche] = useState('');
  const [resultAmont, setResultAmont] = useState<TraceabiliteResult | null>(null);
  const [resultAval, setResultAval] = useState<TraceabiliteAvalResult | null>(null);
  const [searched, setSearched] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);
    if (mode === 'amont') {
      setResultAmont(traceabiliteAmont(lotRecherche));
      setResultAval(null);
    } else {
      setResultAval(traceabiliteAval(lotRecherche));
      setResultAmont(null);
    }
  };

  const suggestions = mode === 'amont'
    ? stockPF.map(s => s.lotProduitFini)
    : matieresPremières.map(m => m.lotInterne);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#1a3a5c]">Traçabilité Automatique</h2>
        <p className="text-sm text-gray-400">Test traçabilité ISO 22000 — recherche amont (PF→MP) et aval (MP→PF)</p>
      </div>

      {/* Mode Selector */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <div className="flex flex-col sm:flex-row gap-4 mb-5">
          <button
            onClick={() => { setMode('amont'); setSearched(false); setResultAmont(null); }}
            className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${mode === 'amont' ? 'border-[#1a3a5c] bg-[#1a3a5c]/5' : 'border-gray-200 hover:border-gray-300'}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${mode === 'amont' ? 'bg-[#1a3a5c]' : 'bg-gray-100'}`}>
                <ArrowDown className={`w-4 h-4 ${mode === 'amont' ? 'text-white' : 'text-gray-500'}`} />
              </div>
              <span className={`font-bold ${mode === 'amont' ? 'text-[#1a3a5c]' : 'text-gray-600'}`}>Traçabilité Amont</span>
            </div>
            <p className="text-xs text-gray-500">Produit Fini → Matières Premières utilisées</p>
            <p className="text-xs text-[#e8b84b] font-medium mt-1">À partir d'un lot PF, retrouver toutes les MP</p>
          </button>

          <button
            onClick={() => { setMode('aval'); setSearched(false); setResultAval(null); }}
            className={`flex-1 p-4 rounded-xl border-2 text-left transition-all ${mode === 'aval' ? 'border-[#1a3a5c] bg-[#1a3a5c]/5' : 'border-gray-200 hover:border-gray-300'}`}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${mode === 'aval' ? 'bg-[#1a3a5c]' : 'bg-gray-100'}`}>
                <ArrowRight className={`w-4 h-4 ${mode === 'aval' ? 'text-white' : 'text-gray-500'}`} />
              </div>
              <span className={`font-bold ${mode === 'aval' ? 'text-[#1a3a5c]' : 'text-gray-600'}`}>Traçabilité Aval</span>
            </div>
            <p className="text-xs text-gray-500">Matière Première → Produits Finis concernés</p>
            <p className="text-xs text-[#e8b84b] font-medium mt-1">À partir d'un lot MP, retrouver tous les PF</p>
          </button>
        </div>

        <form onSubmit={handleSearch} className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={lotRecherche}
              onChange={e => setLotRecherche(e.target.value)}
              placeholder={mode === 'amont' ? 'Ex: MRG/2025-001' : 'Ex: MP/VB/2025-001'}
              list="lot-suggestions"
              className="w-full pl-9 pr-4 py-3 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:border-transparent font-mono"
              required
            />
            <datalist id="lot-suggestions">
              {suggestions.map(s => <option key={s} value={s} />)}
            </datalist>
          </div>
          <button type="submit" className="px-6 py-3 bg-[#1a3a5c] text-white font-medium rounded-lg hover:bg-[#0d2238] transition-colors flex items-center gap-2">
            <Search className="w-4 h-4" />
            Rechercher
          </button>
        </form>
      </div>

      {/* Results */}
      {searched && resultAmont && (
        <div className="space-y-4">
          {/* Header */}
          <div className={`rounded-xl p-4 border ${resultAmont.production ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-center gap-2">
              {resultAmont.production ? <CheckCircle className="w-5 h-5 text-green-600" /> : <AlertTriangle className="w-5 h-5 text-red-500" />}
              <h3 className={`font-bold ${resultAmont.production ? 'text-green-700' : 'text-red-700'}`}>
                {resultAmont.production ? `Traçabilité complète — Lot : ${resultAmont.lotPF}` : `Aucun résultat pour : ${resultAmont.lotPF}`}
              </h3>
            </div>
            {!resultAmont.production && <p className="text-sm text-red-600 mt-1">Ce lot n'existe pas dans le système.</p>}
          </div>

          {resultAmont.production && (
            <div className="grid grid-cols-1 gap-4">
              {/* Flow diagram */}
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <h4 className="font-bold text-[#1a3a5c] mb-4 flex items-center gap-2"><Package className="w-4 h-4" />Matières Premières utilisées</h4>
                <div className="space-y-2">
                  {resultAmont.matieresPremières.map(mp => (
                    <div key={mp.id} className="flex items-center justify-between bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
                      <div>
                        <span className="font-mono text-sm font-bold text-blue-700">{mp.lotInterne}</span>
                        <span className="text-gray-600 ml-3">{mp.designation}</span>
                        <span className="text-gray-400 text-xs ml-2">({mp.fournisseurNom})</span>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${mp.statut === 'libere' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{mp.statut}</span>
                        <p className="text-xs text-gray-400 mt-0.5">DLC: {formatDate(mp.dlc)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                  <h4 className="font-bold text-[#1a3a5c] mb-3 flex items-center gap-2"><Factory className="w-4 h-4" />Production</h4>
                  <div className="space-y-2 text-sm">
                    <InfoRow label="Lot PF" value={resultAmont.production.lotProduitFini} mono />
                    <InfoRow label="N° OF" value={resultAmont.of?.numeroOF || '-'} mono />
                    <InfoRow label="Produit" value={resultAmont.production.produit} />
                    <InfoRow label="Date" value={formatDate(resultAmont.production.dateFabrication)} />
                    <InfoRow label="Cutter" value={resultAmont.production.cutter} />
                    <InfoRow label="Ligne" value={resultAmont.production.ligneEmbossage} />
                    <InfoRow label="Four" value={resultAmont.production.fourAutoclave} />
                    <InfoRow label="Opérateur" value={resultAmont.production.operateur} />
                    <InfoRow label="Quantité" value={`${resultAmont.production.quantiteProduite} ${resultAmont.production.unite}`} />
                    <InfoRow label="Statut" value={resultAmont.production.statut} />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                  <h4 className="font-bold text-[#1a3a5c] mb-3 flex items-center gap-2"><Archive className="w-4 h-4" />Stock & Expéditions</h4>
                  {resultAmont.stock && (
                    <div className="mb-4">
                      <p className="text-xs font-semibold text-gray-500 mb-2 uppercase">Stock</p>
                      <div className="space-y-1 text-sm">
                        <InfoRow label="Chambre" value={resultAmont.stock.chambre} />
                        <InfoRow label="DLC" value={formatDate(resultAmont.stock.dlc)} />
                        <InfoRow label="Qté dispo" value={`${resultAmont.stock.quantiteDisponible} ${resultAmont.stock.unite}`} />
                        <InfoRow label="Statut" value={resultAmont.stock.statut} />
                      </div>
                    </div>
                  )}
                  <p className="text-xs font-semibold text-gray-500 mb-2 uppercase flex items-center gap-1"><Truck className="w-3 h-3" />Expéditions ({resultAmont.expeditions.length})</p>
                  {resultAmont.expeditions.length === 0 ? (
                    <p className="text-xs text-gray-400">Non encore expédié</p>
                  ) : (
                    resultAmont.expeditions.map(exp => (
                      <div key={exp.id} className="bg-purple-50 rounded-lg px-3 py-2 mb-1.5 text-sm">
                        <div className="font-mono text-xs font-bold text-purple-700">{exp.numeroBL}</div>
                        <div className="text-gray-600 text-xs">{exp.client} — {formatDate(exp.dateExpedition)}</div>
                        <div className="text-gray-400 text-xs">{exp.camion}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {searched && resultAval && (
        <div className="space-y-4">
          <div className={`rounded-xl p-4 border ${resultAval.matierePremiere ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-center gap-2">
              {resultAval.matierePremiere ? <CheckCircle className="w-5 h-5 text-green-600" /> : <AlertTriangle className="w-5 h-5 text-red-500" />}
              <h3 className={`font-bold ${resultAval.matierePremiere ? 'text-green-700' : 'text-red-700'}`}>
                {resultAval.matierePremiere ? `Traçabilité aval — Lot MP : ${resultAval.lotMP}` : `Aucun résultat pour : ${resultAval.lotMP}`}
              </h3>
            </div>
          </div>

          {resultAval.matierePremiere && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <h4 className="font-bold text-[#1a3a5c] mb-3 flex items-center gap-2"><Package className="w-4 h-4" />Matière Première</h4>
                <div className="space-y-2 text-sm">
                  <InfoRow label="Lot" value={resultAval.matierePremiere.lotInterne} mono />
                  <InfoRow label="Désignation" value={resultAval.matierePremiere.designation} />
                  <InfoRow label="Fournisseur" value={resultAval.matierePremiere.fournisseurNom} />
                  <InfoRow label="DLC" value={formatDate(resultAval.matierePremiere.dlc)} />
                  <InfoRow label="Statut" value={resultAval.matierePremiere.statut} />
                </div>
              </div>

              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <h4 className="font-bold text-[#1a3a5c] mb-3 flex items-center gap-2"><Factory className="w-4 h-4" />Productions ({resultAval.productions.length})</h4>
                {resultAval.productions.length === 0 ? (
                  <p className="text-xs text-gray-400">Non utilisée en production</p>
                ) : resultAval.productions.map(p => (
                  <div key={p.id} className="bg-green-50 rounded-lg px-3 py-2 mb-1.5">
                    <div className="font-mono text-xs font-bold text-green-700">{p.lotProduitFini}</div>
                    <div className="text-gray-600 text-xs">{p.produit}</div>
                    <div className="text-gray-400 text-xs">{formatDate(p.dateFabrication)}</div>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
                <h4 className="font-bold text-[#1a3a5c] mb-3 flex items-center gap-2"><Truck className="w-4 h-4" />Expéditions ({resultAval.expeditions.length})</h4>
                {resultAval.expeditions.length === 0 ? (
                  <p className="text-xs text-gray-400">Aucune expédition concernée</p>
                ) : resultAval.expeditions.map(exp => (
                  <div key={exp.id} className="bg-purple-50 rounded-lg px-3 py-2 mb-1.5">
                    <div className="font-mono text-xs font-bold text-purple-700">{exp.numeroBL}</div>
                    <div className="text-gray-600 text-xs">{exp.client}</div>
                    <div className="text-gray-400 text-xs">{formatDate(exp.dateExpedition)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {!searched && (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8 text-center">
          <div className="w-16 h-16 bg-[#1a3a5c]/5 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-[#1a3a5c]/30" />
          </div>
          <h3 className="font-semibold text-gray-600 mb-1">Démarrer une recherche</h3>
          <p className="text-sm text-gray-400">Entrez un numéro de lot pour lancer la traçabilité automatique</p>
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {suggestions.slice(0, 5).map(s => (
              <button key={s} onClick={() => setLotRecherche(s)} className="text-xs bg-gray-100 text-gray-600 hover:bg-[#1a3a5c] hover:text-white px-3 py-1.5 rounded-full transition-colors font-mono">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between items-start">
      <span className="text-gray-400 text-xs">{label}</span>
      <span className={`text-gray-800 font-medium text-xs text-right max-w-[60%] ${mono ? 'font-mono text-[#1a3a5c]' : ''}`}>{value}</span>
    </div>
  );
}
