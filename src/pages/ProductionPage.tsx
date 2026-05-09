import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Search, Eye, Lock, Unlock } from 'lucide-react';
import { formatDate } from '../utils/generators';
import { Production, LotMPUtilise, LotEmballageUtilise } from '../types';
import { Modal } from './MatieresPremieresPage';
import { QRCodeSVG } from 'qrcode.react';

const CUTTERS = ['CUTTER-01', 'CUTTER-02', 'CUTTER-03'];
const LIGNES = ['LIGNE-A', 'LIGNE-B', 'LIGNE-C'];
const FOURS = ['FOUR-01', 'FOUR-02', 'AUTOCLAVE-01'];

const STATUT_CONFIG = {
  en_cours: { label: 'En cours', cls: 'bg-yellow-100 text-yellow-700' },
  termine: { label: 'Terminé', cls: 'bg-blue-100 text-blue-700' },
  libere: { label: 'Libéré', cls: 'bg-green-100 text-green-700' },
  bloque: { label: 'Bloqué', cls: 'bg-red-100 text-red-700' },
};

const PRODUITS = [
  { code: 'MRG-BF-100', nom: 'Merguez Boeuf 100%' },
  { code: 'MRG-MIX-60', nom: 'Merguez Mixte 60/40' },
  { code: 'SST-POR-100', nom: 'Saucisse Porc 100%' },
  { code: 'CFT-BF-100', nom: 'Chipolata Boeuf' },
  { code: 'KFT-BF-100', nom: 'Kefta Boeuf' },
  { code: 'MRT-BF-100', nom: 'Mortadelle Boeuf' },
];

const INPUT = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20';

export default function ProductionPage() {
  const { productions, addProduction, updateProduction, ordresFabrication, matieresPremières, emballages, stockPF, addStockPF, currentUser } = useStore();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState<Production | null>(null);
  const [showQR, setShowQR] = useState<Production | null>(null);

  const [form, setForm] = useState({
    ofId: '', numeroOF: '', produit: '', codeProduit: '',
    dateFabrication: new Date().toISOString().split('T')[0],
    cutter: 'CUTTER-01', ligneEmbossage: 'LIGNE-A', fourAutoclave: 'FOUR-01',
    operateur: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '',
    lotsMP: [] as LotMPUtilise[], lotsEmballages: [] as LotEmballageUtilise[],
    quantiteProduite: 0, unite: 'kg', statut: 'en_cours' as Production['statut'],
  });

  const canEdit = ['admin', 'qualite', 'production'].includes(currentUser?.role || '');

  const filtered = productions.filter(p =>
    p.lotProduitFini.toLowerCase().includes(search.toLowerCase()) ||
    p.produit.toLowerCase().includes(search.toLowerCase()) ||
    p.numeroOF.toLowerCase().includes(search.toLowerCase())
  );

  const handleOFChange = (ofId: string) => {
    const of = ordresFabrication.find(o => o.id === ofId);
    if (of) {
      setForm({ ...form, ofId, numeroOF: of.numeroOF, produit: of.produit, codeProduit: of.codeProduit, lotsMP: of.lotsMP, quantiteProduite: of.quantitePrevue, unite: of.unite });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addProduction(form);
    setShowForm(false);
    resetForm();
  };

  const handleAddToStock = (p: Production) => {
    addStockPF({
      productionId: p.id, lotProduitFini: p.lotProduitFini, produit: p.produit, codeProduit: p.codeProduit,
      quantiteEntree: p.quantiteProduite, quantiteDisponible: p.quantiteProduite, unite: p.unite,
      chambre: 'C4 - Négatif', dateFabrication: p.dateFabrication,
      dlc: new Date(new Date(p.dateFabrication).getTime() + 90 * 86400000).toISOString().split('T')[0],
      statut: 'disponible',
    });
    updateProduction(p.id, { statut: 'libere' });
  };

  const resetForm = () => setForm({
    ofId: '', numeroOF: '', produit: '', codeProduit: '',
    dateFabrication: new Date().toISOString().split('T')[0],
    cutter: 'CUTTER-01', ligneEmbossage: 'LIGNE-A', fourAutoclave: 'FOUR-01',
    operateur: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '',
    lotsMP: [], lotsEmballages: [], quantiteProduite: 0, unite: 'kg', statut: 'en_cours',
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1a3a5c]">Production & Cutterage</h2>
          <p className="text-sm text-gray-400">Génération lots produits finis — Format : XXX/YYYY-NNN</p>
        </div>
        {canEdit && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-[#1a3a5c] text-white px-4 py-2.5 rounded-lg hover:bg-[#0d2238] transition-colors font-medium text-sm shadow-sm">
            <Plus className="w-4 h-4" /> Nouvelle Production
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(STATUT_CONFIG).map(([k, v]) => (
          <div key={k} className={`rounded-lg border p-3 ${v.cls}`}>
            <p className="text-2xl font-bold">{productions.filter(p => p.statut === k).length}</p>
            <p className="text-xs font-medium">{v.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher lot PF, produit, OF..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#1a3a5c] text-white">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Lot Produit Fini</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Produit</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">OF</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Date</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Équipements</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Qté</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Lots MP</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Statut</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && <tr><td colSpan={9} className="text-center py-8 text-gray-400">Aucune production</td></tr>}
              {filtered.map(p => {
                const inStock = stockPF.some(s => s.lotProduitFini === p.lotProduitFini);
                return (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <span className="font-mono text-sm font-bold text-[#1a3a5c] bg-[#e8b84b]/10 px-2 py-0.5 rounded border border-[#e8b84b]/30">{p.lotProduitFini}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{p.produit}</p>
                      <p className="text-xs text-gray-400">{p.codeProduit}</p>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-500">{p.numeroOF}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDate(p.dateFabrication)}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      <div>{p.cutter}</div>
                      <div>{p.ligneEmbossage}</div>
                      <div>{p.fourAutoclave}</div>
                    </td>
                    <td className="px-4 py-3 font-semibold text-gray-800">{p.quantiteProduite} {p.unite}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {p.lotsMP.slice(0, 2).map(l => (
                          <span key={l.lotMPId} className="text-xs bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono">{l.lotInterne}</span>
                        ))}
                        {p.lotsMP.length > 2 && <span className="text-xs text-gray-400">+{p.lotsMP.length - 2}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUT_CONFIG[p.statut]?.cls}`}>{STATUT_CONFIG[p.statut]?.label}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setShowDetail(p)} className="p-1.5 text-[#1a3a5c] hover:bg-[#1a3a5c]/10 rounded"><Eye className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setShowQR(p)} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded text-xs font-bold">QR</button>
                        {canEdit && !inStock && p.statut !== 'bloque' && (
                          <button onClick={() => handleAddToStock(p)} className="text-xs px-2 py-1 bg-green-100 text-green-700 hover:bg-green-200 rounded font-medium">→ Stock</button>
                        )}
                        {canEdit && p.statut !== 'bloque' && (
                          <button onClick={() => updateProduction(p.id, { statut: 'bloque' })} className="p-1.5 text-red-400 hover:bg-red-50 rounded"><Lock className="w-3.5 h-3.5" /></button>
                        )}
                        {canEdit && p.statut === 'bloque' && (
                          <button onClick={() => updateProduction(p.id, { statut: 'libere' })} className="p-1.5 text-green-600 hover:bg-green-50 rounded"><Unlock className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <Modal title="Nouvelle Production" onClose={() => { setShowForm(false); resetForm(); }} wide>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-[#e8b84b]/10 border border-[#e8b84b]/30 rounded-lg px-4 py-2.5 text-sm text-[#1a3a5c] font-medium">
              ℹ️ Le numéro de lot produit fini sera généré automatiquement
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Ordre de Fabrication *</label>
                <select required value={form.ofId} onChange={e => handleOFChange(e.target.value)} className={INPUT}>
                  <option value="">Sélectionner...</option>
                  {ordresFabrication.filter(o => o.statut !== 'annule').map(o => (
                    <option key={o.id} value={o.id}>{o.numeroOF} — {o.produit}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Date Fabrication</label>
                <input type="date" value={form.dateFabrication} onChange={e => setForm({ ...form, dateFabrication: e.target.value })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Cutter</label>
                <select value={form.cutter} onChange={e => setForm({ ...form, cutter: e.target.value })} className={INPUT}>
                  {CUTTERS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Ligne Embossage</label>
                <select value={form.ligneEmbossage} onChange={e => setForm({ ...form, ligneEmbossage: e.target.value })} className={INPUT}>
                  {LIGNES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Four / Autoclave</label>
                <select value={form.fourAutoclave} onChange={e => setForm({ ...form, fourAutoclave: e.target.value })} className={INPUT}>
                  {FOURS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Quantité produite</label>
                <input type="number" min={0} value={form.quantiteProduite} onChange={e => setForm({ ...form, quantiteProduite: parseFloat(e.target.value) })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Opérateur</label>
                <input value={form.operateur} onChange={e => setForm({ ...form, operateur: e.target.value })} className={INPUT} />
              </div>
            </div>
            {form.lotsMP.length > 0 && (
              <div className="bg-blue-50 rounded-lg p-3">
                <p className="text-xs font-semibold text-blue-700 mb-2">Lots MP liés (depuis OF)</p>
                {form.lotsMP.map(l => (
                  <div key={l.lotMPId} className="text-xs text-blue-600">{l.lotInterne} — {l.designation} ({l.quantiteUtilisee} {l.unite})</div>
                ))}
              </div>
            )}
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button type="submit" className="px-6 py-2 bg-[#1a3a5c] text-white text-sm font-medium rounded-lg hover:bg-[#0d2238]">Créer la Production</button>
            </div>
          </form>
        </Modal>
      )}

      {showDetail && (
        <Modal title={`Lot : ${showDetail.lotProduitFini}`} onClose={() => setShowDetail(null)} wide>
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              {[
                ['Lot PF', showDetail.lotProduitFini], ['N° OF', showDetail.numeroOF],
                ['Produit', showDetail.produit], ['Code', showDetail.codeProduit],
                ['Date', formatDate(showDetail.dateFabrication)], ['Qté', `${showDetail.quantiteProduite} ${showDetail.unite}`],
                ['Cutter', showDetail.cutter], ['Ligne Embossage', showDetail.ligneEmbossage],
                ['Four/Autoclave', showDetail.fourAutoclave], ['Opérateur', showDetail.operateur],
                ['Statut', STATUT_CONFIG[showDetail.statut]?.label],
              ].map(([k, v]) => (
                <div key={k} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 font-medium">{k}</p>
                  <p className="font-semibold text-gray-800">{v}</p>
                </div>
              ))}
            </div>
            <div>
              <h4 className="font-semibold text-[#1a3a5c] mb-2">Matières Premières utilisées</h4>
              {showDetail.lotsMP.map(l => (
                <div key={l.lotMPId} className="flex justify-between bg-blue-50 px-3 py-2 rounded-lg mb-1 text-xs">
                  <span className="font-mono font-bold text-blue-700">{l.lotInterne}</span>
                  <span className="text-gray-600">{l.designation}</span>
                  <span className="font-semibold text-blue-700">{l.quantiteUtilisee} {l.unite}</span>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {showQR && (
        <Modal title={`QR Code — ${showQR.lotProduitFini}`} onClose={() => setShowQR(null)}>
          <div className="flex flex-col items-center gap-4 py-4">
            <QRCodeSVG value={JSON.stringify({ lot: showQR.lotProduitFini, produit: showQR.produit, date: showQR.dateFabrication, of: showQR.numeroOF })} size={200} level="H" />
            <div className="text-center">
              <p className="font-bold text-[#1a3a5c] text-xl font-mono">{showQR.lotProduitFini}</p>
              <p className="text-gray-600">{showQR.produit}</p>
              <p className="text-gray-400 text-xs mt-1">OF : {showQR.numeroOF} | {formatDate(showQR.dateFabrication)}</p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
