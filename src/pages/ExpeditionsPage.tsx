import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Search, Eye, Trash2 } from 'lucide-react';
import { formatDate } from '../utils/generators';
import { Expedition, LigneExpedition } from '../types';
import { Modal } from './MatieresPremieresPage';

const STATUT_CONFIG = {
  en_cours: { label: 'En cours', cls: 'bg-yellow-100 text-yellow-700' },
  livre: { label: 'Livré', cls: 'bg-green-100 text-green-700' },
  annule: { label: 'Annulé', cls: 'bg-red-100 text-red-700' },
};

const INPUT = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20';

export default function ExpeditionsPage() {
  const { expeditions, addExpedition, updateExpedition, stockPF, currentUser } = useStore();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState<Expedition | null>(null);
  const [form, setForm] = useState({
    client: '', dateExpedition: new Date().toISOString().split('T')[0],
    camion: '', chauffeur: '',
    operateur: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '',
    lignes: [] as LigneExpedition[], statut: 'en_cours' as Expedition['statut'], notes: '',
  });
  const [selectedStock, setSelectedStock] = useState('');
  const [qteExp, setQteExp] = useState(0);

  const canEdit = ['admin', 'qualite', 'expedition'].includes(currentUser?.role || '');
  const filtered = expeditions.filter(e =>
    e.numeroBL.toLowerCase().includes(search.toLowerCase()) ||
    e.client.toLowerCase().includes(search.toLowerCase()) ||
    e.camion.toLowerCase().includes(search.toLowerCase())
  );

  const addLigne = () => {
    const s = stockPF.find(s => s.id === selectedStock);
    if (!s || qteExp <= 0) return;
    if (form.lignes.find(l => l.stockId === selectedStock)) return;
    setForm({ ...form, lignes: [...form.lignes, { stockId: s.id, lotProduitFini: s.lotProduitFini, produit: s.produit, quantite: qteExp, unite: s.unite }] });
    setSelectedStock(''); setQteExp(0);
  };

  const removeLigne = (stockId: string) => setForm({ ...form, lignes: form.lignes.filter(l => l.stockId !== stockId) });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addExpedition(form);
    setShowForm(false);
    resetForm();
  };

  const resetForm = () => setForm({
    client: '', dateExpedition: new Date().toISOString().split('T')[0], camion: '', chauffeur: '',
    operateur: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '',
    lignes: [], statut: 'en_cours', notes: '',
  });

  const totalQte = expeditions.reduce((acc, e) => acc + e.lignes.reduce((a, l) => a + l.quantite, 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1a3a5c]">Expéditions</h2>
          <p className="text-sm text-gray-400">Bons de livraison et suivi des lots expédiés</p>
        </div>
        {canEdit && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-[#1a3a5c] text-white px-4 py-2.5 rounded-lg hover:bg-[#0d2238] transition-colors font-medium text-sm shadow-sm">
            <Plus className="w-4 h-4" /> Nouvelle Expédition
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border bg-blue-50 text-blue-700 border-blue-100 p-3">
          <p className="text-2xl font-bold">{expeditions.length}</p>
          <p className="text-xs font-medium">Total BL</p>
        </div>
        <div className="rounded-lg border bg-green-50 text-green-700 border-green-100 p-3">
          <p className="text-2xl font-bold">{expeditions.filter(e => e.statut === 'livre').length}</p>
          <p className="text-xs font-medium">Livrés</p>
        </div>
        <div className="rounded-lg border bg-yellow-50 text-yellow-700 border-yellow-100 p-3">
          <p className="text-2xl font-bold">{expeditions.filter(e => e.statut === 'en_cours').length}</p>
          <p className="text-xs font-medium">En cours</p>
        </div>
        <div className="rounded-lg border bg-[#1a3a5c]/5 text-[#1a3a5c] border-[#1a3a5c]/10 p-3">
          <p className="text-2xl font-bold">{totalQte.toFixed(0)}</p>
          <p className="text-xs font-medium">kg expédiés</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher BL, client, camion..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#1a3a5c] text-white">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">N° BL</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Client</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Date</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Camion</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Lots PF</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Qté totale</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Statut</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-gray-400">Aucune expédition</td></tr>}
              {filtered.map(e => (
                <tr key={e.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3"><span className="font-mono text-xs font-bold text-[#1a3a5c] bg-[#1a3a5c]/5 px-2 py-0.5 rounded">{e.numeroBL}</span></td>
                  <td className="px-4 py-3 font-medium text-gray-800">{e.client}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{formatDate(e.dateExpedition)}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{e.camion}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {e.lignes.slice(0, 2).map(l => (
                        <span key={l.stockId} className="text-xs bg-[#e8b84b]/10 text-[#1a3a5c] px-1.5 py-0.5 rounded font-mono">{l.lotProduitFini}</span>
                      ))}
                      {e.lignes.length > 2 && <span className="text-xs text-gray-400">+{e.lignes.length - 2}</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-semibold text-gray-800">{e.lignes.reduce((acc, l) => acc + l.quantite, 0)} kg</td>
                  <td className="px-4 py-3">
                    <select value={e.statut} onChange={ev => updateExpedition(e.id, { statut: ev.target.value as Expedition['statut'] })}
                      className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${STATUT_CONFIG[e.statut]?.cls}`}
                      disabled={!canEdit}>
                      {Object.entries(STATUT_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => setShowDetail(e)} className="p-1.5 text-[#1a3a5c] hover:bg-[#1a3a5c]/10 rounded"><Eye className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <Modal title="Nouvelle Expédition" onClose={() => { setShowForm(false); resetForm(); }} wide>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Client *</label>
                <input required value={form.client} onChange={e => setForm({ ...form, client: e.target.value })} className={INPUT} placeholder="Nom du client..." />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Date Expédition</label>
                <input type="date" value={form.dateExpedition} onChange={e => setForm({ ...form, dateExpedition: e.target.value })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">N° Camion</label>
                <input value={form.camion} onChange={e => setForm({ ...form, camion: e.target.value })} className={INPUT} placeholder="ex: 73-A-4521" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Chauffeur</label>
                <input value={form.chauffeur} onChange={e => setForm({ ...form, chauffeur: e.target.value })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Opérateur</label>
                <input value={form.operateur} onChange={e => setForm({ ...form, operateur: e.target.value })} className={INPUT} />
              </div>
            </div>

            {/* Lignes */}
            <div className="border border-gray-200 rounded-lg p-4">
              <h4 className="font-semibold text-[#1a3a5c] text-sm mb-3">Lots Produits Finis</h4>
              <div className="flex gap-2 mb-3">
                <select value={selectedStock} onChange={e => setSelectedStock(e.target.value)} className={`${INPUT} flex-1`}>
                  <option value="">Sélectionner un lot PF disponible...</option>
                  {stockPF.filter(s => s.statut === 'disponible' && s.quantiteDisponible > 0).map(s => (
                    <option key={s.id} value={s.id}>{s.lotProduitFini} — {s.produit} ({s.quantiteDisponible} {s.unite})</option>
                  ))}
                </select>
                <input type="number" min={0} value={qteExp} onChange={e => setQteExp(parseFloat(e.target.value))} placeholder="Qté" className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-24" />
                <button type="button" onClick={addLigne} className="px-3 py-2 bg-[#e8b84b] text-[#1a3a5c] font-bold rounded-lg text-sm hover:bg-[#d4a83e]">+</button>
              </div>
              {form.lignes.length === 0 && <p className="text-xs text-gray-400 text-center py-2">Aucun lot ajouté</p>}
              {form.lignes.map(l => (
                <div key={l.stockId} className="flex items-center justify-between bg-[#e8b84b]/10 px-3 py-2 rounded-lg mb-1.5 text-sm">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#1a3a5c]">{l.lotProduitFini}</span>
                    <span className="text-gray-600 ml-2">{l.produit}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#1a3a5c]">{l.quantite} {l.unite}</span>
                    <button type="button" onClick={() => removeLigne(l.stockId)} className="text-red-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Notes</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className={INPUT} />
            </div>
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button type="submit" className="px-6 py-2 bg-[#1a3a5c] text-white text-sm font-medium rounded-lg hover:bg-[#0d2238]">Créer le BL</button>
            </div>
          </form>
        </Modal>
      )}

      {showDetail && (
        <Modal title={`BL — ${showDetail.numeroBL}`} onClose={() => setShowDetail(null)} wide>
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              {[
                ['N° BL', showDetail.numeroBL], ['Client', showDetail.client],
                ['Date', formatDate(showDetail.dateExpedition)], ['Camion', showDetail.camion],
                ['Chauffeur', showDetail.chauffeur], ['Opérateur', showDetail.operateur],
                ['Statut', STATUT_CONFIG[showDetail.statut]?.label],
              ].map(([k, v]) => (
                <div key={k} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 font-medium">{k}</p>
                  <p className="font-semibold text-gray-800">{v}</p>
                </div>
              ))}
            </div>
            <div>
              <h4 className="font-semibold text-[#1a3a5c] mb-2">Détail des lots expédiés</h4>
              <table className="w-full text-xs">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-left px-3 py-2">Lot PF</th>
                    <th className="text-left px-3 py-2">Produit</th>
                    <th className="text-right px-3 py-2">Quantité</th>
                  </tr>
                </thead>
                <tbody>
                  {showDetail.lignes.map(l => (
                    <tr key={l.stockId} className="border-t border-gray-100">
                      <td className="px-3 py-2 font-mono font-bold text-[#1a3a5c]">{l.lotProduitFini}</td>
                      <td className="px-3 py-2 text-gray-600">{l.produit}</td>
                      <td className="px-3 py-2 text-right font-semibold">{l.quantite} {l.unite}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-[#1a3a5c] font-bold">
                    <td colSpan={2} className="px-3 py-2 text-right text-[#1a3a5c]">Total</td>
                    <td className="px-3 py-2 text-right text-[#1a3a5c]">{showDetail.lignes.reduce((acc, l) => acc + l.quantite, 0)} kg</td>
                  </tr>
                </tbody>
              </table>
            </div>
            {showDetail.notes && <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-400">Notes</p><p className="text-sm text-gray-700">{showDetail.notes}</p></div>}
          </div>
        </Modal>
      )}
    </div>
  );
}
