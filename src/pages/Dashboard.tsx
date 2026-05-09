import { useStore } from '../store/useStore';
import {
  Package, Factory, Archive, Truck, CheckCircle,
  TrendingUp, Clock, BarChart3, Activity, ShieldAlert
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { getDaysUntilExpiry, formatDate } from '../utils/generators';

export default function Dashboard() {
  const { matieresPremières, productions, stockPF, expeditions, ordresFabrication, setCurrentModule } = useStore();

  const today = new Date().toISOString().split('T')[0];

  const stats = {
    mpTotal: matieresPremières.length,
    mpBloquees: matieresPremières.filter(m => m.statut === 'bloque').length,
    mpAlerte: matieresPremières.filter(m => getDaysUntilExpiry(m.dlc) <= 3 && getDaysUntilExpiry(m.dlc) >= 0 && m.statut !== 'bloque').length,
    productionsAujourdhui: productions.filter(p => p.dateFabrication === today).length,
    productionsTotal: productions.length,
    stockTotal: stockPF.reduce((acc, s) => acc + s.quantiteDisponible, 0),
    stockBloque: stockPF.filter(s => s.statut === 'bloque').length,
    expeditionsTotal: expeditions.length,
    expeditionsAujourdhui: expeditions.filter(e => e.dateExpedition === today).length,
    ofEnCours: ordresFabrication.filter(o => o.statut === 'en_cours').length,
  };

  const alertesDLC = matieresPremières
    .map(mp => ({ ...mp, joursRestants: getDaysUntilExpiry(mp.dlc) }))
    .filter(mp => mp.joursRestants <= 5 && mp.joursRestants >= 0)
    .sort((a, b) => a.joursRestants - b.joursRestants)
    .slice(0, 5);

  const recentProductions = [...productions].reverse().slice(0, 5);
  const recentExpeditions = [...expeditions].reverse().slice(0, 4);

  // Chart data
  const productionData = [
    { name: 'Lun', qty: 180 },
    { name: 'Mar', qty: 220 },
    { name: 'Mer', qty: 195 },
    { name: 'Jeu', qty: 260 },
    { name: 'Ven', qty: 240 },
    { name: 'Sam', qty: 150 },
  ];

  const stockData = [
    { name: 'Merguez', value: 35, color: '#1a3a5c' },
    { name: 'Saucisse', value: 25, color: '#e8b84b' },
    { name: 'Kefta', value: 20, color: '#10b981' },
    { name: 'Chipolata', value: 15, color: '#6366f1' },
    { name: 'Autre', value: 5, color: '#f59e0b' },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Bar */}
      <div className="bg-gradient-to-r from-[#1a3a5c] to-[#0d4a7a] rounded-xl p-4 flex items-center justify-between text-white shadow-lg">
        <div>
          <h2 className="text-lg font-bold">Tableau de Bord — Traçabilité</h2>
          <p className="text-blue-200 text-sm">{new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-lg">
          <Activity className="w-4 h-4 text-[#e8b84b]" />
          <span className="text-sm font-medium">ISO 22000 • HACCP</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard icon={Package} label="Matières Premières" value={stats.mpTotal} sub={`${stats.mpBloquees} bloqué(s)`} color="blue" alert={stats.mpBloquees > 0} onClick={() => setCurrentModule('matieres-premieres')} />
        <KpiCard icon={Factory} label="Productions" value={stats.productionsTotal} sub={`${stats.productionsAujourdhui} aujourd'hui`} color="green" onClick={() => setCurrentModule('production')} />
        <KpiCard icon={Archive} label="Stock PF (kg)" value={stats.stockTotal.toFixed(0)} sub={`${stats.stockBloque} lot(s) bloqué(s)`} color="indigo" alert={stats.stockBloque > 0} onClick={() => setCurrentModule('stock-pf')} />
        <KpiCard icon={Truck} label="Expéditions" value={stats.expeditionsTotal} sub={`${stats.expeditionsAujourdhui} aujourd'hui`} color="purple" onClick={() => setCurrentModule('expeditions')} />
      </div>

      {/* Alert Strip */}
      {(stats.mpAlerte > 0 || stats.mpBloquees > 0 || stats.stockBloque > 0) && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-red-800 font-semibold text-sm">Alertes actives</p>
            <div className="flex flex-wrap gap-3 mt-1">
              {stats.mpAlerte > 0 && <span className="text-xs text-red-700 bg-red-100 px-2 py-0.5 rounded-full">{stats.mpAlerte} MP proche DLC</span>}
              {stats.mpBloquees > 0 && <span className="text-xs text-red-700 bg-red-100 px-2 py-0.5 rounded-full">{stats.mpBloquees} lot(s) MP bloqué(s)</span>}
              {stats.stockBloque > 0 && <span className="text-xs text-red-700 bg-red-100 px-2 py-0.5 rounded-full">{stats.stockBloque} lot(s) PF bloqué(s)</span>}
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Production Chart */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-[#1a3a5c]">Production Hebdomadaire</h3>
              <p className="text-xs text-gray-400">Quantités produites (kg)</p>
            </div>
            <TrendingUp className="w-5 h-5 text-[#e8b84b]" />
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={productionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="qty" fill="#1a3a5c" radius={[4, 4, 0, 0]} name="Quantité (kg)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Stock Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-[#1a3a5c]">Répartition Stock</h3>
              <p className="text-xs text-gray-400">Par produit (%)</p>
            </div>
            <BarChart3 className="w-5 h-5 text-[#e8b84b]" />
          </div>
          <ResponsiveContainer width="100%" height={140}>
            <PieChart>
              <Pie data={stockData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value">
                {stockData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `${v}%`} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1 mt-2">
            {stockData.map(item => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-gray-600">{item.name}</span>
                </div>
                <span className="font-semibold text-gray-800">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* DLC Alerts */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#1a3a5c] flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-500" />
              Alertes DLC — Matières Premières
            </h3>
            <button onClick={() => setCurrentModule('matieres-premieres')} className="text-xs text-[#1a3a5c] hover:underline">Voir tout</button>
          </div>
          {alertesDLC.length === 0 ? (
            <div className="flex items-center gap-2 text-green-600 bg-green-50 px-4 py-3 rounded-lg">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">Aucune alerte DLC active</span>
            </div>
          ) : (
            <div className="space-y-2">
              {alertesDLC.map(mp => (
                <div key={mp.id} className={`flex items-center justify-between px-3 py-2.5 rounded-lg border ${mp.joursRestants <= 1 ? 'border-red-200 bg-red-50' : mp.joursRestants <= 3 ? 'border-orange-200 bg-orange-50' : 'border-yellow-200 bg-yellow-50'}`}>
                  <div>
                    <p className="text-sm font-medium text-gray-800 truncate max-w-[200px]">{mp.designation}</p>
                    <p className="text-xs text-gray-500">{mp.lotInterne}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${mp.joursRestants <= 1 ? 'bg-red-100 text-red-700' : mp.joursRestants <= 3 ? 'bg-orange-100 text-orange-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {mp.joursRestants === 0 ? 'Expire auj.' : `J-${mp.joursRestants}`}
                    </span>
                    <p className="text-xs text-gray-400 mt-0.5">DLC: {formatDate(mp.dlc)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Productions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-[#1a3a5c] flex items-center gap-2">
              <Factory className="w-4 h-4 text-[#1a3a5c]" />
              Dernières Productions
            </h3>
            <button onClick={() => setCurrentModule('production')} className="text-xs text-[#1a3a5c] hover:underline">Voir tout</button>
          </div>
          {recentProductions.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">Aucune production enregistrée</p>
          ) : (
            <div className="space-y-2">
              {recentProductions.map(p => (
                <div key={p.id} className="flex items-center justify-between px-3 py-2.5 bg-gray-50 rounded-lg border border-gray-100 hover:border-[#1a3a5c]/20 transition-colors">
                  <div>
                    <p className="text-sm font-semibold text-[#1a3a5c]">{p.lotProduitFini}</p>
                    <p className="text-xs text-gray-500">{p.produit}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${p.statut === 'libere' ? 'bg-green-100 text-green-700' : p.statut === 'bloque' ? 'bg-red-100 text-red-700' : p.statut === 'en_cours' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                      {p.statut === 'libere' ? '✓ Libéré' : p.statut === 'bloque' ? '✕ Bloqué' : p.statut === 'en_cours' ? '⟳ En cours' : p.statut}
                    </span>
                    <p className="text-xs text-gray-400 mt-0.5">{p.quantiteProduite} {p.unite}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
        <h3 className="font-bold text-[#1a3a5c] mb-4">Actions Rapides</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Réception MP', icon: Package, module: 'matieres-premieres', color: 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100' },
            { label: 'Créer OF', icon: ClipboardList, module: 'ordres-fabrication', color: 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' },
            { label: 'Traçabilité', icon: Activity, module: 'tracabilite', color: 'bg-[#1a3a5c]/5 text-[#1a3a5c] border-[#1a3a5c]/20 hover:bg-[#1a3a5c]/10' },
            { label: 'Expédition', icon: Truck, module: 'expeditions', color: 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100' },
          ].map(action => {
            const Icon = action.icon;
            return (
              <button key={action.module} onClick={() => setCurrentModule(action.module)} className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border font-medium text-sm transition-colors ${action.color}`}>
                <Icon className="w-4 h-4" />
                {action.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function KpiCard({ icon: Icon, label, value, sub, color, alert, onClick }: any) {
  const colors: Record<string, string> = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    indigo: 'from-[#1a3a5c] to-[#0d2238]',
    purple: 'from-purple-500 to-purple-600',
  };
  return (
    <button onClick={onClick} className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 text-left hover:shadow-md transition-shadow group w-full">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${colors[color]} flex items-center justify-center shadow-sm`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        {alert && <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>}
      </div>
      <p className="text-2xl font-bold text-[#1a3a5c] group-hover:text-[#0d4a7a] transition-colors">{value}</p>
      <p className="text-sm font-medium text-gray-600 mt-0.5">{label}</p>
      <p className={`text-xs mt-1 ${alert ? 'text-red-500 font-semibold' : 'text-gray-400'}`}>{sub}</p>
    </button>
  );
}

// Missing import fix
function ClipboardList({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
  );
}
