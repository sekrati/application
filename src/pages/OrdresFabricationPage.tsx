import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Search, Eye, Trash2, ChevronRight } from 'lucide-react';
import { formatDate } from '../utils/generators';
import { OrdreFabrication, LotMPUtilise, Gamme } from '../types';
import { Modal } from './MatieresPremieresPage';

const STATUT_CONFIG = {
  planifie: { label: 'Planifié', cls: 'bg-blue-100 text-blue-700' },
  en_cours: { label: 'En cours', cls: 'bg-yellow-100 text-yellow-700' },
  termine: { label: 'Terminé', cls: 'bg-green-100 text-green-700' },
  annule: { label: 'Annulé', cls: 'bg-red-100 text-red-700' },
};

const GAMME_LABELS: Record<Gamme, string> = {
  luncheon: 'Luncheon',
  mortadelle: 'Mortadelle',
  saucisson: 'Saucisson',
  haute_gamme: 'Haute Gamme',
};

const INPUT = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20';

export default function OrdresFabricationPage() {
  const { ordresFabrication, addOrdreFabrication, updateOrdreFabrication, deleteOrdreFabrication, matieresPremières, recettes, currentUser } = useStore();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [showDetail, setShowDetail] = useState<OrdreFabrication | null>(null);
  const [selectedGamme, setSelectedGamme] = useState<Gamme | ''>('');
  const [selectedRecetteId, setSelectedRecetteId] = useState('');
  const [form, setForm] = useState({
    produit: '', codeProduit: '', grammage: '', quantitePrevue: 0, unite: 'mélange(s)',
    dateFabrication: new Date().toISOString().split('T')[0],
    operateur: '', responsable: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '',
    statut: 'planifie' as OrdreFabrication['statut'],
    lotsMP: [] as LotMPUtilise[], notes: '',
  });
  const [selectedMP, setSelectedMP] = useState('');
  const [qteMP, setQteMP] = useState(0);
  const [selectedGrammage, setSelectedGrammage] = useState('');
  const [step, setStep] = useState<'gamme' | 'produit' | 'grammage' | 'form'>('gamme');
  const [mpError, setMpError] = useState('');
  const [confirmDeleteOF, setConfirmDeleteOF] = useState<OrdreFabrication | null>(null);

  const canEdit = currentUser?.role === 'admin' || ['qualite', 'production'].some(r => r === currentUser?.role) ||
    (currentUser?.permissions || []).some(p => ['ordres-fabrication'].includes(p));
  const canDeleteOF = currentUser?.role === 'admin' || (currentUser?.actionPermissions ?? []).includes('delete-of');

  const filtered = ordresFabrication.filter(o =>
    o.numeroOF.toLowerCase().includes(search.toLowerCase()) ||
    o.produit.toLowerCase().includes(search.toLowerCase()) ||
    o.operateur.toLowerCase().includes(search.toLowerCase())
  );

  const gammes = Array.from(new Set(recettes.map(r => r.gamme)));
  const produitsForGamme = recettes.filter(r => r.gamme === selectedGamme);
  const selectedRecette = recettes.find(r => r.id === selectedRecetteId);

  const addLotMP = () => {
    setMpError('');
    const mp = matieresPremières.find(m => m.id === selectedMP);
    if (!mp || qteMP <= 0) return;
    if (form.lotsMP.find(l => l.lotMPId === selectedMP)) return;
    if (mp.quantiteDisponible <= 0) {
      setMpError(`Stock épuisé — le lot ${mp.lotInterne} (${mp.designation}) n'a plus de stock disponible. Impossible de l'utiliser dans cet OF.`);
      return;
    }
    if (qteMP > mp.quantiteDisponible) {
      setMpError(`Quantité insuffisante — seulement ${mp.quantiteDisponible} ${mp.unite} disponible(s) pour le lot ${mp.lotInterne}.`);
      return;
    }
    setForm({
      ...form,
      lotsMP: [...form.lotsMP, { lotMPId: mp.id, lotInterne: mp.lotInterne, designation: mp.designation, quantiteUtilisee: qteMP, unite: mp.unite }]
    });
    setSelectedMP('');
    setQteMP(0);
  };

  const removeLotMP = (lotMPId: string) => {
    setForm({ ...form, lotsMP: form.lotsMP.filter(l => l.lotMPId !== lotMPId) });
  };

  const handleSelectProduit = (recetteId: string) => {
    const r = recettes.find(x => x.id === recetteId);
    if (!r) return;
    setSelectedRecetteId(recetteId);
    setSelectedGrammage('');
    const grammages = r.grammages ?? [];
    if (grammages.length === 1) {
      setSelectedGrammage(grammages[0]);
      setForm({ ...form, codeProduit: r.code, produit: r.designation, grammage: grammages[0] });
      setStep('form');
    } else if (grammages.length === 0) {
      setForm({ ...form, codeProduit: r.code, produit: r.designation, grammage: '' });
      setStep('form');
    } else {
      setForm({ ...form, codeProduit: r.code, produit: r.designation, grammage: '' });
      setStep('grammage');
    }
  };

  const handleSelectGrammage = (g: string) => {
    setSelectedGrammage(g);
    setForm(f => ({ ...f, grammage: g }));
    setStep('form');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addOrdreFabrication(form);
    setShowForm(false);
    resetForm();
  };

  const resetForm = () => {
    setForm({
      produit: '', codeProduit: '', grammage: '', quantitePrevue: 0, unite: 'mélange(s)',
      dateFabrication: new Date().toISOString().split('T')[0],
      operateur: '', responsable: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '',
      statut: 'planifie', lotsMP: [], notes: '',
    });
    setSelectedGamme('');
    setSelectedRecetteId('');
    setSelectedGrammage('');
    setStep('gamme');
    setMpError('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1a3a5c]">Ordres de Fabrication</h2>
          <p className="text-sm text-gray-400">Planification et suivi des ordres de production</p>
        </div>
        {canEdit && (
          <button onClick={() => { setShowForm(true); setStep('gamme'); }} className="flex items-center gap-2 bg-[#1a3a5c] text-white px-4 py-2.5 rounded-lg hover:bg-[#0d2238] transition-colors font-medium text-sm shadow-sm">
            <Plus className="w-4 h-4" /> Créer un OF
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(STATUT_CONFIG).map(([k, v]) => (
          <div key={k} className={`rounded-lg border p-3 ${v.cls}`}>
            <p className="text-2xl font-bold">{ordresFabrication.filter(o => o.statut === k).length}</p>
            <p className="text-xs font-medium">{v.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher OF, produit, opérateur..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20" />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#1a3a5c] text-white">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">N° OF</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Produit</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Date</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Mélanges</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Lots MP</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Opérateur</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Statut</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && <tr><td colSpan={8} className="text-center py-8 text-gray-400">Aucun ordre de fabrication</td></tr>}
              {filtered.map(of => (
                <tr key={of.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3"><span className="font-mono text-xs font-bold text-[#1a3a5c] bg-[#1a3a5c]/5 px-2 py-0.5 rounded">{of.numeroOF}</span></td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-800">{of.produit}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <p className="text-xs text-gray-400">{of.codeProduit}</p>
                      {of.grammage && <span className="text-xs bg-[#e8b84b]/20 text-[#1a3a5c] font-bold px-1.5 py-0.5 rounded">{of.grammage}</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{formatDate(of.dateFabrication)}</td>
                  <td className="px-4 py-3 font-semibold text-gray-800">{of.quantitePrevue} <span className="text-xs text-gray-400 font-normal">mélange(s)</span></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {of.lotsMP.slice(0, 2).map(l => (
                        <span key={l.lotMPId} className="text-xs bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono">{l.lotInterne}</span>
                      ))}
                      {of.lotsMP.length > 2 && <span className="text-xs text-gray-400">+{of.lotsMP.length - 2}</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">{of.operateur}</td>
                  <td className="px-4 py-3">
                    <select value={of.statut} onChange={e => updateOrdreFabrication(of.id, { statut: e.target.value as OrdreFabrication['statut'] })}
                      className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${STATUT_CONFIG[of.statut]?.cls}`}
                      disabled={!canEdit}>
                      {Object.entries(STATUT_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button onClick={() => setShowDetail(of)} className="p-1.5 text-[#1a3a5c] hover:bg-[#1a3a5c]/10 rounded" title="Détails"><Eye className="w-3.5 h-3.5" /></button>
                      {canDeleteOF && (
                        <button onClick={() => setConfirmDeleteOF(of)} className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors" title="Supprimer"><Trash2 className="w-3.5 h-3.5" /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Creation modal - step by step */}
      {showForm && (
        <Modal title="Créer un Ordre de Fabrication" onClose={() => { setShowForm(false); resetForm(); }} wide>
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-4 flex-wrap">
            <button onClick={() => setStep('gamme')} className={`font-medium ${step === 'gamme' ? 'text-[#1a3a5c]' : 'hover:text-[#1a3a5c]'}`}>1. Gamme</button>
            <ChevronRight className="w-3 h-3" />
            <button onClick={() => selectedGamme && setStep('produit')} className={`font-medium ${['produit','grammage','form'].includes(step) ? 'text-[#1a3a5c]' : 'text-gray-400'}`}>2. Produit</button>
            <ChevronRight className="w-3 h-3" />
            <button onClick={() => selectedRecetteId && setStep('grammage')} className={`font-medium ${['grammage','form'].includes(step) ? 'text-[#1a3a5c]' : 'text-gray-400'}`}>3. Grammage</button>
            <ChevronRight className="w-3 h-3" />
            <span className={`font-medium ${step === 'form' ? 'text-[#1a3a5c]' : 'text-gray-400'}`}>4. Détails</span>
          </div>

          {step === 'gamme' && (
            <div className="space-y-3">
              <p className="text-sm text-gray-600 mb-3">Sélectionnez la gamme de produit :</p>
              <div className="grid grid-cols-2 gap-3">
                {gammes.map(g => (
                  <button
                    key={g}
                    onClick={() => { setSelectedGamme(g); setStep('produit'); }}
                    className="border-2 border-gray-200 rounded-xl p-4 text-left hover:border-[#1a3a5c] hover:bg-[#1a3a5c]/5 transition-all group"
                  >
                    <p className="font-semibold text-gray-800 group-hover:text-[#1a3a5c]">{GAMME_LABELS[g]}</p>
                    <p className="text-xs text-gray-400 mt-1">{recettes.filter(r => r.gamme === g).length} produit(s)</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'produit' && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <button onClick={() => setStep('gamme')} className="text-xs text-gray-500 hover:text-[#1a3a5c]">← Retour</button>
                <span className="text-xs text-gray-400">|</span>
                <span className="text-sm font-semibold text-[#1a3a5c]">{GAMME_LABELS[selectedGamme as Gamme]}</span>
              </div>
              <p className="text-sm text-gray-600">Sélectionnez le produit :</p>
              <div className="space-y-2">
                {produitsForGamme.map(r => (
                  <button
                    key={r.id}
                    onClick={() => handleSelectProduit(r.id)}
                    className="w-full flex items-center justify-between border border-gray-200 rounded-lg p-3 text-left hover:border-[#1a3a5c] hover:bg-[#1a3a5c]/5 transition-all group"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#1a3a5c] bg-[#1a3a5c]/5 px-1.5 py-0.5 rounded">{r.code}</span>
                        <span className="font-medium text-gray-800 text-sm">{r.designation}</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">{r.ingredients.filter(i => i.quantite > 0).length} ingrédients · {(r.grammages ?? []).length} grammage(s)</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-[#1a3a5c]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'grammage' && selectedRecette && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 mb-3">
                <button onClick={() => setStep('produit')} className="text-xs text-gray-500 hover:text-[#1a3a5c]">← Retour</button>
                <span className="text-xs text-gray-400">|</span>
                <span className="text-sm font-semibold text-[#1a3a5c]">{selectedRecette.designation}</span>
              </div>
              <p className="text-sm text-gray-600">Sélectionnez le grammage :</p>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {(selectedRecette.grammages ?? []).map(g => (
                  <button
                    key={g}
                    onClick={() => handleSelectGrammage(g)}
                    className={`border-2 rounded-xl py-3 px-2 text-center font-bold text-sm transition-all hover:border-[#1a3a5c] hover:bg-[#1a3a5c] hover:text-white ${selectedGrammage === g ? 'border-[#1a3a5c] bg-[#1a3a5c] text-white' : 'border-gray-200 text-gray-700 bg-white'}`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'form' && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2 mb-1">
                <button type="button" onClick={() => setStep('grammage')} className="text-xs text-gray-500 hover:text-[#1a3a5c]">← Retour</button>
                <span className="text-xs text-gray-400">|</span>
                <span className="text-sm font-semibold text-[#1a3a5c]">{form.produit}</span>
              </div>

              {/* Selected product summary */}
              <div className="bg-[#1a3a5c]/5 rounded-lg p-3 border border-[#1a3a5c]/10">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-[#1a3a5c]">{form.codeProduit}</span>
                  <span className="font-semibold text-[#1a3a5c] text-sm">{form.produit}</span>
                  {form.grammage && (
                    <span className="bg-[#e8b84b] text-[#1a3a5c] text-xs font-bold px-2 py-0.5 rounded-full">{form.grammage}</span>
                  )}
                  {selectedRecette && (
                    <span className="text-xs text-gray-500 ml-auto">{selectedRecette.ingredients.filter(i => i.quantite > 0).length} ing. · {selectedRecette.emballages.length} emb.</span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Nombre de mélanges *</label>
                  <div className="flex gap-2 items-center">
                    <input type="number" required min={1} step={1} value={form.quantitePrevue || ''} onChange={e => setForm({ ...form, quantitePrevue: parseInt(e.target.value) || 0, unite: 'mélange(s)' })} placeholder="ex: 3" className={INPUT} />
                    <span className="text-sm text-gray-500 whitespace-nowrap">mélange(s)</span>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Date de fabrication *</label>
                  <input type="date" required value={form.dateFabrication} onChange={e => setForm({ ...form, dateFabrication: e.target.value })} className={INPUT} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Opérateur</label>
                  <input value={form.operateur} onChange={e => setForm({ ...form, operateur: e.target.value })} className={INPUT} />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Responsable</label>
                  <input value={form.responsable} onChange={e => setForm({ ...form, responsable: e.target.value })} className={INPUT} />
                </div>
              </div>

              {/* Recipe ingredients info */}
              {selectedRecette && selectedRecette.ingredients.filter(i => i.quantite > 0).length > 0 && (
                <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                  <p className="text-xs font-semibold text-blue-700 mb-2">Ingrédients de la recette :</p>
                  <div className="grid grid-cols-2 gap-1">
                    {selectedRecette.ingredients.filter(i => i.quantite > 0).map(ing => (
                      <div key={ing.id} className="flex justify-between text-xs">
                        <span className="text-gray-700">{ing.designation}</span>
                        <span className="font-semibold text-blue-700">{ing.quantite} {ing.unite}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Lots MP */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-[#1a3a5c] text-sm mb-3">Lots MP utilisés</h4>
                <div className="flex gap-2 mb-3">
                  <select value={selectedMP} onChange={e => { setSelectedMP(e.target.value); setMpError(''); }} className={`${INPUT} flex-1`}>
                    <option value="">Sélectionner un lot MP...</option>
                    {matieresPremières.filter(m => m.statut === 'libere').map(m => (
                      <option key={m.id} value={m.id} disabled={m.quantiteDisponible <= 0}>
                        {m.lotInterne} — {m.designation} ({m.quantiteDisponible <= 0 ? '⚠ Épuisé' : `${m.quantiteDisponible} ${m.unite}`})
                      </option>
                    ))}
                  </select>
                  <input type="number" min={0} value={qteMP} onChange={e => setQteMP(parseFloat(e.target.value))} placeholder="Qté" className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-24" />
                  <button type="button" onClick={addLotMP} className="px-3 py-2 bg-[#e8b84b] text-[#1a3a5c] font-bold rounded-lg text-sm hover:bg-[#d4a83e]">+</button>
                </div>
                {mpError && (
                  <div className="mb-3 flex items-start gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2.5">
                    <span className="text-red-500 text-base leading-none mt-0.5">⚠</span>
                    <p className="text-xs text-red-700 font-medium">{mpError}</p>
                  </div>
                )}
                {form.lotsMP.length === 0 && <p className="text-xs text-gray-400 text-center py-2">Aucun lot MP ajouté</p>}
                <div className="space-y-1.5">
                  {form.lotsMP.map(l => (
                    <div key={l.lotMPId} className="flex items-center justify-between bg-blue-50 px-3 py-2 rounded-lg text-sm">
                      <div>
                        <span className="font-mono text-xs font-bold text-blue-700">{l.lotInterne}</span>
                        <span className="text-gray-600 ml-2">{l.designation}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-blue-700">{l.quantiteUtilisee} {l.unite}</span>
                        <button type="button" onClick={() => removeLotMP(l.lotMPId)} className="text-red-400 hover:text-red-600"><Trash2 className="w-3.5 h-3.5" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Notes</label>
                <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className={INPUT} />
              </div>
              <div className="flex gap-3 justify-end pt-2 border-t">
                <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
                <button type="submit" className="px-6 py-2 bg-[#1a3a5c] text-white text-sm font-medium rounded-lg hover:bg-[#0d2238]">Créer l'OF</button>
              </div>
            </form>
          )}
        </Modal>
      )}

      {confirmDeleteOF && (
        <Modal title="Confirmer la suppression" onClose={() => setConfirmDeleteOF(null)}>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-100 rounded-lg p-4">
              <p className="text-sm text-red-700 font-semibold">Êtes-vous sûr de vouloir supprimer cet ordre de fabrication ?</p>
              <p className="text-xs text-red-600 mt-1">Cette action est irréversible.</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-sm space-y-1">
              <p className="font-mono font-bold text-[#1a3a5c]">{confirmDeleteOF.numeroOF}</p>
              <p className="text-gray-700">{confirmDeleteOF.produit}{confirmDeleteOF.grammage && ` — ${confirmDeleteOF.grammage}`}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUT_CONFIG[confirmDeleteOF.statut]?.cls}`}>
                  {STATUT_CONFIG[confirmDeleteOF.statut]?.label}
                </span>
                <span className="text-xs text-gray-400">{confirmDeleteOF.quantitePrevue} {confirmDeleteOF.unite}</span>
              </div>
            </div>
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button onClick={() => setConfirmDeleteOF(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Annuler</button>
              <button onClick={() => { deleteOrdreFabrication(confirmDeleteOF.id); setConfirmDeleteOF(null); }}
                className="px-6 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors">
                Supprimer
              </button>
            </div>
          </div>
        </Modal>
      )}

      {showDetail && (
        <Modal title={`Détail OF — ${showDetail.numeroOF}`} onClose={() => setShowDetail(null)} wide>
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3">
              {[
                ['N° OF', showDetail.numeroOF], ['Produit', showDetail.produit], ['Code Produit', showDetail.codeProduit],
                ['Grammage', showDetail.grammage || '—'],
                ['Date', formatDate(showDetail.dateFabrication)], ['Nb. mélanges', `${showDetail.quantitePrevue} mélange(s)`],
                ['Opérateur', showDetail.operateur], ['Responsable', showDetail.responsable], ['Statut', STATUT_CONFIG[showDetail.statut]?.label],
              ].map(([k, v]) => (
                <div key={k} className="bg-gray-50 rounded-lg p-3">
                  <p className="text-xs text-gray-400 font-medium">{k}</p>
                  <p className="font-semibold text-gray-800">{v}</p>
                </div>
              ))}
            </div>
            <div>
              <h4 className="font-semibold text-[#1a3a5c] mb-2">Matières Premières</h4>
              <div className="space-y-1.5">
                {showDetail.lotsMP.map(l => (
                  <div key={l.lotMPId} className="flex justify-between bg-blue-50 px-3 py-2 rounded-lg">
                    <div>
                      <span className="font-mono text-xs font-bold text-blue-700">{l.lotInterne}</span>
                      <span className="text-gray-600 ml-2 text-xs">{l.designation}</span>
                    </div>
                    <span className="font-semibold text-blue-700 text-xs">{l.quantiteUtilisee} {l.unite}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
