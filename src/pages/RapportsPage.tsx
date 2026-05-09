import React from 'react';
import { useStore } from '../store/useStore';
import { Printer, FileText, Download, BarChart3, Package, Truck, Factory } from 'lucide-react';
import { formatDate } from '../utils/generators';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function RapportsPage() {
  const { matieresPremières, productions, stockPF, expeditions, ordresFabrication, cuissons } = useStore();

  const generateMPReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(26, 58, 92);
    doc.text('ALMARAI VIANDES — Rapport Matières Premières', 14, 20);
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 14, 27);

    autoTable(doc, {
      startY: 32,
      head: [['Lot Interne', 'Désignation', 'Fournisseur', 'Date Réception', 'DLC', 'Qté Init.', 'Qté Dispo', 'Chambre', 'Statut']],
      body: matieresPremières.map(mp => [
        mp.lotInterne, mp.designation, mp.fournisseurNom,
        formatDate(mp.dateReception), formatDate(mp.dlc),
        `${mp.quantiteInitiale} ${mp.unite}`, `${mp.quantiteDisponible} ${mp.unite}`,
        mp.chambre, mp.statut
      ]),
      styles: { fontSize: 7 },
      headStyles: { fillColor: [26, 58, 92] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    doc.save('rapport-matieres-premieres.pdf');
  };

  const generateProductionReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(26, 58, 92);
    doc.text('ALMARAI VIANDES — Rapport Production', 14, 20);
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 14, 27);

    autoTable(doc, {
      startY: 32,
      head: [['Lot PF', 'Produit', 'N° OF', 'Date Fab.', 'Cutter', 'Ligne', 'Four', 'Qté (kg)', 'Statut']],
      body: productions.map(p => [
        p.lotProduitFini, p.produit, p.numeroOF,
        formatDate(p.dateFabrication), p.cutter, p.ligneEmbossage, p.fourAutoclave,
        `${p.quantiteProduite} ${p.unite}`, p.statut
      ]),
      styles: { fontSize: 7 },
      headStyles: { fillColor: [26, 58, 92] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    doc.save('rapport-production.pdf');
  };

  const generateStockReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(26, 58, 92);
    doc.text('ALMARAI VIANDES — Rapport Stock Produits Finis', 14, 20);
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 14, 27);

    autoTable(doc, {
      startY: 32,
      head: [['Lot PF', 'Produit', 'Chambre', 'Date Fab.', 'DLC', 'Qté Entrée', 'Qté Dispo', 'Statut']],
      body: stockPF.map(s => [
        s.lotProduitFini, s.produit, s.chambre,
        formatDate(s.dateFabrication), formatDate(s.dlc),
        `${s.quantiteEntree} ${s.unite}`, `${s.quantiteDisponible} ${s.unite}`, s.statut
      ]),
      styles: { fontSize: 7 },
      headStyles: { fillColor: [26, 58, 92] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    doc.save('rapport-stock-pf.pdf');
  };

  const generateExpeditionReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(26, 58, 92);
    doc.text('ALMARAI VIANDES — Rapport Expéditions', 14, 20);
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, 14, 27);

    autoTable(doc, {
      startY: 32,
      head: [['N° BL', 'Client', 'Date', 'Camion', 'Chauffeur', 'Nb Lots', 'Qté Total (kg)', 'Statut']],
      body: expeditions.map(e => [
        e.numeroBL, e.client, formatDate(e.dateExpedition), e.camion, e.chauffeur,
        e.lignes.length,
        `${e.lignes.reduce((a, l) => a + l.quantite, 0)} kg`,
        e.statut
      ]),
      styles: { fontSize: 7 },
      headStyles: { fillColor: [26, 58, 92] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    doc.save('rapport-expeditions.pdf');
  };

  const generateCCPReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.setTextColor(26, 58, 92);
    doc.text('ALMARAI VIANDES — Rapport CCP / Cuissons HACCP', 14, 20);
    doc.setFontSize(9);
    doc.setTextColor(150);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')} | CCP-T1 : T° ≥ 75°C`, 14, 27);

    autoTable(doc, {
      startY: 32,
      head: [['Lot PF', 'Four', 'Chariots/Grilles', 'T°Cible', 'T°Réelle', 'Durée', 'H.Début', 'H.Fin', 'CCP']],
      body: cuissons.map(c => [
        c.lotProduitFini, c.fourAutoclave,
        `${c.nombreChariots}ch / ${c.nombreGrilles}gr`,
        `${c.temperatureCible}°C`, `${c.temperatureReelle}°C`,
        `${c.dureeMinutes}min`, c.heureDebut, c.heureFin,
        c.ccpValide ? '✓ OK' : '✗ NON'
      ]),
      styles: { fontSize: 7 },
      headStyles: { fillColor: [26, 58, 92] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
    doc.save('rapport-ccp-cuissons.pdf');
  };

  const generateFullReport = () => {
    const doc = new jsPDF('l', 'mm', 'a4');
    const w = 297;

    // Cover page
    doc.setFillColor(26, 58, 92);
    doc.rect(0, 0, w, 210, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(28);
    doc.text('ALMARAI VIANDES', w / 2, 70, { align: 'center' });
    doc.setFontSize(18);
    doc.text('Rapport Complet de Traçabilité', w / 2, 88, { align: 'center' });
    doc.setTextColor(232, 184, 75);
    doc.setFontSize(12);
    doc.text('ISO 22000 • HACCP • Système de Traçabilité', w / 2, 102, { align: 'center' });
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR')}`, w / 2, 120, { align: 'center' });

    // Summary
    doc.addPage();
    doc.setTextColor(26, 58, 92);
    doc.setFontSize(14);
    doc.text('Résumé Global', 14, 20);
    autoTable(doc, {
      startY: 26,
      head: [['Indicateur', 'Valeur']],
      body: [
        ['Total lots matières premières', matieresPremières.length],
        ['Lots MP libérés', matieresPremières.filter(m => m.statut === 'libere').length],
        ['Lots MP bloqués', matieresPremières.filter(m => m.statut === 'bloque').length],
        ['Total productions', productions.length],
        ['Total stock PF (kg dispo.)', stockPF.reduce((a, s) => a + s.quantiteDisponible, 0).toFixed(0)],
        ['Total expéditions', expeditions.length],
        ['Total cuissons enregistrées', cuissons.length],
        ['Cuissons conformes CCP', cuissons.filter(c => c.ccpValide).length],
      ],
      headStyles: { fillColor: [26, 58, 92] },
    });

    doc.save('rapport-complet-tracabilite.pdf');
  };

  const RAPPORTS = [
    { title: 'Matières Premières', description: 'Liste complète des lots MP réceptionnés', icon: Package, color: 'bg-blue-50 border-blue-200', iconColor: 'text-blue-600', action: generateMPReport, count: matieresPremières.length },
    { title: 'Productions', description: 'Historique des lots produits finis', icon: Factory, color: 'bg-green-50 border-green-200', iconColor: 'text-green-600', action: generateProductionReport, count: productions.length },
    { title: 'Stock Produits Finis', description: 'État actuel du stock PF', icon: BarChart3, color: 'bg-indigo-50 border-indigo-200', iconColor: 'text-indigo-600', action: generateStockReport, count: stockPF.length },
    { title: 'Expéditions', description: 'Bons de livraison et clients', icon: Truck, color: 'bg-purple-50 border-purple-200', iconColor: 'text-purple-600', action: generateExpeditionReport, count: expeditions.length },
    { title: 'CCP / Cuissons HACCP', description: 'Enregistrements températures CCP', icon: FileText, color: 'bg-orange-50 border-orange-200', iconColor: 'text-orange-600', action: generateCCPReport, count: cuissons.length },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-[#1a3a5c]">Rapports & Impression</h2>
        <p className="text-sm text-gray-400">Génération de rapports PDF ISO 22000 / HACCP</p>
      </div>

      {/* Full Report */}
      <div className="bg-gradient-to-r from-[#1a3a5c] to-[#0d4a7a] rounded-xl p-5 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg mb-1">Rapport Complet de Traçabilité</h3>
            <p className="text-blue-200 text-sm">Génère un rapport global incluant tous les modules — ISO 22000 / HACCP</p>
          </div>
          <button onClick={generateFullReport} className="flex items-center gap-2 bg-[#e8b84b] text-[#1a3a5c] font-bold px-5 py-2.5 rounded-lg hover:bg-[#d4a83e] transition-colors shadow-lg">
            <Download className="w-4 h-4" />
            Télécharger
          </button>
        </div>
      </div>

      {/* Individual Reports */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {RAPPORTS.map(r => {
          const Icon = r.icon;
          return (
            <div key={r.title} className={`bg-white rounded-xl border shadow-sm p-5 ${r.color}`}>
              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-lg bg-white flex items-center justify-center shadow-sm`}>
                  <Icon className={`w-5 h-5 ${r.iconColor}`} />
                </div>
                <span className="text-xs font-bold text-gray-500 bg-white px-2 py-0.5 rounded-full">{r.count} enreg.</span>
              </div>
              <h3 className="font-bold text-gray-800 mb-1">{r.title}</h3>
              <p className="text-xs text-gray-500 mb-4">{r.description}</p>
              <button onClick={r.action} className="w-full flex items-center justify-center gap-2 bg-[#1a3a5c] text-white text-sm font-medium py-2 rounded-lg hover:bg-[#0d2238] transition-colors">
                <Printer className="w-3.5 h-3.5" />
                Générer PDF
              </button>
            </div>
          );
        })}
      </div>

      {/* Statistics Cards */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
        <h3 className="font-bold text-[#1a3a5c] mb-4">Statistiques Générales</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Lots MP enregistrés', value: matieresPremières.length, sub: `${matieresPremières.filter(m => m.statut === 'libere').length} libérés` },
            { label: 'Productions totales', value: productions.length, sub: `${productions.filter(p => p.statut === 'libere').length} libérées` },
            { label: 'Ordres de Fabrication', value: ordresFabrication.length, sub: `${ordresFabrication.filter(o => o.statut === 'termine').length} terminés` },
            { label: 'Expéditions réalisées', value: expeditions.length, sub: `${expeditions.filter(e => e.statut === 'livre').length} livrées` },
          ].map(s => (
            <div key={s.label} className="text-center p-4 bg-gray-50 rounded-xl">
              <p className="text-3xl font-bold text-[#1a3a5c]">{s.value}</p>
              <p className="text-sm font-medium text-gray-600 mt-1">{s.label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
