import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Search, Lock, Unlock, Eye, X, Pencil, Truck, Trash2 } from 'lucide-react';
import { getDaysUntilExpiry, formatDate } from '../utils/generators';
import { MatierePremiere, Fournisseur } from '../types';
import { QRCodeSVG } from 'qrcode.react';

const CATEGORIES = [
  { value: 'viande', label: 'Viande' },
  { value: 'epice', label: 'Épice' },
  { value: 'additif', label: 'Additif' },
  { value: 'boyau', label: 'Boyau' },
  { value: 'autre', label: 'Autre' },
];

const CHAMBRES = ['C1 - Réfrigération', 'C2 - Réfrigération', 'C3 - Salage', 'C4 - Négatif', 'MAG - Sec'];
const STATUTS = { libere: { label: 'Libéré', cls: 'bg-green-100 text-green-700' }, bloque: { label: 'Bloqué', cls: 'bg-red-100 text-red-700' }, en_attente: { label: 'En attente', cls: 'bg-yellow-100 text-yellow-700' }, epuise: { label: 'Épuisé', cls: 'bg-gray-100 text-gray-500' } };

const emptyMPForm = {
  lotFournisseur: '', fournisseurId: '', fournisseurNom: '', designation: '', categorie: 'viande' as MatierePremiere['categorie'],
  dateReception: new Date().toISOString().split('T')[0], dlc: '', quantiteInitiale: 0, quantiteDisponible: 0,
  unite: 'kg', chambre: 'C1 - Réfrigération', statut: 'libere' as MatierePremiere['statut'], temperature: 4, operateur: '', notes: '',
};

const emptyFournisseurForm = {
  nom: '', code: '', contact: '', telephone: '', email: '', adresse: '',
  certifications: '', actif: true,
};

export default function MatieresPremieresPage() {
  const { matieresPremières, addMatierePremiere, updateMatierePremiere, deleteMatierePremiere, bloquerLotMP, libererLotMP, fournisseurs, addFournisseur, updateFournisseur, currentUser } = useStore();
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('all');
  const [activeTab, setActiveTab] = useState<'mp' | 'fournisseurs'>('mp');
  const [confirmDeleteMP, setConfirmDeleteMP] = useState<MatierePremiere | null>(null);

  // MP form states
  const [showForm, setShowForm] = useState(false);
  const [editMP, setEditMP] = useState<MatierePremiere | null>(null);
  const [showDetail, setShowDetail] = useState<MatierePremiere | null>(null);
  const [showQR, setShowQR] = useState<MatierePremiere | null>(null);
  const [form, setForm] = useState(emptyMPForm);

  // Fournisseur form states
  const [showFournisseurForm, setShowFournisseurForm] = useState(false);
  const [editFournisseur, setEditFournisseur] = useState<Fournisseur | null>(null);
  const [fournisseurForm, setFournisseurForm] = useState(emptyFournisseurForm);
  const [searchFournisseur, setSearchFournisseur] = useState('');

  const canEdit = currentUser?.role !== 'expedition' && currentUser?.role !== 'achat';
  const canDeleteMP = currentUser?.role === 'admin' || (currentUser?.actionPermissions ?? []).includes('delete-mp');
  const canManageFournisseurs = currentUser?.role === 'admin' || currentUser?.role === 'achat' || (currentUser?.actionPermissions ?? []).includes('manage-fournisseurs');

  const filtered = matieresPremières.filter(mp => {
    const matchSearch = mp.designation.toLowerCase().includes(search.toLowerCase()) ||
      mp.lotInterne.toLowerCase().includes(search.toLowerCase()) ||
      mp.lotFournisseur.toLowerCase().includes(search.toLowerCase()) ||
      mp.fournisseurNom.toLowerCase().includes(search.toLowerCase());
    const matchStatut = filterStatut === 'all' || mp.statut === filterStatut;
    return matchSearch && matchStatut;
  });

  const filteredFournisseurs = fournisseurs.filter(f =>
    f.nom.toLowerCase().includes(searchFournisseur.toLowerCase()) ||
    f.code.toLowerCase().includes(searchFournisseur.toLowerCase()) ||
    f.contact.toLowerCase().includes(searchFournisseur.toLowerCase())
  );

  const handleSubmitMP = (e: React.FormEvent) => {
    e.preventDefault();
    if (editMP) {
      updateMatierePremiere(editMP.id, { ...form });
      setEditMP(null);
    } else {
      addMatierePremiere({ ...form, quantiteDisponible: form.quantiteInitiale, operateur: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '' });
    }
    setShowForm(false);
    setForm(emptyMPForm);
  };

  const openEditMP = (mp: MatierePremiere) => {
    setForm({
      lotFournisseur: mp.lotFournisseur, fournisseurId: mp.fournisseurId, fournisseurNom: mp.fournisseurNom,
      designation: mp.designation, categorie: mp.categorie, dateReception: mp.dateReception,
      dlc: mp.dlc, quantiteInitiale: mp.quantiteInitiale, quantiteDisponible: mp.quantiteDisponible,
      unite: mp.unite, chambre: mp.chambre, statut: mp.statut, temperature: mp.temperature,
      operateur: mp.operateur, notes: mp.notes,
    });
    setEditMP(mp);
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
          <h2 className="text-xl font-bold text-[#1a3a5c]">Gestion des Matières Premières</h2>
          <p className="text-sm text-gray-400">Réception, suivi FIFO, DLC, statuts et fournisseurs</p>
        </div>
        {canEdit && (
          <div className="flex gap-2">
            {activeTab === 'mp' && (
              <button onClick={() => { setEditMP(null); setForm(emptyMPForm); setShowForm(true); }}
                className="flex items-center gap-2 bg-[#1a3a5c] text-white px-4 py-2.5 rounded-lg hover:bg-[#0d2238] transition-colors font-medium text-sm shadow-sm">
                <Plus className="w-4 h-4" /> Nouvelle Réception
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
        <button onClick={() => setActiveTab('mp')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'mp' ? 'bg-white text-[#1a3a5c] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          Matières Premières
        </button>
        <button onClick={() => setActiveTab('fournisseurs')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${activeTab === 'fournisseurs' ? 'bg-white text-[#1a3a5c] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Truck className="w-3.5 h-3.5" /> Fournisseurs
          <span className="bg-[#1a3a5c]/10 text-[#1a3a5c] text-xs px-1.5 py-0.5 rounded-full font-semibold">{fournisseurs.length}</span>
        </button>
      </div>

      {/* ===== TAB MP ===== */}
      {activeTab === 'mp' && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Total lots', value: matieresPremières.length, cls: 'bg-blue-50 text-blue-700 border-blue-100' },
              { label: 'Libérés', value: matieresPremières.filter(m => m.statut === 'libere').length, cls: 'bg-green-50 text-green-700 border-green-100' },
              { label: 'Bloqués', value: matieresPremières.filter(m => m.statut === 'bloque').length, cls: 'bg-red-50 text-red-700 border-red-100' },
              { label: 'Alertes DLC', value: matieresPremières.filter(m => getDaysUntilExpiry(m.dlc) <= 3 && getDaysUntilExpiry(m.dlc) >= 0).length, cls: 'bg-orange-50 text-orange-700 border-orange-100' },
            ].map(s => (
              <div key={s.label} className={`rounded-lg border p-3 ${s.cls}`}>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs font-medium opacity-80">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Search & Filter */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher lot, désignation, fournisseur..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20" />
              </div>
              <select value={filterStatut} onChange={e => setFilterStatut(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20">
                <option value="all">Tous les statuts</option>
                <option value="libere">Libéré</option>
                <option value="bloque">Bloqué</option>
                <option value="en_attente">En attente</option>
              </select>
            </div>
          </div>

          {/* Table MP */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#1a3a5c] text-white">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">N° Lot Interne</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Désignation</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Fournisseur</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Réception</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">DLC</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Quantité</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Chambre</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Statut</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.length === 0 && (
                    <tr><td colSpan={9} className="text-center py-8 text-gray-400">Aucun résultat</td></tr>
                  )}
                  {filtered.map(mp => {
                    const days = getDaysUntilExpiry(mp.dlc);
                    const dlcAlert = days <= 3 && days >= 0;
                    const dlcExpired = days < 0;
                    return (
                      <tr key={mp.id} className={`hover:bg-gray-50 transition-colors ${mp.statut === 'bloque' ? 'bg-red-50/40' : ''}`}>
                        <td className="px-4 py-3">
                          <span className="font-mono text-xs font-bold text-[#1a3a5c] bg-[#1a3a5c]/5 px-2 py-0.5 rounded">{mp.lotInterne}</span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-800">{mp.designation}</p>
                          <p className="text-xs text-gray-400">{CATEGORIES.find(c => c.value === mp.categorie)?.label}</p>
                        </td>
                        <td className="px-4 py-3 text-gray-600 text-xs">{mp.fournisseurNom}</td>
                        <td className="px-4 py-3 text-gray-600 text-xs">{formatDate(mp.dateReception)}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${dlcExpired ? 'bg-red-100 text-red-700' : dlcAlert ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>
                            {formatDate(mp.dlc)}{dlcAlert && !dlcExpired && ` (J-${days})`}{dlcExpired && ' EXPIRÉ'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-gray-800">{mp.quantiteDisponible}<span className="text-gray-400 text-xs">/{mp.quantiteInitiale} {mp.unite}</span></p>
                          <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                            <div className="bg-[#1a3a5c] h-1.5 rounded-full" style={{ width: `${Math.min(100, (mp.quantiteDisponible / mp.quantiteInitiale) * 100)}%` }}></div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">{mp.chambre}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUTS[mp.statut]?.cls}`}>{STATUTS[mp.statut]?.label}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button onClick={() => setShowDetail(mp)} className="p-1.5 text-[#1a3a5c] hover:bg-[#1a3a5c]/10 rounded transition-colors" title="Détails"><Eye className="w-3.5 h-3.5" /></button>
                            <button onClick={() => setShowQR(mp)} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition-colors text-xs font-bold" title="QR Code">QR</button>
                            {canEdit && (
                              <button onClick={() => openEditMP(mp)} className="p-1.5 text-[#e8b84b] hover:bg-[#e8b84b]/10 rounded transition-colors" title="Modifier"><Pencil className="w-3.5 h-3.5" /></button>
                            )}
                            {canEdit && mp.statut === 'libere' && (
                              <button onClick={() => bloquerLotMP(mp.id)} className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors" title="Bloquer"><Lock className="w-3.5 h-3.5" /></button>
                            )}
                            {canEdit && mp.statut === 'bloque' && (
                              <button onClick={() => libererLotMP(mp.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors" title="Libérer"><Unlock className="w-3.5 h-3.5" /></button>
                            )}
                            {canDeleteMP && (
                              <button onClick={() => setConfirmDeleteMP(mp)} className="p-1.5 text-red-500 hover:bg-red-50 rounded transition-colors" title="Supprimer"><Trash2 className="w-3.5 h-3.5" /></button>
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
        </>
      )}

      {/* ===== TAB FOURNISSEURS ===== */}
      {activeTab === 'fournisseurs' && (
        <>
          {/* Stats fournisseurs */}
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

          {/* Search fournisseurs */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input value={searchFournisseur} onChange={e => setSearchFournisseur(e.target.value)} placeholder="Rechercher fournisseur, code, contact..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20" />
            </div>
          </div>

          {/* Table fournisseurs */}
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

      {/* ===== MODAL Nouvelle / Édition MP ===== */}
      {showForm && (
        <Modal title={editMP ? `Modifier — ${editMP.lotInterne}` : 'Nouvelle Réception — Matière Première'} onClose={() => { setShowForm(false); setEditMP(null); setForm(emptyMPForm); }}>
          <form onSubmit={handleSubmitMP} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Désignation *"><input required value={form.designation} onChange={e => setForm({ ...form, designation: e.target.value })} className={INPUT} /></Field>
              <Field label="Catégorie *">
                <select value={form.categorie} onChange={e => setForm({ ...form, categorie: e.target.value as MatierePremiere['categorie'] })} className={INPUT}>
                  {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </Field>
              <Field label="Fournisseur *">
                <select required value={form.fournisseurId} onChange={e => {
                  const f = fournisseurs.find(f => f.id === e.target.value);
                  setForm({ ...form, fournisseurId: e.target.value, fournisseurNom: f?.nom || '' });
                }} className={INPUT}>
                  <option value="">Sélectionner...</option>
                  {fournisseurs.filter(f => f.actif).map(f => <option key={f.id} value={f.id}>{f.nom}</option>)}
                </select>
              </Field>
              <Field label="N° Lot Fournisseur *"><input required value={form.lotFournisseur} onChange={e => setForm({ ...form, lotFournisseur: e.target.value })} className={INPUT} /></Field>
              <Field label="Date Réception *"><input type="date" required value={form.dateReception} onChange={e => setForm({ ...form, dateReception: e.target.value })} className={INPUT} /></Field>
              <Field label="DLC *"><input type="date" required value={form.dlc} onChange={e => setForm({ ...form, dlc: e.target.value })} className={INPUT} /></Field>
              <Field label="Quantité reçue *"><input type="number" required min={0} value={form.quantiteInitiale} onChange={e => setForm({ ...form, quantiteInitiale: parseFloat(e.target.value) })} className={INPUT} /></Field>
              <Field label="Unité">
                <select value={form.unite} onChange={e => setForm({ ...form, unite: e.target.value })} className={INPUT}>
                  {['kg', 'g', 'litre', 'mètre', 'unité', 'carton'].map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </Field>
              <Field label="Chambre stockage">
                <select value={form.chambre} onChange={e => setForm({ ...form, chambre: e.target.value })} className={INPUT}>
                  {CHAMBRES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Température (°C)"><input type="number" value={form.temperature} onChange={e => setForm({ ...form, temperature: parseFloat(e.target.value) })} className={INPUT} /></Field>
              <Field label="Statut">
                <select value={form.statut} onChange={e => setForm({ ...form, statut: e.target.value as MatierePremiere['statut'] })} className={INPUT}>
                  <option value="libere">Libéré</option>
                  <option value="en_attente">En attente d'analyse</option>
                  <option value="bloque">Bloqué</option>
                </select>
              </Field>
            </div>
            <Field label="Notes"><textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className={INPUT} /></Field>
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button type="button" onClick={() => { setShowForm(false); setEditMP(null); setForm(emptyMPForm); }} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Annuler</button>
              <button type="submit" className="px-6 py-2 bg-[#1a3a5c] text-white text-sm font-medium rounded-lg hover:bg-[#0d2238] transition-colors">
                {editMP ? 'Mettre à jour' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ===== MODAL Nouveau / Édition Fournisseur ===== */}
      {showFournisseurForm && (
        <Modal title={editFournisseur ? `Modifier — ${editFournisseur.nom}` : 'Nouveau Fournisseur'} onClose={() => { setShowFournisseurForm(false); setEditFournisseur(null); setFournisseurForm(emptyFournisseurForm); }}>
          <form onSubmit={handleSubmitFournisseur} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Field label="Nom *"><input required value={fournisseurForm.nom} onChange={e => setFournisseurForm({ ...fournisseurForm, nom: e.target.value })} placeholder="ex: MAROCVIANDE SARL" className={INPUT} /></Field>
              <Field label="Code *"><input required value={fournisseurForm.code} onChange={e => setFournisseurForm({ ...fournisseurForm, code: e.target.value })} placeholder="ex: MV001" className={INPUT} /></Field>
              <Field label="Contact"><input value={fournisseurForm.contact} onChange={e => setFournisseurForm({ ...fournisseurForm, contact: e.target.value })} placeholder="ex: M. Hassan" className={INPUT} /></Field>
              <Field label="Téléphone"><input value={fournisseurForm.telephone} onChange={e => setFournisseurForm({ ...fournisseurForm, telephone: e.target.value })} placeholder="ex: 0522 123 456" className={INPUT} /></Field>
              <Field label="Email"><input type="email" value={fournisseurForm.email} onChange={e => setFournisseurForm({ ...fournisseurForm, email: e.target.value })} placeholder="contact@fournisseur.ma" className={INPUT} /></Field>
              <Field label="Certifications">
                <input value={fournisseurForm.certifications} onChange={e => setFournisseurForm({ ...fournisseurForm, certifications: e.target.value })} placeholder="ISO 9001, HACCP (séparées par virgule)" className={INPUT} />
              </Field>
            </div>
            <Field label="Adresse"><input value={fournisseurForm.adresse} onChange={e => setFournisseurForm({ ...fournisseurForm, adresse: e.target.value })} placeholder="ex: Casablanca, Maroc" className={INPUT} /></Field>
            <Field label="Statut">
              <select value={fournisseurForm.actif ? 'actif' : 'inactif'} onChange={e => setFournisseurForm({ ...fournisseurForm, actif: e.target.value === 'actif' })} className={INPUT}>
                <option value="actif">Actif</option>
                <option value="inactif">Inactif</option>
              </select>
            </Field>
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button type="button" onClick={() => { setShowFournisseurForm(false); setEditFournisseur(null); setFournisseurForm(emptyFournisseurForm); }} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Annuler</button>
              <button type="submit" className="px-6 py-2 bg-[#e8b84b] text-[#1a3a5c] text-sm font-medium rounded-lg hover:bg-[#d4a43a] transition-colors">
                {editFournisseur ? 'Mettre à jour' : 'Enregistrer'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Detail Modal */}
      {showDetail && (
        <Modal title={`Détail — ${showDetail.lotInterne}`} onClose={() => setShowDetail(null)} wide>
          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              ['N° Lot Interne', showDetail.lotInterne],
              ['N° Lot Fournisseur', showDetail.lotFournisseur],
              ['Désignation', showDetail.designation],
              ['Catégorie', CATEGORIES.find(c => c.value === showDetail.categorie)?.label],
              ['Fournisseur', showDetail.fournisseurNom],
              ['Date Réception', formatDate(showDetail.dateReception)],
              ['DLC', formatDate(showDetail.dlc)],
              ['Qté Initiale', `${showDetail.quantiteInitiale} ${showDetail.unite}`],
              ['Qté Disponible', `${showDetail.quantiteDisponible} ${showDetail.unite}`],
              ['Chambre', showDetail.chambre],
              ['Température', `${showDetail.temperature}°C`],
              ['Statut', STATUTS[showDetail.statut]?.label],
              ['Opérateur', showDetail.operateur],
              ['Notes', showDetail.notes || '—'],
            ].map(([k, v]) => (
              <div key={k} className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400 font-medium">{k}</p>
                <p className="font-semibold text-gray-800 mt-0.5">{v}</p>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {/* Delete confirmation modal */}
      {confirmDeleteMP && (
        <Modal title="Confirmer la suppression" onClose={() => setConfirmDeleteMP(null)}>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-100 rounded-lg p-4">
              <p className="text-sm text-red-700 font-semibold">Êtes-vous sûr de vouloir supprimer ce lot ?</p>
              <p className="text-xs text-red-600 mt-1">Cette action est irréversible.</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 text-sm">
              <p className="font-mono font-bold text-[#1a3a5c]">{confirmDeleteMP.lotInterne}</p>
              <p className="text-gray-700">{confirmDeleteMP.designation}</p>
              <p className="text-gray-500 text-xs mt-0.5">{confirmDeleteMP.fournisseurNom} — {confirmDeleteMP.quantiteDisponible} {confirmDeleteMP.unite} disponible(s)</p>
            </div>
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button onClick={() => setConfirmDeleteMP(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">Annuler</button>
              <button onClick={() => { deleteMatierePremiere(confirmDeleteMP.id); setConfirmDeleteMP(null); }} className="px-6 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors">Supprimer</button>
            </div>
          </div>
        </Modal>
      )}

      {/* QR Modal */}
      {showQR && (
        <Modal title={`QR Code — ${showQR.lotInterne}`} onClose={() => setShowQR(null)}>
          <div className="flex flex-col items-center gap-4 py-4">
            <QRCodeSVG value={JSON.stringify({ lot: showQR.lotInterne, produit: showQR.designation, fournisseur: showQR.fournisseurNom, dlc: showQR.dlc })} size={200} level="H" />
            <div className="text-center">
              <p className="font-bold text-[#1a3a5c] text-lg">{showQR.lotInterne}</p>
              <p className="text-gray-600 text-sm">{showQR.designation}</p>
              <p className="text-gray-400 text-xs mt-1">DLC : {formatDate(showQR.dlc)}</p>
            </div>
            <button onClick={() => window.print()} className="px-4 py-2 bg-[#1a3a5c] text-white text-sm rounded-lg hover:bg-[#0d2238]">Imprimer</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

const INPUT = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-gray-600 mb-1">{label}</label>
      {children}
    </div>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${wide ? 'max-w-2xl' : 'max-w-xl'} max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white rounded-t-2xl">
          <h3 className="font-bold text-[#1a3a5c]">{title}</h3>
          <button onClick={onClose} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
