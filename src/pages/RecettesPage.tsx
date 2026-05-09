import { useState } from 'react';
import { useStore } from '../store/useStore';
import { Plus, Pencil, Trash2, Save, X, ChevronDown, ChevronUp, BookOpen } from 'lucide-react';
import { Recette, RecetteIngredient, RecetteEmballage, Gamme } from '../types';

const GAMMES: { id: Gamme; label: string; color: string }[] = [
  { id: 'luncheon',    label: 'Luncheon',    color: 'bg-blue-100 text-blue-700 border-blue-200' },
  { id: 'mortadelle',  label: 'Mortadelle',  color: 'bg-orange-100 text-orange-700 border-orange-200' },
  { id: 'saucisson',   label: 'Saucisson',   color: 'bg-red-100 text-red-700 border-red-200' },
  { id: 'haute_gamme', label: 'Haute Gamme', color: 'bg-purple-100 text-purple-700 border-purple-200' },
];

const INPUT = 'w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]/20';

function mkId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

function blankRecette(): Omit<Recette, 'id' | 'updatedAt'> {
  return {
    code: '', designation: '', gamme: 'luncheon', grammages: [],
    ingredients: [{ id: mkId(), designation: '', quantite: 0, unite: 'kg' }],
    emballages: [{ id: mkId(), designation: '', quantite: 0, unite: 'unité' }],
  };
}

interface EditState {
  recetteId: string | null; // null = new
  form: Omit<Recette, 'id' | 'updatedAt'>;
}

export default function RecettesPage() {
  const { recettes, addRecette, updateRecette, deleteRecette, currentUser } = useStore();
  const isAdmin = currentUser?.role === 'admin';

  const [activeGamme, setActiveGamme] = useState<Gamme | 'all'>('all');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [edit, setEdit] = useState<EditState | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const filtered = activeGamme === 'all' ? recettes : recettes.filter(r => r.gamme === activeGamme);

  function startCreate() {
    setEdit({ recetteId: null, form: blankRecette() });
  }

  function startEdit(r: Recette) {
    setEdit({
      recetteId: r.id,
      form: { code: r.code, designation: r.designation, gamme: r.gamme, grammages: [...(r.grammages ?? [])], ingredients: r.ingredients.map(i => ({ ...i })), emballages: r.emballages.map(e => ({ ...e })) },
    });
  }

  function saveEdit() {
    if (!edit) return;
    if (edit.recetteId) {
      updateRecette(edit.recetteId, edit.form);
    } else {
      addRecette(edit.form);
    }
    setEdit(null);
  }

  function updateIngredient(idx: number, field: keyof RecetteIngredient, value: string | number) {
    if (!edit) return;
    const ingredients = edit.form.ingredients.map((ing, i) => i === idx ? { ...ing, [field]: value } : ing);
    setEdit({ ...edit, form: { ...edit.form, ingredients } });
  }

  function addIngredient() {
    if (!edit) return;
    setEdit({ ...edit, form: { ...edit.form, ingredients: [...edit.form.ingredients, { id: mkId(), designation: '', quantite: 0, unite: 'kg' }] } });
  }

  function removeIngredient(idx: number) {
    if (!edit) return;
    setEdit({ ...edit, form: { ...edit.form, ingredients: edit.form.ingredients.filter((_, i) => i !== idx) } });
  }

  function updateEmballage(idx: number, field: keyof RecetteEmballage, value: string | number) {
    if (!edit) return;
    const emballages = edit.form.emballages.map((e, i) => i === idx ? { ...e, [field]: value } : e);
    setEdit({ ...edit, form: { ...edit.form, emballages } });
  }

  function addEmballage() {
    if (!edit) return;
    setEdit({ ...edit, form: { ...edit.form, emballages: [...edit.form.emballages, { id: mkId(), designation: '', quantite: 0, unite: 'unité' }] } });
  }

  function removeEmballage(idx: number) {
    if (!edit) return;
    setEdit({ ...edit, form: { ...edit.form, emballages: edit.form.emballages.filter((_, i) => i !== idx) } });
  }

  const gammeConfig = (g: Gamme) => GAMMES.find(x => x.id === g)!;

  if (edit) {
    return (
      <div className="space-y-5 max-w-3xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#1a3a5c]">{edit.recetteId ? 'Modifier la recette' : 'Nouvelle recette'}</h2>
            <p className="text-sm text-gray-400">Remplissez les informations de la recette</p>
          </div>
          <button onClick={() => setEdit(null)} className="text-gray-400 hover:text-gray-600 p-2"><X className="w-5 h-5" /></button>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Code *</label>
              <input value={edit.form.code} onChange={e => setEdit({ ...edit, form: { ...edit.form, code: e.target.value } })} className={INPUT} placeholder="ex: LBF" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Désignation *</label>
              <input value={edit.form.designation} onChange={e => setEdit({ ...edit, form: { ...edit.form, designation: e.target.value } })} className={INPUT} placeholder="Nom du produit" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Gamme *</label>
              <select value={edit.form.gamme} onChange={e => setEdit({ ...edit, form: { ...edit.form, gamme: e.target.value as Gamme } })} className={INPUT}>
                {GAMMES.map(g => <option key={g.id} value={g.id}>{g.label}</option>)}
              </select>
            </div>
          </div>

          {/* Grammages */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-[#1a3a5c] text-sm">Grammages disponibles</h3>
              <button type="button" onClick={() => setEdit({ ...edit, form: { ...edit.form, grammages: [...edit.form.grammages, ''] } })} className="flex items-center gap-1 text-xs text-[#1a3a5c] hover:text-[#e8b84b] font-semibold">
                <Plus className="w-3.5 h-3.5" /> Ajouter
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {edit.form.grammages.map((g, idx) => (
                <div key={idx} className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1">
                  <input
                    value={g}
                    onChange={e => {
                      const grammages = edit.form.grammages.map((x, i) => i === idx ? e.target.value : x);
                      setEdit({ ...edit, form: { ...edit.form, grammages } });
                    }}
                    className="text-sm bg-transparent focus:outline-none w-20 font-medium text-gray-700"
                    placeholder="ex: 200g"
                  />
                  <button type="button" onClick={() => setEdit({ ...edit, form: { ...edit.form, grammages: edit.form.grammages.filter((_, i) => i !== idx) } })} className="text-red-300 hover:text-red-500">
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {edit.form.grammages.length === 0 && <p className="text-xs text-gray-400 italic">Aucun grammage défini</p>}
            </div>
          </div>

          {/* Ingrédients */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-[#1a3a5c] text-sm">Ingrédients</h3>
              <button type="button" onClick={addIngredient} className="flex items-center gap-1 text-xs text-[#1a3a5c] hover:text-[#e8b84b] font-semibold">
                <Plus className="w-3.5 h-3.5" /> Ajouter
              </button>
            </div>
            <div className="rounded-lg border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Désignation</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500 w-24">Quantité</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500 w-20">Unité</th>
                    <th className="w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {edit.form.ingredients.map((ing, idx) => (
                    <tr key={ing.id}>
                      <td className="px-2 py-1.5">
                        <input value={ing.designation} onChange={e => updateIngredient(idx, 'designation', e.target.value)} className="w-full border-0 bg-transparent text-sm focus:outline-none focus:bg-blue-50 rounded px-1 py-0.5" placeholder="Nom ingrédient" />
                      </td>
                      <td className="px-2 py-1.5">
                        <input type="number" step="0.01" min="0" value={ing.quantite} onChange={e => updateIngredient(idx, 'quantite', parseFloat(e.target.value) || 0)} className="w-full border-0 bg-transparent text-sm focus:outline-none focus:bg-blue-50 rounded px-1 py-0.5 text-right" />
                      </td>
                      <td className="px-2 py-1.5">
                        <select value={ing.unite} onChange={e => updateIngredient(idx, 'unite', e.target.value)} className="w-full border-0 bg-transparent text-sm focus:outline-none">
                          {['kg','g','L','mL','unité','m'].map(u => <option key={u} value={u}>{u}</option>)}
                        </select>
                      </td>
                      <td className="px-2 py-1.5">
                        <button type="button" onClick={() => removeIngredient(idx)} className="text-red-300 hover:text-red-500"><X className="w-3.5 h-3.5" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Emballages */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-semibold text-[#1a3a5c] text-sm">Emballages</h3>
              <button type="button" onClick={addEmballage} className="flex items-center gap-1 text-xs text-[#1a3a5c] hover:text-[#e8b84b] font-semibold">
                <Plus className="w-3.5 h-3.5" /> Ajouter
              </button>
            </div>
            <div className="rounded-lg border border-gray-200 overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500">Désignation</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500 w-24">Quantité</th>
                    <th className="text-left px-3 py-2 text-xs font-semibold text-gray-500 w-20">Unité</th>
                    <th className="w-8"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {edit.form.emballages.map((emb, idx) => (
                    <tr key={emb.id}>
                      <td className="px-2 py-1.5">
                        <input value={emb.designation} onChange={e => updateEmballage(idx, 'designation', e.target.value)} className="w-full border-0 bg-transparent text-sm focus:outline-none focus:bg-green-50 rounded px-1 py-0.5" placeholder="Nom emballage" />
                      </td>
                      <td className="px-2 py-1.5">
                        <input type="number" step="0.01" min="0" value={emb.quantite} onChange={e => updateEmballage(idx, 'quantite', parseFloat(e.target.value) || 0)} className="w-full border-0 bg-transparent text-sm focus:outline-none focus:bg-green-50 rounded px-1 py-0.5 text-right" />
                      </td>
                      <td className="px-2 py-1.5">
                        <select value={emb.unite} onChange={e => updateEmballage(idx, 'unite', e.target.value)} className="w-full border-0 bg-transparent text-sm focus:outline-none">
                          {['unité','m','kg','g','L'].map(u => <option key={u} value={u}>{u}</option>)}
                        </select>
                      </td>
                      <td className="px-2 py-1.5">
                        <button type="button" onClick={() => removeEmballage(idx)} className="text-red-300 hover:text-red-500"><X className="w-3.5 h-3.5" /></button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2 border-t">
            <button onClick={() => setEdit(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
            <button onClick={saveEdit} disabled={!edit.form.code || !edit.form.designation} className="flex items-center gap-2 px-6 py-2 bg-[#1a3a5c] text-white text-sm font-medium rounded-lg hover:bg-[#0d2238] disabled:opacity-40">
              <Save className="w-4 h-4" /> Enregistrer
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#1a3a5c]">Recettes</h2>
          <p className="text-sm text-gray-400">Catalogue des recettes par gamme — {recettes.length} produit(s)</p>
        </div>
        {isAdmin && (
          <button onClick={startCreate} className="flex items-center gap-2 bg-[#1a3a5c] text-white px-4 py-2.5 rounded-lg hover:bg-[#0d2238] transition-colors font-medium text-sm shadow-sm">
            <Plus className="w-4 h-4" /> Nouvelle recette
          </button>
        )}
      </div>

      {/* Gamme stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <button
          onClick={() => setActiveGamme('all')}
          className={`rounded-lg border p-3 text-left transition-all ${activeGamme === 'all' ? 'bg-[#1a3a5c] text-white border-[#1a3a5c]' : 'bg-white text-gray-600 border-gray-200 hover:border-[#1a3a5c]/40'}`}
        >
          <p className="text-2xl font-bold">{recettes.length}</p>
          <p className="text-xs font-medium">Tous</p>
        </button>
        {GAMMES.map(g => (
          <button
            key={g.id}
            onClick={() => setActiveGamme(g.id)}
            className={`rounded-lg border p-3 text-left transition-all ${activeGamme === g.id ? `${g.color} border-current` : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}
          >
            <p className="text-2xl font-bold">{recettes.filter(r => r.gamme === g.id).length}</p>
            <p className="text-xs font-medium">{g.label}</p>
          </button>
        ))}
      </div>

      {/* Recette list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-12 text-center">
            <BookOpen className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-400 text-sm">Aucune recette pour cette gamme</p>
          </div>
        )}
        {filtered.map(recette => {
          const gc = gammeConfig(recette.gamme);
          const isOpen = expanded === recette.id;
          return (
            <div key={recette.id} className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <span className="font-mono text-xs font-bold bg-[#1a3a5c]/5 text-[#1a3a5c] px-2 py-1 rounded flex-shrink-0">{recette.code}</span>
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800 text-sm truncate">{recette.designation}</p>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${gc.color}`}>{gc.label}</span>
                      <span className="text-xs text-gray-400">{recette.ingredients.length} ing. · {recette.emballages.length} emb.</span>
                      {(recette.grammages ?? []).length > 0 && (
                        <div className="flex gap-1 flex-wrap">
                          {(recette.grammages ?? []).map(g => (
                            <span key={g} className="text-xs bg-[#e8b84b]/20 text-[#1a3a5c] font-semibold px-1.5 py-0.5 rounded">{g}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0 ml-3">
                  {isAdmin && (
                    <>
                      <button onClick={() => startEdit(recette)} className="p-1.5 text-[#e8b84b] hover:bg-[#e8b84b]/10 rounded" title="Modifier">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => setConfirmDelete(recette.id)} className="p-1.5 text-red-400 hover:bg-red-50 rounded" title="Supprimer">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                  <button onClick={() => setExpanded(isOpen ? null : recette.id)} className="p-1.5 text-gray-400 hover:text-[#1a3a5c] hover:bg-gray-100 rounded ml-1">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="border-t border-gray-100 px-4 pb-4 pt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Ingrédients */}
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Ingrédients</h4>
                    <div className="space-y-1">
                      {recette.ingredients.filter(i => i.quantite > 0 || i.designation).map(ing => (
                        <div key={ing.id} className="flex justify-between items-center bg-blue-50 px-3 py-1.5 rounded-lg text-sm">
                          <span className="text-gray-700">{ing.designation}</span>
                          <span className="font-semibold text-blue-700 text-xs">{ing.quantite} {ing.unite}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Emballages */}
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Emballages</h4>
                    <div className="space-y-1">
                      {recette.emballages.map(emb => (
                        <div key={emb.id} className="flex justify-between items-center bg-green-50 px-3 py-1.5 rounded-lg text-sm">
                          <span className="text-gray-700">{emb.designation}</span>
                          <span className="font-semibold text-green-700 text-xs">{emb.quantite} {emb.unite}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Confirm delete */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full mx-4">
            <h3 className="font-bold text-gray-800 mb-2">Supprimer la recette ?</h3>
            <p className="text-sm text-gray-500 mb-4">Cette action est irréversible.</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setConfirmDelete(null)} className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg">Annuler</button>
              <button onClick={() => { deleteRecette(confirmDelete); setConfirmDelete(null); }} className="px-4 py-2 bg-red-500 text-white text-sm font-medium rounded-lg hover:bg-red-600">Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
