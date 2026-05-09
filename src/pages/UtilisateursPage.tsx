import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Edit2, Trash2, Shield, KeyRound, Eye, EyeOff, Lock, CheckSquare, Square, Users, Tag } from 'lucide-react';
import { User, Role } from '../types';
import { Modal } from './MatieresPremieresPage';

const ALL_MODULES = [
  { id: 'dashboard',          label: 'Tableau de bord',       group: 'Général' },
  { id: 'matieres-premieres', label: 'Matières Premières',    group: 'Réception' },
  { id: 'emballages',         label: 'Emballages',            group: 'Réception' },
  { id: 'ordres-fabrication', label: 'Ordres de Fabrication', group: 'Production' },
  { id: 'production',         label: 'Production',            group: 'Production' },
  { id: 'cuisson',            label: 'Cuisson / CCP',         group: 'Production' },
  { id: 'stock-pf',           label: 'Stock Produit Fini',    group: 'Stock' },
  { id: 'expeditions',        label: 'Expéditions',           group: 'Stock' },
  { id: 'tracabilite',        label: 'Traçabilité',           group: 'Qualité' },
  { id: 'retrait-rappel',     label: 'Retrait / Rappel',      group: 'Qualité' },
  { id: 'rapports',           label: 'Rapports & Impression', group: 'Qualité' },
  { id: 'utilisateurs',       label: 'Utilisateurs',          group: 'Administration' },
];
const MODULE_GROUPS = [...new Set(ALL_MODULES.map(m => m.group))];

const COLOR_OPTIONS = [
  { value: 'bg-red-100 text-red-700',       preview: 'bg-red-400',    label: 'Rouge' },
  { value: 'bg-blue-100 text-blue-700',     preview: 'bg-blue-400',   label: 'Bleu' },
  { value: 'bg-green-100 text-green-700',   preview: 'bg-green-400',  label: 'Vert' },
  { value: 'bg-purple-100 text-purple-700', preview: 'bg-purple-400', label: 'Violet' },
  { value: 'bg-orange-100 text-orange-700', preview: 'bg-orange-400', label: 'Orange' },
  { value: 'bg-yellow-100 text-yellow-700', preview: 'bg-yellow-400', label: 'Jaune' },
  { value: 'bg-pink-100 text-pink-700',     preview: 'bg-pink-400',   label: 'Rose' },
  { value: 'bg-teal-100 text-teal-700',     preview: 'bg-teal-400',   label: 'Turquoise' },
  { value: 'bg-indigo-100 text-indigo-700', preview: 'bg-indigo-400', label: 'Indigo' },
  { value: 'bg-gray-100 text-gray-700',     preview: 'bg-gray-400',   label: 'Gris' },
];

const INPUT = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20';
const emptyUserForm = { nom: '', prenom: '', email: '', role: '', actif: true, password: 'almarai2025' };
const emptyRoleForm = { label: '', color: COLOR_OPTIONS[1].value, modules: ['dashboard'] as string[] };

export default function UtilisateursPage() {
  const { users, addUser, updateUser, deleteUser, roles, addRole, updateRole, deleteRole, currentUser } = useStore();

  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');

  // User form
  const [showUserForm, setShowUserForm]   = useState(false);
  const [editUser, setEditUser]           = useState<User | null>(null);
  const [showPerms, setShowPerms]         = useState<User | null>(null);
  const [showPwdModal, setShowPwdModal]   = useState<User | null>(null);
  const [showAccess, setShowAccess]       = useState<User | null>(null);
  const [userForm, setUserForm]           = useState(emptyUserForm);
  const [showPwd, setShowPwd]             = useState(false);

  // Password change
  const [newPwd, setNewPwd]       = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [pwdError, setPwdError]   = useState('');

  // Access management
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [useCustomAccess, setUseCustomAccess] = useState(false);
  const [selectedActionPerms, setSelectedActionPerms] = useState<string[]>([]);

  // Role form
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [editRole, setEditRole]         = useState<Role | null>(null);
  const [roleForm, setRoleForm]         = useState(emptyRoleForm);

  const isAdmin = currentUser?.role === 'admin';

  // ---- User handlers ----
  const closeUserForm = () => { setShowUserForm(false); setEditUser(null); setUserForm(emptyUserForm); setShowPwd(false); };

  const handleSubmitUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (editUser) {
      updateUser(editUser.id, { nom: userForm.nom, prenom: userForm.prenom, email: userForm.email, role: userForm.role, actif: userForm.actif });
    } else {
      addUser(userForm);
    }
    closeUserForm();
  };

  const startEditUser = (user: User) => {
    setEditUser(user);
    setUserForm({ nom: user.nom, prenom: user.prenom, email: user.email, role: user.role, actif: user.actif, password: user.password || 'almarai2025' });
    setShowUserForm(true);
  };

  const openPwdModal = (user: User) => {
    setShowPwdModal(user); setNewPwd(''); setConfirmPwd(''); setPwdError(''); setShowNewPwd(false);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd.length < 6) { setPwdError('Minimum 6 caractères'); return; }
    if (newPwd !== confirmPwd) { setPwdError('Les mots de passe ne correspondent pas'); return; }
    updateUser(showPwdModal!.id, { password: newPwd });
    setShowPwdModal(null);
  };

  const openAccessModal = (user: User) => {
    const hasCustom = !!(user.permissions && user.permissions.length > 0);
    const roleModules = roles.find(r => r.id === user.role)?.modules || [];
    setUseCustomAccess(hasCustom);
    setSelectedModules(hasCustom ? user.permissions! : roleModules);
    setSelectedActionPerms(user.actionPermissions ?? []);
    setShowAccess(user);
  };

  const toggleModule = (id: string) =>
    setSelectedModules(prev => prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]);

  const handleSaveAccess = () => {
    if (!showAccess) return;
    updateUser(showAccess.id, {
      permissions: useCustomAccess ? selectedModules : undefined,
      actionPermissions: selectedActionPerms.length > 0 ? selectedActionPerms : undefined,
    });
    setShowAccess(null);
  };

  const toggleActionPerm = (id: string) =>
    setSelectedActionPerms(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);

  // ---- Role handlers ----
  const closeRoleForm = () => { setShowRoleForm(false); setEditRole(null); setRoleForm(emptyRoleForm); };

  const handleSubmitRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (editRole) {
      updateRole(editRole.id, { label: roleForm.label, color: roleForm.color, modules: roleForm.modules });
    } else {
      addRole({ label: roleForm.label, color: roleForm.color, modules: roleForm.modules });
    }
    closeRoleForm();
  };

  const startEditRole = (role: Role) => {
    setEditRole(role);
    setRoleForm({ label: role.label, color: role.color, modules: role.modules });
    setShowRoleForm(true);
  };

  const toggleRoleModule = (id: string) =>
    setRoleForm(prev => ({
      ...prev,
      modules: prev.modules.includes(id) ? prev.modules.filter(m => m !== id) : [...prev.modules, id],
    }));

  const selectedRoleDef = roles.find(r => r.id === userForm.role);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1a3a5c]">Gestion des Utilisateurs & Rôles</h2>
          <p className="text-sm text-gray-400">Contrôle d'accès par rôles personnalisés — ISO 22000</p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            {activeTab === 'users' && (
              <button onClick={() => { setEditUser(null); setUserForm({ ...emptyUserForm, role: roles[0]?.id || '' }); setShowUserForm(true); }}
                className="flex items-center gap-2 bg-[#1a3a5c] text-white px-4 py-2.5 rounded-lg hover:bg-[#0d2238] transition-colors font-medium text-sm shadow-sm">
                <Plus className="w-4 h-4" /> Nouvel Utilisateur
              </button>
            )}
            {activeTab === 'roles' && (
              <button onClick={() => { setEditRole(null); setRoleForm(emptyRoleForm); setShowRoleForm(true); }}
                className="flex items-center gap-2 bg-[#e8b84b] text-[#1a3a5c] px-4 py-2.5 rounded-lg hover:bg-[#d4a43a] transition-colors font-medium text-sm shadow-sm">
                <Plus className="w-4 h-4" /> Nouveau Rôle
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit">
        <button onClick={() => setActiveTab('users')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${activeTab === 'users' ? 'bg-white text-[#1a3a5c] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Users className="w-3.5 h-3.5" /> Utilisateurs
          <span className="bg-[#1a3a5c]/10 text-[#1a3a5c] text-xs px-1.5 py-0.5 rounded-full font-semibold">{users.length}</span>
        </button>
        <button onClick={() => setActiveTab('roles')}
          className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${activeTab === 'roles' ? 'bg-white text-[#1a3a5c] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
          <Tag className="w-3.5 h-3.5" /> Rôles
          <span className="bg-[#1a3a5c]/10 text-[#1a3a5c] text-xs px-1.5 py-0.5 rounded-full font-semibold">{roles.length}</span>
        </button>
      </div>

      {/* ===== TAB UTILISATEURS ===== */}
      {activeTab === 'users' && (
        <>
          {/* Role count cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
            {roles.map(r => (
              <div key={r.id} className={`rounded-lg border p-3 text-center ${r.color}`}>
                <p className="text-xl font-bold">{users.filter(u => u.role === r.id).length}</p>
                <p className="text-xs font-medium truncate">{r.label}</p>
              </div>
            ))}
          </div>

          {/* Users table */}
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#1a3a5c] text-white">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Utilisateur</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Email</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Rôle</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Accès</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Statut</th>
                    <th className="text-left px-4 py-3 font-semibold text-xs uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {users.map(user => {
                    const roleDef = roles.find(r => r.id === user.role);
                    const isSelf = user.id === currentUser?.id;
                    const hasCustom = !!(user.permissions?.length);
                    const modCount = hasCustom ? user.permissions!.length : (roleDef?.modules.length ?? 0);
                    return (
                      <tr key={user.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-[#1a3a5c] rounded-full flex items-center justify-center flex-shrink-0">
                              <span className="text-white text-xs font-bold">{user.prenom[0]}{user.nom[0]}</span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-800">{user.prenom} {user.nom}</p>
                              {isSelf && <span className="text-xs text-[#e8b84b] font-medium">← Vous</span>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-gray-500 text-xs">{user.email}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${roleDef?.color || 'bg-gray-100 text-gray-600'}`}>
                            {roleDef?.label || user.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${hasCustom ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'}`}>
                            {hasCustom ? `✦ Perso. (${modCount})` : `Rôle (${modCount})`}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${user.actif ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                            {user.actif ? '● Actif' : '○ Inactif'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <button onClick={() => setShowPerms(user)} className="p-1.5 text-[#1a3a5c] hover:bg-[#1a3a5c]/10 rounded" title="Voir permissions"><Shield className="w-3.5 h-3.5" /></button>
                            {isAdmin && <button onClick={() => openAccessModal(user)} className="p-1.5 text-purple-600 hover:bg-purple-50 rounded" title="Gérer accès"><Lock className="w-3.5 h-3.5" /></button>}
                            {(isAdmin || isSelf) && <button onClick={() => openPwdModal(user)} className="p-1.5 text-[#e8b84b] hover:bg-[#e8b84b]/10 rounded" title="Mot de passe"><KeyRound className="w-3.5 h-3.5" /></button>}
                            {isAdmin && <button onClick={() => startEditUser(user)} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded" title="Modifier"><Edit2 className="w-3.5 h-3.5" /></button>}
                            {isAdmin && !isSelf && <button onClick={() => deleteUser(user.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded" title="Supprimer"><Trash2 className="w-3.5 h-3.5" /></button>}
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

      {/* ===== TAB RÔLES ===== */}
      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {roles.map(role => (
            <div key={role.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${role.color}`}>{role.label}</span>
                  {role.systeme && <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">Système</span>}
                </div>
                <div className="flex gap-1">
                  <span className="text-xs text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full">{users.filter(u => u.role === role.id).length} utilisateur(s)</span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Modules accessibles</p>
                <div className="flex flex-wrap gap-1">
                  {role.modules.map(id => {
                    const mod = ALL_MODULES.find(m => m.id === id);
                    return <span key={id} className="text-xs bg-[#1a3a5c]/5 text-[#1a3a5c] px-2 py-0.5 rounded-full">{mod?.label || id}</span>;
                  })}
                </div>
              </div>

              {isAdmin && (
                <div className="flex gap-2 pt-2 border-t border-gray-50">
                  <button onClick={() => startEditRole(role)}
                    className="flex-1 text-xs font-medium py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600 flex items-center justify-center gap-1">
                    <Edit2 className="w-3 h-3" /> Modifier
                  </button>
                  {!role.systeme && (
                    <button onClick={() => deleteRole(role.id)}
                      className="flex-1 text-xs font-medium py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-500 flex items-center justify-center gap-1">
                      <Trash2 className="w-3 h-3" /> Supprimer
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ===== MODAL Créer / Modifier Rôle ===== */}
      {showRoleForm && (
        <Modal title={editRole ? `Modifier le rôle — ${editRole.label}` : 'Nouveau Rôle'} onClose={closeRoleForm} wide>
          <form onSubmit={handleSubmitRole} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Nom du rôle *</label>
                <input required value={roleForm.label} onChange={e => setRoleForm({ ...roleForm, label: e.target.value })}
                  placeholder="ex: Comptable, Responsable Froid, Chef d'équipe..." className={INPUT} />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-2">Couleur du badge</label>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map(c => (
                    <button key={c.value} type="button" onClick={() => setRoleForm({ ...roleForm, color: c.value })}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border-2 text-xs font-medium transition-all ${roleForm.color === c.value ? 'border-[#1a3a5c] scale-105' : 'border-transparent'}`}>
                      <span className={`w-3 h-3 rounded-full ${c.preview}`} />
                      {c.label}
                    </button>
                  ))}
                </div>
                {roleForm.label && (
                  <div className="mt-2">
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${roleForm.color}`}>Aperçu : {roleForm.label}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Module selection */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-semibold text-gray-600">Modules accessibles *</label>
                <div className="flex gap-2">
                  <button type="button" onClick={() => setRoleForm({ ...roleForm, modules: ALL_MODULES.map(m => m.id) })} className="text-xs text-green-600 hover:underline">Tout</button>
                  <button type="button" onClick={() => setRoleForm({ ...roleForm, modules: ['dashboard'] })} className="text-xs text-red-500 hover:underline">Réinitialiser</button>
                </div>
              </div>
              <div className="space-y-3">
                {MODULE_GROUPS.map(group => (
                  <div key={group}>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">{group}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {ALL_MODULES.filter(m => m.group === group).map(mod => {
                        const checked = roleForm.modules.includes(mod.id);
                        return (
                          <button key={mod.id} type="button" onClick={() => toggleRoleModule(mod.id)}
                            className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left text-sm transition-all ${
                              checked ? 'border-[#1a3a5c] bg-[#1a3a5c]/5 text-[#1a3a5c] font-medium' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                            }`}>
                            {checked ? <CheckSquare className="w-4 h-4 flex-shrink-0 text-[#1a3a5c]" /> : <Square className="w-4 h-4 flex-shrink-0 text-gray-300" />}
                            {mod.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-400 mt-2">{roleForm.modules.length} module(s) sélectionné(s)</p>
            </div>

            <div className="flex gap-3 justify-end pt-2 border-t">
              <button type="button" onClick={closeRoleForm} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button type="submit" className="px-6 py-2 bg-[#e8b84b] text-[#1a3a5c] text-sm font-semibold rounded-lg hover:bg-[#d4a43a]">
                {editRole ? 'Enregistrer' : 'Créer le rôle'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ===== MODAL Créer / Modifier Utilisateur ===== */}
      {showUserForm && (
        <Modal title={editUser ? `Modifier — ${editUser.prenom} ${editUser.nom}` : 'Nouvel Utilisateur'} onClose={closeUserForm}>
          <form onSubmit={handleSubmitUser} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Prénom *</label>
                <input required value={userForm.prenom} onChange={e => setUserForm({ ...userForm, prenom: e.target.value })} className={INPUT} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Nom *</label>
                <input required value={userForm.nom} onChange={e => setUserForm({ ...userForm, nom: e.target.value.toUpperCase() })} className={INPUT} />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Email *</label>
                <input type="email" required value={userForm.email} onChange={e => setUserForm({ ...userForm, email: e.target.value })} className={INPUT} />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-gray-600 mb-1">Rôle *</label>
                <select required value={userForm.role} onChange={e => setUserForm({ ...userForm, role: e.target.value })} className={INPUT}>
                  <option value="">— Sélectionner un rôle —</option>
                  {roles.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
                </select>
                {selectedRoleDef && (
                  <div className={`mt-2 text-xs px-3 py-2 rounded-lg ${selectedRoleDef.color}`}>
                    <span className="font-semibold">{selectedRoleDef.label}</span> — {selectedRoleDef.modules.length} module(s) accessibles
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedRoleDef.modules.map(id => {
                        const mod = ALL_MODULES.find(m => m.id === id);
                        return <span key={id} className="bg-white/60 px-1.5 py-0.5 rounded text-xs">• {mod?.label || id}</span>;
                      })}
                    </div>
                  </div>
                )}
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Statut</label>
                <select value={userForm.actif ? 'true' : 'false'} onChange={e => setUserForm({ ...userForm, actif: e.target.value === 'true' })} className={INPUT}>
                  <option value="true">Actif</option>
                  <option value="false">Inactif</option>
                </select>
              </div>
              {!editUser && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">Mot de passe *</label>
                  <div className="relative">
                    <input type={showPwd ? 'text' : 'password'} required value={userForm.password}
                      onChange={e => setUserForm({ ...userForm, password: e.target.value })} className={INPUT + ' pr-9'} />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400">
                      {showPwd ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              )}
            </div>
            {editUser && (
              <p className="text-xs text-gray-400 bg-gray-50 px-3 py-2 rounded-lg">
                Mot de passe → <KeyRound className="w-3 h-3 inline" /> &nbsp;|&nbsp; Accès modules → <Lock className="w-3 h-3 inline" />
              </p>
            )}
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button type="button" onClick={closeUserForm} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button type="submit" className="px-6 py-2 bg-[#1a3a5c] text-white text-sm font-medium rounded-lg hover:bg-[#0d2238]">{editUser ? 'Enregistrer' : 'Créer'}</button>
            </div>
          </form>
        </Modal>
      )}

      {/* ===== MODAL Changer mot de passe ===== */}
      {showPwdModal && (
        <Modal title={`Mot de passe — ${showPwdModal.prenom} ${showPwdModal.nom}`} onClose={() => setShowPwdModal(null)}>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-xs text-blue-700">
              Mot de passe actuel : <span className="font-mono font-bold">{showPwdModal.password || 'almarai2025'}</span>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Nouveau mot de passe *</label>
              <div className="relative">
                <input type={showNewPwd ? 'text' : 'password'} required value={newPwd}
                  onChange={e => { setNewPwd(e.target.value); setPwdError(''); }}
                  placeholder="Minimum 6 caractères" className={INPUT + ' pr-9'} />
                <button type="button" onClick={() => setShowNewPwd(!showNewPwd)} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400">
                  {showNewPwd ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Confirmer *</label>
              <input type={showNewPwd ? 'text' : 'password'} required value={confirmPwd}
                onChange={e => { setConfirmPwd(e.target.value); setPwdError(''); }}
                placeholder="Répéter" className={INPUT} />
            </div>
            {pwdError && <p className="text-xs text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-lg">{pwdError}</p>}
            {newPwd && confirmPwd && newPwd === confirmPwd && newPwd.length >= 6 && (
              <p className="text-xs text-green-600 bg-green-50 border border-green-200 px-3 py-2 rounded-lg">✓ Les mots de passe correspondent</p>
            )}
            <div className="flex gap-3 justify-end pt-2 border-t">
              <button type="button" onClick={() => setShowPwdModal(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button type="submit" className="px-6 py-2 bg-[#1a3a5c] text-white text-sm font-medium rounded-lg hover:bg-[#0d2238] flex items-center gap-2">
                <KeyRound className="w-4 h-4" /> Changer
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ===== MODAL Gérer accès modules ===== */}
      {showAccess && (
        <Modal title={`Accès modules — ${showAccess.prenom} ${showAccess.nom}`} onClose={() => setShowAccess(null)} wide>
          <div className="space-y-4">
            <div className={`flex items-center justify-between p-3 rounded-lg border-2 ${useCustomAccess ? 'border-purple-300 bg-purple-50' : 'border-gray-200 bg-gray-50'}`}>
              <div>
                <p className="text-sm font-semibold text-gray-800">Accès personnalisé</p>
                <p className="text-xs text-gray-500">
                  {useCustomAccess ? 'Modules choisis manuellement' : `Défini par le rôle : ${roles.find(r => r.id === showAccess.role)?.label}`}
                </p>
              </div>
              <button onClick={() => {
                const next = !useCustomAccess;
                setUseCustomAccess(next);
                if (next) setSelectedModules(roles.find(r => r.id === showAccess.role)?.modules || []);
              }} className={`relative w-12 h-6 rounded-full transition-colors ${useCustomAccess ? 'bg-purple-600' : 'bg-gray-300'}`}>
                <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${useCustomAccess ? 'translate-x-6' : 'translate-x-0.5'}`} />
              </button>
            </div>
            {useCustomAccess && (
              <>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-gray-500">{selectedModules.length}/{ALL_MODULES.length} modules</p>
                  <div className="flex gap-2">
                    <button onClick={() => setSelectedModules(roles.find(r => r.id === showAccess.role)?.modules || [])} className="text-xs text-blue-600 hover:underline">Défauts du rôle</button>
                    <button onClick={() => setSelectedModules(ALL_MODULES.map(m => m.id))} className="text-xs text-green-600 hover:underline">Tout</button>
                    <button onClick={() => setSelectedModules([])} className="text-xs text-red-500 hover:underline">Aucun</button>
                  </div>
                </div>
                <div className="space-y-3">
                  {MODULE_GROUPS.map(group => (
                    <div key={group}>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1.5">{group}</p>
                      <div className="grid grid-cols-2 gap-2">
                        {ALL_MODULES.filter(m => m.group === group).map(mod => {
                          const checked = selectedModules.includes(mod.id);
                          return (
                            <button key={mod.id} type="button" onClick={() => toggleModule(mod.id)}
                              className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-left text-sm transition-all ${
                                checked ? 'border-[#1a3a5c] bg-[#1a3a5c]/5 text-[#1a3a5c] font-medium' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                              }`}>
                              {checked ? <CheckSquare className="w-4 h-4 flex-shrink-0 text-[#1a3a5c]" /> : <Square className="w-4 h-4 flex-shrink-0 text-gray-300" />}
                              {mod.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
            {!useCustomAccess && (
              <div className="space-y-1.5">
                {(roles.find(r => r.id === showAccess.role)?.modules || []).map(id => {
                  const mod = ALL_MODULES.find(m => m.id === id);
                  return <div key={id} className="flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-lg text-sm text-gray-600"><CheckSquare className="w-4 h-4 text-green-500" />{mod?.label || id}</div>;
                })}
              </div>
            )}
            {/* Action permissions */}
            <div className="border-t pt-4">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Permissions d'actions</p>
              <div className="space-y-2">
                {[
                  { id: 'manage-fournisseurs', label: 'Ajouter / Modifier des fournisseurs', desc: 'MP et Emballages' },
                  { id: 'delete-mp', label: 'Supprimer une matière première', desc: 'Action irréversible' },
                  { id: 'delete-of', label: 'Supprimer un ordre de fabrication', desc: 'Action irréversible' },
                ].map(perm => {
                  const checked = selectedActionPerms.includes(perm.id);
                  return (
                    <button key={perm.id} type="button" onClick={() => toggleActionPerm(perm.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border text-left transition-all ${
                        checked ? 'border-[#e8b84b] bg-[#e8b84b]/10 text-[#1a3a5c]' : 'border-gray-200 bg-white text-gray-500 hover:border-gray-300'
                      }`}>
                      {checked ? <CheckSquare className="w-4 h-4 flex-shrink-0 text-[#e8b84b]" /> : <Square className="w-4 h-4 flex-shrink-0 text-gray-300" />}
                      <div>
                        <p className="text-sm font-medium">{perm.label}</p>
                        <p className="text-xs text-gray-400">{perm.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex gap-3 justify-end pt-2 border-t">
              <button onClick={() => setShowAccess(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button onClick={handleSaveAccess} className="px-6 py-2 bg-[#1a3a5c] text-white text-sm font-medium rounded-lg hover:bg-[#0d2238]">Enregistrer</button>
            </div>
          </div>
        </Modal>
      )}

      {/* Permissions Modal */}
      {showPerms && (
        <Modal title={`Permissions — ${showPerms.prenom} ${showPerms.nom}`} onClose={() => setShowPerms(null)}>
          <div className="space-y-3">
            <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full ${roles.find(r => r.id === showPerms.role)?.color || 'bg-gray-100 text-gray-600'}`}>
              {roles.find(r => r.id === showPerms.role)?.label || showPerms.role}
            </span>
            {showPerms.permissions?.length ? (
              <p className="text-xs text-purple-700 bg-purple-50 border border-purple-200 px-3 py-2 rounded-lg">✦ Accès personnalisé actif</p>
            ) : null}
            <div className="space-y-2">
              {(showPerms.permissions?.length ? showPerms.permissions : (roles.find(r => r.id === showPerms.role)?.modules || [])).map(id => {
                const mod = ALL_MODULES.find(m => m.id === id);
                return (
                  <div key={id} className="flex items-center gap-2 bg-green-50 px-3 py-2 rounded-lg text-sm text-green-700">
                    <span>✓</span> {mod?.label || id}
                  </div>
                );
              })}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
