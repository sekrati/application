import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import {
  LayoutDashboard, Package, Box, ClipboardList, Factory, Thermometer,
  Archive, Truck, Search, AlertTriangle, Printer, Users, BookOpen,
  LogOut, Menu, X, ChevronRight, Bell, ShieldCheck, Building2
} from 'lucide-react';

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard, roles: ['admin', 'qualite', 'production', 'expedition', 'magasin'] },
  { id: 'matieres-premieres', label: 'Matières Premières', icon: Package, roles: ['admin', 'qualite', 'magasin'] },
  { id: 'emballages', label: 'Emballages', icon: Box, roles: ['admin', 'qualite', 'magasin', 'production'] },
  { id: 'ordres-fabrication', label: 'Ordres de Fabrication', icon: ClipboardList, roles: ['admin', 'qualite', 'production'] },
  { id: 'production', label: 'Production', icon: Factory, roles: ['admin', 'qualite', 'production'] },
  { id: 'cuisson', label: 'Cuisson / CCP', icon: Thermometer, roles: ['admin', 'qualite', 'production'] },
  { id: 'stock-pf', label: 'Stock Produit Fini', icon: Archive, roles: ['admin', 'qualite', 'magasin', 'expedition'] },
  { id: 'expeditions', label: 'Expéditions', icon: Truck, roles: ['admin', 'qualite', 'expedition'] },
  { id: 'tracabilite', label: 'Traçabilité', icon: Search, roles: ['admin', 'qualite'] },
  { id: 'retrait-rappel', label: 'Retrait / Rappel', icon: AlertTriangle, roles: ['admin', 'qualite'] },
  { id: 'rapports', label: 'Rapports & Impression', icon: Printer, roles: ['admin', 'qualite'] },
  { id: 'utilisateurs', label: 'Utilisateurs', icon: Users, roles: ['admin'] },
  { id: 'recettes', label: 'Recettes', icon: BookOpen, roles: ['admin', 'qualite'] },
];

// Labels et couleurs des rôles lus dynamiquement depuis le store via useStore()


interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { currentUser, logout, currentModule, setCurrentModule, stockPF, matieresPremières, roles } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const alertCount = matieresPremières.filter(mp => {
    const days = Math.ceil((new Date(mp.dlc).getTime() - new Date().getTime()) / 86400000);
    return days <= 3 && days >= 0 && mp.statut === 'libere';
  }).length + stockPF.filter(s => s.statut === 'bloque').length;

  const filteredMenu = MENU_ITEMS.filter(item => {
    if (!currentUser) return false;
    // Permissions individuelles — priorité absolue
    if (currentUser.permissions && currentUser.permissions.length > 0) {
      return currentUser.permissions.includes(item.id);
    }
    // Modules définis par le rôle dynamique
    const roleDef = roles.find(r => r.id === currentUser.role);
    if (roleDef) return roleDef.modules.includes(item.id);
    // Fallback sur la liste statique
    return item.roles.includes(currentUser.role);
  });

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} transition-all duration-300 bg-gradient-to-b from-[#1a3a5c] to-[#0d2238] flex flex-col shadow-2xl z-50 flex-shrink-0`}>
        {/* Logo */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          {sidebarOpen && (
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-[#e8b84b] rounded-lg flex items-center justify-center shadow-lg">
                <ShieldCheck className="w-5 h-5 text-[#1a3a5c]" />
              </div>
              <div>
                <div className="text-white font-bold text-sm leading-tight">ALMARAI</div>
                <div className="text-[#e8b84b] text-xs font-medium">VIANDES</div>
              </div>
            </div>
          )}
          {!sidebarOpen && (
            <div className="w-8 h-8 bg-[#e8b84b] rounded-lg flex items-center justify-center mx-auto">
              <ShieldCheck className="w-4 h-4 text-[#1a3a5c]" />
            </div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-white/60 hover:text-white p-1 rounded transition-colors ml-auto">
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* System Label */}
        {sidebarOpen && (
          <div className="px-4 py-2 bg-[#e8b84b]/10 border-b border-white/5">
            <p className="text-[#e8b84b] text-xs font-semibold uppercase tracking-wider">Système de Traçabilité</p>
            <p className="text-white/40 text-xs">ISO 22000 • HACCP</p>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {filteredMenu.map(item => {
            const Icon = item.icon;
            const isActive = currentModule === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentModule(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group text-left
                  ${isActive
                    ? 'bg-[#e8b84b] text-[#1a3a5c] shadow-lg shadow-[#e8b84b]/20'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                title={!sidebarOpen ? item.label : ''}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-[#1a3a5c]' : ''}`} />
                {sidebarOpen && (
                  <>
                    <span className="text-sm font-medium flex-1 truncate">{item.label}</span>
                    {isActive && <ChevronRight className="w-3 h-3 flex-shrink-0" />}
                  </>
                )}
              </button>
            );
          })}
        </nav>

        {/* User Info */}
        {currentUser && (
          <div className="p-3 border-t border-white/10">
            {sidebarOpen ? (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#e8b84b] rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-[#1a3a5c] font-bold text-xs">{currentUser.prenom[0]}{currentUser.nom[0]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-medium truncate">{currentUser.prenom} {currentUser.nom}</p>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${roles.find(r => r.id === currentUser.role)?.color || 'bg-gray-100 text-gray-600'}`}>
                    {roles.find(r => r.id === currentUser.role)?.label || currentUser.role}
                  </span>
                </div>
                <button onClick={logout} className="text-white/40 hover:text-red-400 transition-colors p-1">
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button onClick={logout} className="w-full flex justify-center text-white/40 hover:text-red-400 transition-colors">
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-sm flex-shrink-0">
          <div className="flex items-center gap-3">
            <Building2 className="w-5 h-5 text-[#1a3a5c]" />
            <div>
              <h1 className="text-base font-bold text-[#1a3a5c]">
                {filteredMenu.find(m => m.id === currentModule)?.label || 'ALMARAI VIANDES'}
              </h1>
              <p className="text-xs text-gray-400">Système de Traçabilité Agroalimentaire</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1.5 bg-green-50 text-green-700 text-xs px-3 py-1.5 rounded-full border border-green-200">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              Système actif
            </div>
            {alertCount > 0 && (
              <button onClick={() => setCurrentModule('dashboard')} className="relative p-2 text-gray-500 hover:text-orange-500 transition-colors">
                <Bell className="w-5 h-5" />
                <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">{alertCount}</span>
              </button>
            )}
            <div className="w-8 h-8 bg-[#1a3a5c] rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">{currentUser?.prenom[0]}{currentUser?.nom[0]}</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
