import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Search, Lock, Unlock, Eye } from 'lucide-react';
import { formatDate, getDaysUntilExpiry } from '../utils/generators';
import { StockProduitFini } from '../types';
import { Modal } from './MatieresPremieresPage';
import { QRCodeSVG } from 'qrcode.react';

const STATUT_CONFIG = {
  disponible: { label: 'Disponible', cls: 'bg-green-100 text-green-700' },
  bloque: { label: 'Bloqué', cls: 'bg-red-100 text-red-700' },
  expedie: { label: 'Expédié', cls: 'bg-blue-100 text-blue-700' },
  rappele: { label: 'Rappelé', cls: 'bg-orange-100 text-orange-700' },
};

export default function StockPFPage() {
  const { stockPF, bloquerLotPF, updateStockPF, currentUser } = useStore();
  const [search, setSearch] = useState('');
  const [filterStatut, setFilterStatut] = useState('all');
  const [showDetail, setShowDetail] = useState<StockProduitFini | null>(null);
  const [showQR, setShowQR] = useState<StockProduitFini | null>(null);

  const canEdit = ['admin', 'qualite'].includes(currentUser?.role || '');

  const filtered = stockPF.filter(s => {
    const matchSearch = s.lotProduitFini.toLowerCase().includes(search.toLowerCase()) ||
      s.produit.toLowerCase().includes(search.toLowerCase());
    const matchStatut = filterStatut === 'all' || s.statut === filterStatut;
    return matchSearch && matchStatut;
  });

  const totalDisponible = stockPF.filter(s => s.statut === 'disponible').reduce((acc, s) => acc + s.quantiteDisponible, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1a3a5c]">Stock Produits Finis</h2>
          <p className="text-sm text-gray-400">Gestion FIFO, statuts et chambres</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-lg border bg-blue-50 text-blue-700 border-blue-100 p-3">
          <p className="text-2xl font-bold">{stockPF.length}</p>
          <p className="text-xs font-medium">Total lots</p>
        </div>
        <div className="rounded-lg border bg-green-50 text-green-700 border-green-100 p-3">
          <p className="text-2xl font-bold">{totalDisponible.toFixed(0)}</p>
          <p className="text-xs font-medium">kg disponibles</p>
        </div>
        <div className="rounded-lg border bg-red-50 text-red-700 border-red-100 p-3">
          <p className="text-2xl font-bold">{stockPF.filter(s => s.statut === 'bloque').length}</p>
          <p className="text-xs font-medium">Lots bloqués</p>
        </div>
        <div className="rounded-lg border bg-orange-50 text-orange-700 border-orange-100 p-3">
          <p className="text-2xl font-bold">{stockPF.filter(s => getDaysUntilExpiry(s.dlc) <= 7 && getDaysUntilExpiry(s.dlc) >= 0).length}</p>
          <p className="text-xs font-medium">Alertes DLC ≤7j</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher lot, produit..." className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20" />
          </div>
          <select value={filterStatut} onChange={e => setFilterStatut(e.target.value)} className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20">
            <option value="all">Tous statuts</option>
            {Object.entries(STATUT_CONFIG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#1a3a5c] text-white">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Lot Produit Fini</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Produit</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Chambre</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Date Fab.</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">DLC</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Quantité</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Statut</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">FIFO</th>
                <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.length === 0 && <tr><td colSpan={9} className="text-center py-8 text-gray-400">Aucun stock</td></tr>}
              {filtered.sort((a, b) => new Date(a.dlc).getTime() - new Date(b.dlc).getTime()).map((s, idx) => {
                const days = getDaysUntilExpiry(s.dlc);
                const dlcAlert = days <= 7 && days >= 0;
                return (
                  <tr key={s.id} className={`hover:bg-gray-50 ${s.statut === 'bloque' ? 'bg-red-50/30' : ''}`}>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-bold text-[#1a3a5c] bg-[#e8b84b]/10 px-2 py-0.5 rounded border border-[#e8b84b]/30">{s.lotProduitFini}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-800">{s.produit}</p>
                      <p className="text-xs text-gray-400">{s.codeProduit}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{s.chambre}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{formatDate(s.dateFabrication)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${dlcAlert ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>
                        {formatDate(s.dlc)}{dlcAlert && ` (J-${days})`}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-gray-800">{s.quantiteDisponible}<span className="text-gray-400 text-xs">/{s.quantiteEntree} {s.unite}</span></p>
                      <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1">
                        <div className="bg-[#1a3a5c] h-1.5 rounded-full" style={{ width: `${Math.min(100, (s.quantiteDisponible / s.quantiteEntree) * 100)}%` }}></div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUT_CONFIG[s.statut]?.cls}`}>{STATUT_CONFIG[s.statut]?.label}</span>
                    </td>
                    <td className="px-4 py-3">
                      {idx === 0 && s.statut === 'disponible' && (
                        <span className="text-xs bg-[#e8b84b] text-[#1a3a5c] font-bold px-2 py-0.5 rounded-full">FIFO ▶</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setShowDetail(s)} className="p-1.5 text-[#1a3a5c] hover:bg-[#1a3a5c]/10 rounded"><Eye className="w-3.5 h-3.5" /></button>
                        <button onClick={() => setShowQR(s)} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded text-xs font-bold">QR</button>
                        {canEdit && s.statut === 'disponible' && (
                          <button onClick={() => bloquerLotPF(s.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded"><Lock className="w-3.5 h-3.5" /></button>
                        )}
                        {canEdit && s.statut === 'bloque' && (
                          <button onClick={() => updateStockPF(s.id, { statut: 'disponible' })} className="p-1.5 text-green-600 hover:bg-green-50 rounded"><Unlock className="w-3.5 h-3.5" /></button>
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

      {showDetail && (
        <Modal title={`Stock — ${showDetail.lotProduitFini}`} onClose={() => setShowDetail(null)} wide>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[
              ['Lot PF', showDetail.lotProduitFini], ['Produit', showDetail.produit], ['Code', showDetail.codeProduit],
              ['Chambre', showDetail.chambre], ['Date Fabrication', formatDate(showDetail.dateFabrication)],
              ['DLC', formatDate(showDetail.dlc)], ['Qté Entrée', `${showDetail.quantiteEntree} ${showDetail.unite}`],
              ['Qté Disponible', `${showDetail.quantiteDisponible} ${showDetail.unite}`],
              ['Statut', STATUT_CONFIG[showDetail.statut]?.label],
            ].map(([k, v]) => (
              <div key={k} className="bg-gray-50 rounded-lg p-3">
                <p className="text-xs text-gray-400 font-medium">{k}</p>
                <p className="font-semibold text-gray-800">{v}</p>
              </div>
            ))}
          </div>
        </Modal>
      )}

      {showQR && (
        <Modal title={`QR Code — ${showQR.lotProduitFini}`} onClose={() => setShowQR(null)}>
          <div className="flex flex-col items-center gap-4 py-4">
            <QRCodeSVG value={JSON.stringify({ lot: showQR.lotProduitFini, produit: showQR.produit, dlc: showQR.dlc, chambre: showQR.chambre })} size={200} level="H" />
            <div className="text-center">
              <p className="font-bold text-[#1a3a5c] text-xl font-mono">{showQR.lotProduitFini}</p>
              <p className="text-gray-600">{showQR.produit}</p>
              <p className="text-gray-400 text-xs mt-1">DLC : {formatDate(showQR.dlc)} | {showQR.chambre}</p>
              <p className="text-gray-400 text-xs">{showQR.quantiteDisponible} {showQR.unite} disponibles</p>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
