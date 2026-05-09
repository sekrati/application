import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, AlertTriangle, FileText, Lock } from 'lucide-react';
import { formatDate } from '../utils/generators';
import { RetaitRappel } from '../types';
import { Modal } from './MatieresPremieresPage';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const STATUT_CONFIG = {
  ouvert: { label: 'Ouvert', cls: 'bg-red-100 text-red-700' },
  en_cours: { label: 'En cours', cls: 'bg-yellow-100 text-yellow-700' },
  clos: { label: 'Clos', cls: 'bg-gray-100 text-gray-600' },
};

const INPUT = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20';

export default function RetraitRappelPage() {
  const { retraitsRappels, addRetaitRappel, updateRetaitRappel, stockPF, bloquerLotPF, expeditions, currentUser } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [selected, setSelected] = useState<RetaitRappel | null>(null);
  const [form, setForm] = useState({
    type: 'retrait' as RetaitRappel['type'],
    motif: '', lotsBloquees: [] as string[], clientsConcernes: [] as string[],
    quantitesProduits: 0, quantitesExpediees: 0, quantitesRetournees: 0,
    statut: 'ouvert' as RetaitRappel['statut'],
    responsable: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '',
    dateOuverture: new Date().toISOString().split('T')[0], dateCloture: '',
    notes: '',
  });
  const [lotInput, setLotInput] = useState('');

  const canEdit = ['admin', 'qualite'].includes(currentUser?.role || '');

  const addLot = () => {
    if (!lotInput || form.lotsBloquees.includes(lotInput)) return;
    const stock = stockPF.find(s => s.lotProduitFini === lotInput);
    const exp = expeditions.filter(e => e.lignes.some(l => l.lotProduitFini === lotInput));
    const clients = exp.map(e => e.client).filter((v, i, a) => a.indexOf(v) === i);
    setForm({
      ...form,
      lotsBloquees: [...form.lotsBloquees, lotInput],
      clientsConcernes: [...new Set([...form.clientsConcernes, ...clients])],
      quantitesProduits: form.quantitesProduits + (stock?.quantiteEntree || 0),
      quantitesExpediees: form.quantitesExpediees + exp.reduce((a, e) => a + e.lignes.filter(l => l.lotProduitFini === lotInput).reduce((b, l) => b + l.quantite, 0), 0),
    });
    setLotInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Bloquer les lots
    form.lotsBloquees.forEach(lot => {
      const s = stockPF.find(s => s.lotProduitFini === lot);
      if (s) bloquerLotPF(s.id);
    });
    addRetaitRappel(form);
    setShowForm(false);
    resetForm();
  };

  const resetForm = () => setForm({
    type: 'retrait', motif: '', lotsBloquees: [], clientsConcernes: [],
    quantitesProduits: 0, quantitesExpediees: 0, quantitesRetournees: 0,
    statut: 'ouvert', responsable: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : '',
    dateOuverture: new Date().toISOString().split('T')[0], dateCloture: '', notes: '',
  });

  const generatePDF = (r: RetaitRappel) => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(26, 58, 92);
    doc.text('ALMARAI VIANDES', 14, 20);
    doc.setFontSize(14);
    doc.text(`Rapport de ${r.type === 'retrait' ? 'Retrait' : 'Rappel'} — ${r.numeroRapport}`, 14, 30);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Généré le : ${new Date().toLocaleDateString('fr-FR')}`, 14, 38);
    doc.line(14, 42, 196, 42);

    autoTable(doc, {
      startY: 46,
      head: [['Champ', 'Valeur']],
      body: [
        ['N° Rapport', r.numeroRapport],
        ['Type', r.type === 'retrait' ? 'RETRAIT' : 'RAPPEL'],
        ['Statut', r.statut],
        ['Motif', r.motif],
        ['Responsable', r.responsable],
        ['Date ouverture', formatDate(r.dateOuverture)],
        ['Qté produite', `${r.quantitesProduits} kg`],
        ['Qté expédiée', `${r.quantitesExpediees} kg`],
        ['Qté retournée', `${r.quantitesRetournees} kg`],
      ],
      styles: { fontSize: 9 },
      headStyles: { fillColor: [26, 58, 92] },
    });

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [['Lots bloqués']],
      body: r.lotsBloquees.map(l => [l]),
      headStyles: { fillColor: [220, 38, 38] },
    });

    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 10,
      head: [['Clients concernés']],
      body: r.clientsConcernes.map(c => [c]),
      headStyles: { fillColor: [234, 88, 12] },
    });

    if (r.notes) {
      const finalY = (doc as any).lastAutoTable.finalY + 10;
      doc.setFontSize(10);
      doc.text('Notes :', 14, finalY);
      doc.setFontSize(9);
      doc.text(r.notes, 14, finalY + 6);
    }

    doc.save(`${r.numeroRapport}-rapport.pdf`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1a3a5c]">Retrait / Rappel de Lots</h2>
          <p className="text-sm text-gray-400">Gestion des crises qualité ISO 22000</p>
        </div>
        {canEdit && (
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-lg hover:bg-red-700 transition-colors font-medium text-sm shadow-sm">
            <AlertTriangle className="w-4 h-4" /> Déclencher Retrait/Rappel
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-red-50 border border-red-100 text-red-700 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold">{retraitsRappels.filter(r => r.statut === 'ouvert').length}</p>
          <p className="text-xs font-medium mt-1">Ouverts</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-100 text-yellow-700 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold">{retraitsRappels.filter(r => r.statut === 'en_cours').length}</p>
          <p className="text-xs font-medium mt-1">En cours</p>
        </div>
        <div className="bg-gray-50 border border-gray-100 text-gray-600 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold">{retraitsRappels.filter(r => r.statut === 'clos').length}</p>
          <p className="text-xs font-medium mt-1">Clos</p>
        </div>
      </div>

      {/* List */}
      {retraitsRappels.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-10 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-green-500" />
          </div>
          <h3 className="font-semibold text-gray-600">Aucun retrait/rappel actif</h3>
          <p className="text-sm text-gray-400 mt-1">Votre système est conforme</p>
        </div>
      ) : (
        <div className="space-y-3">
          {retraitsRappels.map(r => (
            <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${r.type === 'rappel' ? 'bg-red-600 text-white' : 'bg-orange-500 text-white'}`}>{r.type.toUpperCase()}</span>
                    <span className="font-mono font-bold text-[#1a3a5c]">{r.numeroRapport}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${STATUT_CONFIG[r.statut]?.cls}`}>{STATUT_CONFIG[r.statut]?.label}</span>
                  </div>
                  <p className="text-sm text-gray-700 font-medium">{r.motif}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    Responsable : {r.responsable} | Ouvert le : {formatDate(r.dateOuverture)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => generatePDF(r)} className="flex items-center gap-1.5 text-xs bg-[#1a3a5c] text-white px-3 py-2 rounded-lg hover:bg-[#0d2238]">
                    <FileText className="w-3.5 h-3.5" /> PDF
                  </button>
                  {canEdit && r.statut !== 'clos' && (
                    <button onClick={() => updateRetaitRappel(r.id, { statut: 'clos', dateCloture: new Date().toISOString().split('T')[0] })} className="text-xs bg-gray-100 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-200">Clore</button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-4">
                <div className="bg-gray-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-gray-800">{r.quantitesProduits} kg</p>
                  <p className="text-xs text-gray-400">Produite</p>
                </div>
                <div className="bg-orange-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-orange-600">{r.quantitesExpediees} kg</p>
                  <p className="text-xs text-gray-400">Expédiée</p>
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <p className="text-lg font-bold text-green-600">{r.quantitesRetournees} kg</p>
                  <p className="text-xs text-gray-400">Retournée</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 mt-3">
                <div>
                  <p className="text-xs text-gray-400 font-medium mb-1 flex items-center gap-1"><Lock className="w-3 h-3" />Lots bloqués</p>
                  <div className="flex flex-wrap gap-1">
                    {r.lotsBloquees.map(l => <span key={l} className="text-xs bg-red-50 text-red-700 border border-red-100 px-2 py-0.5 rounded font-mono">{l}</span>)}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium mb-1">Clients concernés</p>
                  <div className="flex flex-wrap gap-1">
                    {r.clientsConcernes.map(c => <span key={c} className="text-xs bg-orange-50 text-orange-700 border border-orange-100 px-2 py-0.5 rounded">{c}</span>)}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <Modal title="Déclencher un Retrait / Rappel" onClose={() => { setShowForm(false); resetForm(); }} wide>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 font-medium flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              Cette action bloquera automatiquement tous les lots sélectionnés dans le stock.
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Type *</label>
                <select required value={form.type} onChange={e => setForm({ ...form, type: e.target.value as RetaitRappel['type'] })} className={INPUT}>
                  <option value="retrait">Retrait (non encore consommé)</option>
                  <option value="rappel">Rappel (déjà consommé/distribué)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Date ouverture</label>
                <input type="date" value={form.dateOuverture} onChange={e => setForm({ ...form, dateOuverture: e.target.value })} className={INPUT} />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Motif *</label>
                <textarea required value={form.motif} onChange={e => setForm({ ...form, motif: e.target.value })} rows={2} className={INPUT} placeholder="Décrire le motif du retrait/rappel..." />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Responsable</label>
                <input value={form.responsable} onChange={e => setForm({ ...form, responsable: e.target.value })} className={INPUT} />
              </div>
            </div>

            <div className="border border-red-200 rounded-lg p-4">
              <h4 className="font-semibold text-red-700 text-sm mb-3 flex items-center gap-2"><Lock className="w-4 h-4" />Lots à bloquer</h4>
              <div className="flex gap-2 mb-3">
                <select value={lotInput} onChange={e => setLotInput(e.target.value)} className={`${INPUT} flex-1`}>
                  <option value="">Sélectionner un lot PF...</option>
                  {stockPF.filter(s => s.statut !== 'bloque').map(s => (
                    <option key={s.id} value={s.lotProduitFini}>{s.lotProduitFini} — {s.produit}</option>
                  ))}
                </select>
                <button type="button" onClick={addLot} className="px-3 py-2 bg-red-600 text-white font-bold rounded-lg text-sm hover:bg-red-700">+</button>
              </div>
              {form.lotsBloquees.map(l => (
                <div key={l} className="flex items-center justify-between bg-red-50 border border-red-100 px-3 py-2 rounded-lg mb-1.5 text-sm">
                  <span className="font-mono font-bold text-red-700">{l}</span>
                  <button type="button" onClick={() => setForm({ ...form, lotsBloquees: form.lotsBloquees.filter(x => x !== l) })} className="text-red-400 text-xs">✕</button>
                </div>
              ))}
            </div>

            {form.clientsConcernes.length > 0 && (
              <div className="bg-orange-50 border border-orange-100 rounded-lg p-3">
                <p className="text-xs font-semibold text-orange-700 mb-2">Clients automatiquement détectés</p>
                <div className="flex flex-wrap gap-1">
                  {form.clientsConcernes.map(c => <span key={c} className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">{c}</span>)}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Notes</label>
              <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} rows={2} className={INPUT} />
            </div>
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button type="submit" className="px-6 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700">Déclencher</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
