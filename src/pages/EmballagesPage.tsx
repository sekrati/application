import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Search, Truck, Pencil } from 'lucide-react';
import { formatDate } from '../utils/generators';
import { Emballage, Fournisseur } from '../types';
import { Modal } from './MatieresPremieresPage';

const TYPES = [
  { value: 'film', label: 'Film' },
  { value: 'boyau', label: 'Boyau' },
  { value: 'carton', label: 'Carton' },
  { value: 'barquette', label: 'Barquette' },
  { value: 'autre', label: 'Autre' },
];

const STATUTS = { disponible: { label: 'Disponible', cls: 'bg-green-100 text-green-700' }, bloque: { label: 'Bloqué', cls: 'bg-red-100 text-red-700' }, epuise: { label: 'Épuisé', cls: 'bg-gray-100 text-gray-500' } };

const emptyForm = {
  lotEmballage: '', type: 'film' as Emballage['type'], designation: '', fournisseur: '',
  dateReception: new Date().toISOString().split('T')[0], dlc: '',
  quantiteInitiale: 0, quantiteDisponible: 0, unite: 'mètre',
  statut: 'disponible' as Emballage['statut'], notes: '',
};

const emptyFournisseurForm = {
  nom: '', code: '', contact: '', telephone: '', email: '', adresse: '',
  certifications: '', actif: true,
};

const INPUT = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20';

export default function EmballagesPage() {
  const { emballages, addEmballage, updateEmballage, fournisseurs, addFournisseur, updateFournisseur, currentUser } = useStore();
  const [activeTab, setActiveTab] = useState<'emballages' | 'fournisseurs'>('emballages');
  const [search, setSearch] = useState('');
  const [searchFournisseur, setSearchFournisseur] = useState('');

  // Emballage states
  const [showForm, setShowForm] = useState(false);
  const [editEmb, setEditEmb] = useState<Emballage | null>(null);
  const [form, setForm] = useState(emptyForm);

  // Fournisseur states
  const [showFournisseurForm, setShowFournisseurForm] = useState(false);
  const [editFournisseur, setEditFournisseur] = useState<Fournisseur | null>(null);
  const [fournisseurForm, setFournisseurForm] = useState(emptyFournisseurForm);

  const canEdit = ['admin', 'qualite', 'magasin'].includes(currentUser?.role || '') ||
    (currentUser?.permissions ?? []).includes('emballages');
  const canManageFournisseurs = currentUser?.role === 'admin' || currentUser?.role === 'achat' || (currentUser?.actionPermissions ?? []).includes('manage-fournisseurs');

  const filtered = emballages.filter(e =>
    e.designation.toLowerCase().includes(search.toLowerCase()) ||
    e.lotEmballage.toLowerCase().includes(search.toLowerCase()) ||
    e.fournisseur.toLowerCase().includes(search.toLowerCase())
  );

  const filteredFournisseurs = fournisseurs.filter(f =>
    f.nom.toLowerCase().includes(searchFournisseur.toLowerCase()) ||
    f.code.toLowerCase().includes(searchFournisseur.toLowerCase()) ||
    f.contact.toLowerCase().includes(searchFournisseur.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editEmb) {
      updateEmballage(editEmb.id, { ...form });
      setEditEmb(null);
    } else {
      addEmballage({ ...form, quantiteDisponible: form.quantiteInitiale });
    }
    setShowForm(false);
    setForm(emptyForm);
  };

  const openEditEmb = (emb: Emballage) => {
    setForm({
      lotEmballage: emb.lotEmballage, type: emb.type, designation: emb.designation,
      fournisseur: emb.fournisseur, dateReception: emb.dateReception, dlc: emb.dlc,
      quantiteInitiale: emb.quantiteInitiale, quantiteDisponible: emb.quantiteDisponible,
      unite: emb.unite, statut: emb.statut, notes: emb.notes,
    });
    setEditEmb(emb);
    setShowForm(true);
  };

  const handleSubmitFournisseur = (e: React.FormEvent) => {
    e.preventDefault();
    const certifs = fournisseurForm.certifications.split(',').map(s => s.trim()).filter(Boolean);
    if (editFournisseur) {
      updateFournisseur(editFournisseur.id, { ...fournisseurForm, certifications: certifs });
      setEditFournisseur(null);
    } else {
      addFournisseur({ ...fournisseurForm, certifications: certifs });
    }
    setShowFournisseurForm(false);
    setFournisseurForm(emptyFournisseurForm);
  };

  const openEditFournisseur = (f: Fournisseur) => {
    setFournisseurForm({
      nom: f.nom, code: f.code, contact: f.contact, telephone: f.telephone,
      email: f.email, adresse: f.adresse, certifications: f.certifications.join(', '), actif: f.actif,
    });
    setEditFournisseur(f);
    setShowFournisseurForm(true);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1a3a5c]">Gestion des Emballages</h2>
          <p className="text-sm text-gray-400">Films, Boyaux, Cartons, Barquettes et Fournisseurs</p>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            {activeTab === 'emballages' && (
              <button onClick={() => { setEditEmb(null); setForm(emptyForm); setShowForm(true); }}
                className="flex items-center gap-2 bg-[#1a3a5c] text-white px-4 py-2.5 rounded-lg hover:bg-[#0d2238] transition-colors font-medium text-sm shadow-sm">
                <Plus className="w-4 h-4" /> Nouveau Lot Emballage
              </button>
            )}
            {activeTab === 'fournisseurs' && canManageFournisseurs && (
              <button onClick={() => { setEditFournisseur(null); setFournisseurForm(emptyFournisseurForm); setShowFournisseurForm(true); }}
                className="flex items-center gap-2 bg-[#e8b84b] text-[#1a3a5c] px-4 py-2.5 rounded-lg hover:bg-[#d4a43a] transition-colors font-medium text-sm shadow-sm">
                <Plus className="w-4 h-4" /> Nouveau Fournisseur
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        <button onClick={() => setActiveTab('emballages')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'emballages' ? 'bg-white text-[#1a3a5c] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          Emballages
        </button>
        <button onClick={() => setActiveTab('fournisseurs')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${activeTab === 'fournisseurs' ? 'bg-white text-[#1a3a5c] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Truck className="w-3.5 h-3.5" /> Fournisseurs
          <span className="bg-[#1a3a5c]/10 text-[#1a3a5c] text-xs px-1.5 py-0.5 rounded-full font-semibold">{fournisseurs.length}</span>
        </button>
      </div>

      {/* ===== TAB EMBALLAGES ===== */}
      {activeTab === 'emballages' && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total', value: emballages.length, cls: 'bg-blue-50 text-blue-700 border-blue-100' },
              { label: 'Disponibles', value: emballages.filter(e => e.statut === 'disponible').length, cls: 'bg-green-50 text-green-700 border-green-100' },
              { label: 'Bloqués', value: emballages.filter(e => e.statut === 'bloque').length, cls: 'bg-red-50 text-red-700 border-red-100' },
              { label: 'Épuisés', value: emballages.filter(e => e.statut === 'epuise').length, cls: 'bg-gray-50 text-gray-600 border-gray-100' },
            ].map(s => (
              <div key={s.label} className={`rounded-lg p-3 border ${s.cls}`}>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs font-medium">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher lot, désignation, fournisseur..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#1a3a5c] text-white">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Lot Emballage</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Type</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Désignation</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Fournisseur</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Date Réception</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">DLC</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Quantité</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Statut</th>
                    {canEdit && <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 && <tr><td colSpan={9} className="text-center py-8 text-gray-400">Aucun résultat</td></tr>}
                  {filtered.map(e => (
                    <tr key={e.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3"><span className="font-mono text-xs font-bold text-[#1a3a5c] bg-[#1a3a5c]/5 px-2 py-0.5 rounded">{e.lotEmballage}</span></td>
                      <td className="px-4 py-3"><span className="text-xs bg-[#e8b84b]/10 text-[#1a3a5c] px-2 py-0.5 rounded-full font-medium">{TYPES.find(t => t.value === e.type)?.label}</span></td>
                      <td className="px-4 py-3 font-medium text-gray-800">{e.designation}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{e.fournisseur}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(e.dateReception)}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{formatDate(e.dlc)}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-gray-800">{e.quantiteDisponible}<span className="text-gray-400 text-xs">/{e.quantiteInitiale} {e.unite}</span></p>
                        <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                          <div className="bg-[#e8b84b] h-1.5 rounded-full" style={{ width: `${Math.min(100, (e.quantiteDisponible / e.quantiteInitiale) * 100)}%` }}></div>
                        </div>
                      </td>
                      <td className="px-4 py-3"><span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUTS[e.statut]?.cls}`}>{STATUTS[e.statut]?.label}</span></td>
                      {canEdit && (
                        <td className="px-4 py-3">
                          <button onClick={() => openEditEmb(e)} className="p-1.5 text-[#e8b84b] hover:bg-[#e8b84b]/10 rounded transition-colors" title="Modifier">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ===== TAB FOURNISSEURS ===== */}
      {activeTab === 'fournisseurs' && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { label: 'Total fournisseurs', value: fournisseurs.length, cls: 'bg-blue-50 text-blue-700 border-blue-100' },
              { label: 'Actifs', value: fournisseurs.filter(f => f.actif).length, cls: 'bg-green-50 text-green-700 border-green-100' },
              { label: 'Inactifs', value: fournisseurs.filter(f => !f.actif).length, cls: 'bg-gray-50 text-gray-500 border-gray-100' },
            ].map(s => (
              <div key={s.label} className={`rounded-lg border p-3 ${s.cls}`}>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs font-medium opacity-80">{s.label}</p>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={searchFournisseur} onChange={e => setSearchFournisseur(e.target.value)} placeholder="Rechercher fournisseur, code, contact..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20" />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#1a3a5c] text-white">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Code</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Nom</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Contact</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Téléphone</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Email</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Certifications</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Statut</th>
                    {canManageFournisseurs && <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredFournisseurs.length === 0 && (
                    <tr><td colSpan={8} className="text-center py-8 text-gray-400">Aucun fournisseur trouvé</td></tr>
                  )}
                  {filteredFournisseurs.map(f => (
                    <tr key={f.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <span className="font-mono text-xs font-bold text-[#1a3a5c] bg-[#1a3a5c]/5 px-2 py-0.5 rounded">{f.code}</span>
                      </td>
                      <td className="px-4 py-3 font-medium text-gray-800">{f.nom}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs">{f.contact}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs">{f.telephone || '—'}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs">{f.email || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          {f.certifications.map(c => (
                            <span key={c} className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-1.5 py-0.5 rounded-full">{c}</span>
                          ))}
                          {f.certifications.length === 0 && <span className="text-xs text-gray-400">—</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${f.actif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                          {f.actif ? 'Actif' : 'Inactif'}
                        </span>
                      </td>
                      {canManageFournisseurs && (
                        <td className="px-4 py-3">
                          <button onClick={() => openEditFournisseur(f)} className="p-1.5 text-[#e8b84b] hover:bg-[#e8b84b]/10 rounded transition-colors" title="Modifier">
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ===== MODAL Emballage ===== */}
      {showForm && (
        <Modal title={editEmb ? `Modifier — ${editEmb.lotEmballage}` : 'Nouveau Lot d\'Emballage'} onClose={() => { setShowForm(false); setEditEmb(null); setForm(emptyForm); }}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Référence Lot *</label>
                <input required value={form.lotEmballage} onChange={e => setForm({ ...form, lotEmballage: e.target.value })} className={INPUT} placeholder="EMB/FILM/2025-XXX" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Type *</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value as Emballage['type'] })} className={INPUT}>
                  {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Désignation *</label>
                <input required value={form.designation} onChange={e => setForm({ ...form, designation: e.target.value })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Fournisseur *</label>
                <select required value={form.fournisseur} onChange={e => setForm({ ...form, fournisseur: e.target.value })} className={INPUT}>
                  <option value="">Sélectionner...</option>
                  {fournisseurs.filter(f => f.actif).map(f => (
                    <option key={f.id} value={f.nom}>{f.nom}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Date Réception</label>
                <input type="date" value={form.dateReception} onChange={e => setForm({ ...form, dateReception: e.target.value })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">DLC</label>
                <input type="date" value={form.dlc} onChange={e => setForm({ ...form, dlc: e.target.value })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Quantité *</label>
                <input type="number" required min={0} value={form.quantiteInitiale} onChange={e => setForm({ ...form, quantiteInitiale: parseFloat(e.target.value) })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Unité</label>
                <select value={form.unite} onChange={e => setForm({ ...form, unite: e.target.value })} className={INPUT}>
                  {['mètre', 'kg', 'unité', 'rouleau', 'carton'].map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Statut</label>
                <select value={form.statut} onChange={e => setForm({ ...form, statut: e.target.value as Emballage['statut'] })} className={INPUT}>
                  <option value="disponible">Disponible</option>
                  <option value="bloque">Bloqué</option>
                  <option value="epuise">Épuisé</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Notes</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className={INPUT} />
            </div>
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button type="button" onClick={() => { setShowForm(false); setEditEmb(null); setForm(emptyForm); }} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button type="submit" className="px-6 py-2 bg-[#1a3a5c] text-white text-sm font-medium rounded-lg hover:bg-[#0d2238]">
                {editEmb ? 'Mettre à jour' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ===== MODAL Fournisseur ===== */}
      {showFournisseurForm && (
        <Modal title={editFournisseur ? `Modifier — ${editFournisseur.nom}` : 'Nouveau Fournisseur'} onClose={() => { setShowFournisseurForm(false); setEditFournisseur(null); setFournisseurForm(emptyFournisseurForm); }}>
          <form onSubmit={handleSubmitFournisseur} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Nom *</label>
                <input required value={fournisseurForm.nom} onChange={e => setFournisseurForm({ ...fournisseurForm, nom: e.target.value })} placeholder="ex: EMBALPACK SARL" className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Code *</label>
                <input required value={fournisseurForm.code} onChange={e => setFournisseurForm({ ...fournisseurForm, code: e.target.value })} placeholder="ex: EP001" className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Contact</label>
                <input value={fournisseurForm.contact} onChange={e => setFournisseurForm({ ...fournisseurForm, contact: e.target.value })} placeholder="ex: M. Hassan" className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Téléphone</label>
                <input value={fournisseurForm.telephone} onChange={e => setFournisseurForm({ ...fournisseurForm, telephone: e.target.value })} placeholder="ex: 0522 123 456" className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Email</label>
                <input type="email" value={fournisseurForm.email} onChange={e => setFournisseurForm({ ...fournisseurForm, email: e.target.value })} placeholder="contact@fournisseur.ma" className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Certifications</label>
                <input value={fournisseurForm.certifications} onChange={e => setFournisseurForm({ ...fournisseurForm, certifications: e.target.value })} placeholder="ISO 9001, HACCP (séparées par virgule)" className={INPUT} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Adresse</label>
              <input value={fournisseurForm.adresse} onChange={e => setFournisseurForm({ ...fournisseurForm, adresse: e.target.value })} placeholder="ex: Casablanca, Maroc" className={INPUT} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Statut</label>
              <select value={fournisseurForm.actif ? 'actif' : 'inactif'} onChange={e => setFournisseurForm({ ...fournisseurForm, actif: e.target.value === 'actif' })} className={INPUT}>
                <option value="actif">Actif</option>
                <option value="inactif">Inactif</option>
              </select>
            </div>
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button type="button" onClick={() => { setShowFournisseurForm(false); setEditFournisseur(null); setFournisseurForm(emptyFournisseurForm); }} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button type="submit" className="px-6 py-2 bg-[#e8b84b] text-[#1a3a5c] text-sm font-medium rounded-lg hover:bg-[#d4a43a]">
                {editFournisseur ? 'Mettre à jour' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
