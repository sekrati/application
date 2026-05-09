import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Search, CheckCircle, XCircle, Thermometer } from 'lucide-react';
import { formatDate } from '../utils/generators';
import { CuissonRecord } from '../types';
import { Modal } from './MatieresPremieresPage';

const INPUT = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20';

export default function CuissonPage() {
  const { cuissons, addCuisson, productions, currentUser } = useStore();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    productionId: '', lotProduitFini: '', fourAutoclave: 'FOUR-01',
    nombreChariots: 0, nombreGrilles: 0,
    temperatureCible: 75, temperatureReelle: 0,
    dureeMinutes: 30, heureDebut: '', heureFin: '',
    operateur: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '',
    ccpValide: false, notes: '',
  });

  const canEdit = ['admin', 'qualite', 'production'].includes(currentUser?.role || '');
  const filtered = cuissons.filter(c =>
    c.lotProduitFini.toLowerCase().includes(search.toLowerCase()) ||
    c.fourAutoclave.toLowerCase().includes(search.toLowerCase())
  );

  const handleProdChange = (prodId: string) => {
    const p = productions.find(p => p.id === prodId);
    if (p) setForm({ ...form, productionId: prodId, lotProduitFini: p.lotProduitFini, fourAutoclave: p.fourAutoclave });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ccpValide = form.temperatureReelle >= form.temperatureCible;
    addCuisson({ ...form, ccpValide });
    setShowForm(false);
    resetForm();
  };

  const resetForm = () => setForm({
    productionId: '', lotProduitFini: '', fourAutoclave: 'FOUR-01',
    nombreChariots: 0, nombreGrilles: 0, temperatureCible: 75, temperatureReelle: 0,
    dureeMinutes: 30, heureDebut: '', heureFin: '',
    operateur: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '',
    ccpValide: false, notes: '',
  });

  const ccpValideCount = cuissons.filter(c => c.ccpValide).length;
  const ccpNonValideCount = cuissons.filter(c => !c.ccpValide).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1a3a5c]">Cuisson / CCP</h2>
          <p className="text-sm text-gray-400">Suivi cuisson, températures et Points Critiques (CCP)</p>
        </div>
        {canEdit && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-[#1a3a5c] text-white px-4 py-2.5 rounded-lg hover:bg-[#0d2238] transition-colors font-medium text-sm shadow-sm">
            <Plus className="w-4 h-4" /> Enregistrer Cuisson
          </button>
        )}
      </div>

      {/* CCP Summary */}
      <div className="bg-gradient-to-r from-[#1a3a5c] to-[#0d4a7a] rounded-xl p-4 text-white">
        <div className="flex items-center gap-3 mb-3">
          <Thermometer className="w-5 h-5 text-[#e8b84b]" />
          <h3 className="font-bold">Tableau de bord CCP — Points Critiques HACCP</h3>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white/10 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold">{cuissons.length}</p>
            <p className="text-xs text-blue-200">Total cuissons</p>
          </div>
          <div className="bg-green-500/20 border border-green-400/30 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-green-300">{ccpValideCount}</p>
            <p className="text-xs text-green-200">CCP Validés ✓</p>
          </div>
          <div className="bg-red-500/20 border border-red-400/30 rounded-lg p-3 text-center">
            <p className="text-2xl font-bold text-red-300">{ccpNonValideCount}</p>
            <p className="text-xs text-red-200">CCP Non conformes ✗</p>
          </div>
        </div>
        <div className="mt-3 p-3 bg-[#e8b84b]/10 border border-[#e8b84b]/30 rounded-lg">
          <p className="text-[#e8b84b] text-xs font-semibold">CCP-T1 — Température de cuisson minimale requise : 75°C au cœur du produit</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher lot, four..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#1a3a5c] text-white">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Lot PF</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Four/Autoclave</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Chariots/Grilles</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">T° Cible</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">T° Réelle</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Durée</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Heure Début/Fin</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">CCP</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Opérateur</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && <tr><td colSpan={9} className="text-center py-8 text-gray-400">Aucun enregistrement de cuisson</td></tr>}
              {filtered.map(c => (
                <tr key={c.id} className={`hover:bg-gray-50 ${!c.ccpValide ? 'bg-red-50/30' : ''}`}>
                  <td className="px-4 py-3"><span className="font-mono text-xs font-bold text-[#1a3a5c] bg-[#e8b84b]/10 px-2 py-0.5 rounded">{c.lotProduitFini}</span></td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{c.fourAutoclave}</td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{c.nombreChariots} ch. / {c.nombreGrilles} gr.</td>
                  <td className="px-4 py-3">
                    <span className="font-semibold text-[#1a3a5c]">{c.temperatureCible}°C</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-bold ${c.temperatureReelle >= c.temperatureCible ? 'text-green-600' : 'text-red-600'}`}>
                      {c.temperatureReelle}°C
                    </span>
                  </td>
                  <td className="px-4 py-3 text-gray-600 text-xs">{c.dureeMinutes} min</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{c.heureDebut} → {c.heureFin}</td>
                  <td className="px-4 py-3">
                    {c.ccpValide ? (
                      <span className="flex items-center gap-1 text-green-600 font-semibold text-xs"><CheckCircle className="w-4 h-4" />Conforme</span>
                    ) : (
                      <span className="flex items-center gap-1 text-red-600 font-semibold text-xs"><XCircle className="w-4 h-4" />NON conforme</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{c.operateur}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <Modal title="Enregistrement Cuisson / CCP" onClose={() => { setShowForm(false); resetForm(); }} wide>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Lot Produit Fini *</label>
                <select required value={form.productionId} onChange={e => handleProdChange(e.target.value)} className={INPUT}>
                  <option value="">Sélectionner...</option>
                  {productions.map(p => <option key={p.id} value={p.id}>{p.lotProduitFini} — {p.produit}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Four / Autoclave</label>
                <input value={form.fourAutoclave} onChange={e => setForm({ ...form, fourAutoclave: e.target.value })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Nombre Chariots</label>
                <input type="number" min={0} value={form.nombreChariots} onChange={e => setForm({ ...form, nombreChariots: parseInt(e.target.value) })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Nombre Grilles</label>
                <input type="number" min={0} value={form.nombreGrilles} onChange={e => setForm({ ...form, nombreGrilles: parseInt(e.target.value) })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Température Cible (°C) — CCP</label>
                <input type="number" value={form.temperatureCible} onChange={e => setForm({ ...form, temperatureCible: parseFloat(e.target.value) })} className={`${INPUT} border-[#e8b84b] focus:ring-[#e8b84b]/30`} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Température Réelle Mesurée (°C) *</label>
                <input type="number" required value={form.temperatureReelle} onChange={e => setForm({ ...form, temperatureReelle: parseFloat(e.target.value) })} className={`${INPUT} ${form.temperatureReelle > 0 && form.temperatureReelle < form.temperatureCible ? 'border-red-400 bg-red-50' : ''}`} />
                {form.temperatureReelle > 0 && form.temperatureReelle < form.temperatureCible && (
                  <p className="text-xs text-red-600 mt-1 font-semibold">⚠️ NON CONFORME — Température insuffisante!</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Durée (minutes)</label>
                <input type="number" min={0} value={form.dureeMinutes} onChange={e => setForm({ ...form, dureeMinutes: parseInt(e.target.value) })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Heure Début</label>
                <input type="time" value={form.heureDebut} onChange={e => setForm({ ...form, heureDebut: e.target.value })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Heure Fin</label>
                <input type="time" value={form.heureFin} onChange={e => setForm({ ...form, heureFin: e.target.value })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Opérateur</label>
                <input value={form.operateur} onChange={e => setForm({ ...form, operateur: e.target.value })} className={INPUT} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Notes / Observations</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className={INPUT} />
            </div>
            <div className={`p-3 rounded-lg border text-sm font-medium ${form.temperatureReelle >= form.temperatureCible && form.temperatureReelle > 0 ? 'bg-green-50 border-green-200 text-green-700' : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
              CCP-T1 : {form.temperatureReelle >= form.temperatureCible && form.temperatureReelle > 0 ? '✓ CONFORME — Température atteinte' : 'En attente de saisie...'}
            </div>
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button type="submit" className="px-6 py-2 bg-[#1a3a5c] text-white text-sm font-medium rounded-lg hover:bg-[#0d2238]">Enregistrer</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
