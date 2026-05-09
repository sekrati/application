import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  User, Role, MatierePremiere, Emballage, OrdreFabrication, Production,
  CuissonRecord, StockProduitFini, Expedition, RetaitRappel, Fournisseur,
  Recette, RecetteIngredient, RecetteEmballage
} from '../types';
import { generateLotMP, generateLotPF, generateNumeroOF, generateNumeroBL, generateNumeroRapport } from '../utils/generators';
import { format } from 'date-fns';

interface AppState {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;

  // Navigation
  currentModule: string;
  setCurrentModule: (module: string) => void;

  // Roles
  roles: Role[];
  addRole: (role: Omit<Role, 'id'>) => void;
  updateRole: (id: string, role: Partial<Role>) => void;
  deleteRole: (id: string) => void;

  // Users
  users: User[];
  addUser: (user: Omit<User, 'id' | 'createdAt'>) => void;
  updateUser: (id: string, user: Partial<User>) => void;
  deleteUser: (id: string) => void;

  // Fournisseurs
  fournisseurs: Fournisseur[];
  addFournisseur: (f: Omit<Fournisseur, 'id'>) => void;
  updateFournisseur: (id: string, f: Partial<Fournisseur>) => void;

  // Matières premières
  matieresPremières: MatierePremiere[];
  addMatierePremiere: (mp: Omit<MatierePremiere, 'id' | 'lotInterne' | 'createdAt'>) => void;
  updateMatierePremiere: (id: string, mp: Partial<MatierePremiere>) => void;
  deleteMatierePremiere: (id: string) => void;
  bloquerLotMP: (id: string) => void;
  libererLotMP: (id: string) => void;

  // Emballages
  emballages: Emballage[];
  addEmballage: (e: Omit<Emballage, 'id' | 'createdAt'>) => void;
  updateEmballage: (id: string, e: Partial<Emballage>) => void;

  // Ordres de fabrication
  ordresFabrication: OrdreFabrication[];
  addOrdreFabrication: (of: Omit<OrdreFabrication, 'id' | 'numeroOF' | 'createdAt'>) => void;
  updateOrdreFabrication: (id: string, of: Partial<OrdreFabrication>) => void;
  deleteOrdreFabrication: (id: string) => void;

  // Productions
  productions: Production[];
  addProduction: (p: Omit<Production, 'id' | 'lotProduitFini' | 'createdAt'>) => void;
  updateProduction: (id: string, p: Partial<Production>) => void;

  // Cuissons
  cuissons: CuissonRecord[];
  addCuisson: (c: Omit<CuissonRecord, 'id' | 'createdAt'>) => void;

  // Stock PF
  stockPF: StockProduitFini[];
  addStockPF: (s: Omit<StockProduitFini, 'id' | 'createdAt'>) => void;
  updateStockPF: (id: string, s: Partial<StockProduitFini>) => void;
  bloquerLotPF: (id: string) => void;

  // Expéditions
  expeditions: Expedition[];
  addExpedition: (e: Omit<Expedition, 'id' | 'numeroBL' | 'createdAt'>) => void;
  updateExpedition: (id: string, e: Partial<Expedition>) => void;

  // Retraits/Rappels
  retraitsRappels: RetaitRappel[];
  addRetaitRappel: (r: Omit<RetaitRappel, 'id' | 'numeroRapport' | 'createdAt'>) => void;
  updateRetaitRappel: (id: string, r: Partial<RetaitRappel>) => void;

  // Recettes
  recettes: Recette[];
  addRecette: (r: Omit<Recette, 'id' | 'updatedAt'>) => void;
  updateRecette: (id: string, r: Partial<Omit<Recette, 'id'>>) => void;
  deleteRecette: (id: string) => void;

  // Traçabilité
  traceabiliteAmont: (lotPF: string) => TraceabiliteResult;
  traceabiliteAval: (lotMP: string) => TraceabiliteAvalResult;
}

export interface TraceabiliteResult {
  lotPF: string;
  production: Production | null;
  of: OrdreFabrication | null;
  matieresPremières: MatierePremiere[];
  emballagesUtilises: Emballage[];
  cuisson: CuissonRecord | null;
  stock: StockProduitFini | null;
  expeditions: Expedition[];
}

export interface TraceabiliteAvalResult {
  lotMP: string;
  matierePremiere: MatierePremiere | null;
  productions: Production[];
  stocksPF: StockProduitFini[];
  expeditions: Expedition[];
}

const DEMO_ROLES: Role[] = [
  { id: 'admin',      label: 'Administrateur',     color: 'bg-red-100 text-red-700',       systeme: true,  modules: ['dashboard','matieres-premieres','emballages','ordres-fabrication','production','cuisson','stock-pf','expeditions','tracabilite','retrait-rappel','rapports','utilisateurs','recettes'] },
  { id: 'qualite',    label: 'Responsable Qualité', color: 'bg-blue-100 text-blue-700',     systeme: true,  modules: ['dashboard','matieres-premieres','emballages','ordres-fabrication','production','cuisson','stock-pf','expeditions','tracabilite','retrait-rappel','rapports','recettes'] },
  { id: 'production', label: 'Production',          color: 'bg-green-100 text-green-700',   systeme: true,  modules: ['dashboard','emballages','ordres-fabrication','production','cuisson'] },
  { id: 'expedition', label: 'Expédition',          color: 'bg-purple-100 text-purple-700', systeme: true,  modules: ['dashboard','stock-pf','expeditions'] },
  { id: 'magasin',    label: 'Magasinier',          color: 'bg-orange-100 text-orange-700', systeme: true,  modules: ['dashboard','matieres-premieres','emballages','stock-pf'] },
  { id: 'achat',      label: 'Achat',               color: 'bg-teal-100 text-teal-700',     systeme: true,  modules: ['dashboard','matieres-premieres','emballages'] },
];

const DEMO_USERS: User[] = [
  { id: '1', nom: 'ADMIN', prenom: 'Système', email: 'admin@almarai.ma', role: 'admin', actif: true, createdAt: '2024-01-01', password: 'admin123' },
  { id: '2', nom: 'BENALI', prenom: 'Fatima', email: 'qualite@almarai.ma', role: 'qualite', actif: true, createdAt: '2024-01-01', password: 'almarai2025' },
  { id: '3', nom: 'MOUHSSINE', prenom: 'Karim', email: 'production@almarai.ma', role: 'production', actif: true, createdAt: '2024-01-01', password: 'almarai2025' },
  { id: '4', nom: 'TAZI', prenom: 'Ahmed', email: 'expedition@almarai.ma', role: 'expedition', actif: true, createdAt: '2024-01-01', password: 'almarai2025' },
  { id: '5', nom: 'IDRISSI', prenom: 'Sara', email: 'magasin@almarai.ma', role: 'magasin', actif: true, createdAt: '2024-01-01', password: 'almarai2025' },
  { id: '6', nom: 'ACHAT', prenom: 'Service', email: 'achat@almarai.ma', role: 'achat', actif: true, createdAt: '2024-01-01', password: 'almarai2025' },
];

const DEMO_FOURNISSEURS: Fournisseur[] = [
  { id: 'f1', nom: 'MAROCVIANDE SARL', code: 'MV001', contact: 'M. Hassan', telephone: '0522-XXXXXX', email: 'contact@marocviande.ma', adresse: 'Casablanca, Maroc', certifications: ['ISO 9001', 'HACCP'], actif: true },
  { id: 'f2', nom: 'ÉPICES DU SUD', code: 'ES002', contact: 'Mme Aicha', telephone: '0524-XXXXXX', email: 'info@epicesdusud.ma', adresse: 'Marrakech, Maroc', certifications: ['HACCP'], actif: true },
  { id: 'f3', nom: 'BOYAUX ATLAS', code: 'BA003', contact: 'M. Youssef', telephone: '0537-XXXXXX', email: 'youssef@boyaux-atlas.ma', adresse: 'Rabat, Maroc', certifications: ['ISO 9001'], actif: true },
];

const DEMO_MP: MatierePremiere[] = [
  { id: 'mp1', lotInterne: 'MP/VB/2025-001', lotFournisseur: 'LOT-MV-2025-0145', fournisseurId: 'f1', fournisseurNom: 'MAROCVIANDE SARL', designation: 'Viande Bovine 80VL', categorie: 'viande', dateReception: '2025-01-15', dlc: '2025-01-22', quantiteInitiale: 500, quantiteDisponible: 320, unite: 'kg', chambre: 'C1 - Réfrigération', statut: 'libere', temperature: 4, operateur: 'IDRISSI Sara', notes: '', createdAt: '2025-01-15' },
  { id: 'mp2', lotInterne: 'MP/VP/2025-002', lotFournisseur: 'LOT-MV-2025-0146', fournisseurId: 'f1', fournisseurNom: 'MAROCVIANDE SARL', designation: 'Viande Porcine 60VL', categorie: 'viande', dateReception: '2025-01-15', dlc: '2025-01-20', quantiteInitiale: 300, quantiteDisponible: 180, unite: 'kg', chambre: 'C2 - Réfrigération', statut: 'libere', temperature: 3, operateur: 'IDRISSI Sara', notes: '', createdAt: '2025-01-15' },
  { id: 'mp3', lotInterne: 'MP/EP/2025-003', lotFournisseur: 'LOT-ES-2025-0089', fournisseurId: 'f2', fournisseurNom: 'ÉPICES DU SUD', designation: 'Mélange épices Merguez', categorie: 'epice', dateReception: '2025-01-10', dlc: '2026-01-10', quantiteInitiale: 50, quantiteDisponible: 38, unite: 'kg', chambre: 'MAG - Sec', statut: 'libere', temperature: 20, operateur: 'IDRISSI Sara', notes: '', createdAt: '2025-01-10' },
  { id: 'mp4', lotInterne: 'MP/BY/2025-004', lotFournisseur: 'LOT-BA-2025-0032', fournisseurId: 'f3', fournisseurNom: 'BOYAUX ATLAS', designation: 'Boyaux naturels 28/30', categorie: 'boyau', dateReception: '2025-01-12', dlc: '2025-07-12', quantiteInitiale: 100, quantiteDisponible: 65, unite: 'mètre', chambre: 'C3 - Salage', statut: 'libere', temperature: 5, operateur: 'IDRISSI Sara', notes: '', createdAt: '2025-01-12' },
];

const DEMO_EMB: Emballage[] = [
  { id: 'e1', lotEmballage: 'EMB/FILM/2025-001', type: 'film', designation: 'Film thermorétractable PE', fournisseur: 'EMBALLAGE MAROC', dateReception: '2025-01-08', dlc: '2026-01-08', quantiteInitiale: 10000, quantiteDisponible: 7800, unite: 'mètre', statut: 'disponible', notes: '', createdAt: '2025-01-08' },
  { id: 'e2', lotEmballage: 'EMB/CTN/2025-002', type: 'carton', designation: 'Carton export 60x40x30', fournisseur: 'CARTON ATLAS', dateReception: '2025-01-10', dlc: '2026-06-10', quantiteInitiale: 500, quantiteDisponible: 420, unite: 'unité', statut: 'disponible', notes: '', createdAt: '2025-01-10' },
  { id: 'e3', lotEmballage: 'EMB/BRQ/2025-003', type: 'barquette', designation: 'Barquette PP 250ml', fournisseur: 'PLASTIQUE INDUSTRIE', dateReception: '2025-01-11', dlc: '2026-11-11', quantiteInitiale: 2000, quantiteDisponible: 1650, unite: 'unité', statut: 'disponible', notes: '', createdAt: '2025-01-11' },
];

function mkIng(designation: string, quantite: number, unite: string): RecetteIngredient {
  return { id: `${designation.replace(/\s+/g,'_')}_${Math.random().toString(36).slice(2,7)}`, designation, quantite, unite };
}
function mkEmb(designation: string, quantite: number, unite: string): RecetteEmballage {
  return { id: `${designation.replace(/\s+/g,'_')}_${Math.random().toString(36).slice(2,7)}`, designation, quantite, unite };
}

const STD_EMB = [mkEmb('Boyaux',100,'m'), mkEmb('Clips',402,'unité'), mkEmb('Etiquette',208,'unité'), mkEmb('Carton',67,'unité'), mkEmb('Film',1.14,'kg')];
const LOD_EMB = [mkEmb('Boyaux',304,'m'), mkEmb('Clips',283,'unité'), mkEmb('Etiquette',208,'unité'), mkEmb('Carton',67,'unité'), mkEmb('Film',1.14,'kg')];
const LOB_EMB = [mkEmb('Boyaux',100,'m'), mkEmb('Clips',402,'unité'), mkEmb('Etiquette',299,'unité'), mkEmb('Carton',67,'unité'), mkEmb('Film',1.14,'kg')];

const DEMO_RECETTES: Recette[] = [
  {
    id: 'r1', code: 'LOD', designation: 'Luncheon LOD', gamme: 'luncheon',
    grammages: ['350g', '800g', '1700g'],
    ingredients: [
      mkIng('VSM',120,'kg'), mkIng('Peau',0,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',0,'kg'), mkIng('Combilunch',5,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('Arome bœuf',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: LOD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r2', code: 'LOB', designation: 'Luncheon LOB', gamme: 'luncheon',
    grammages: ['350g', '550g', '1600g (95Q)', '1600g (69Q)'],
    ingredients: [
      mkIng('VSM',80,'kg'), mkIng('Peau',20,'kg'), mkIng('Amidon',55,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('Luncheon Almarai',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('Arome bœuf',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: LOB_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r3', code: 'LBF', designation: 'Luncheon Fatine (LBF)', gamme: 'luncheon',
    grammages: ['90g', '350g', '500g', '1500g (95Q)', '1500g (69Q)', '1700g (95Q)', '1700g (69Q)'],
    ingredients: [
      mkIng('VSM',80,'kg'), mkIng('Peau',20,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('Luncheon Dawajine',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('Arome bœuf',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r4', code: 'CET', designation: 'CEUTA', gamme: 'luncheon',
    grammages: ['550g'],
    ingredients: [
      mkIng('VSM',60,'kg'), mkIng('Peau',40,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('Luncheon Dawajine',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('Arome bœuf',8,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r5', code: 'CETKPC', designation: 'CEUTA KPC', gamme: 'luncheon',
    grammages: ['550g'],
    ingredients: [
      mkIng('VSM',60,'kg'), mkIng('Peau',40,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('MIX MORT',4,'kg'),
      mkIng('Oléo résine piquant',0.5,'kg'), mkIng('Arome bœuf',8,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r6', code: 'LOBF', designation: 'LOBF', gamme: 'luncheon',
    grammages: ['550g'],
    ingredients: [
      mkIng('VSM',90,'kg'), mkIng('Peau',20,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',100,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('MIX MORT',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('Arome bœuf',0,'kg'), mkIng('Huile de soja',10,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r7', code: 'MAN', designation: 'Mortadelle MAN', gamme: 'mortadelle',
    grammages: ['90g', '200g', '280g', '350g', '600g', '700g', '1500g', '1700g'],
    ingredients: [
      mkIng('VSM',60,'kg'), mkIng('Peau',40,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('MIX MORT',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('MIX MORTADELLE',4,'kg'), mkIng('Huile de soja',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r8', code: 'MFN', designation: 'Mortadelle MFN', gamme: 'mortadelle',
    grammages: ['90g', '280g', '1700g'],
    ingredients: [
      mkIng('VSM',60,'kg'), mkIng('Peau',40,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('MIX MORT',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('MIX MORTADELLE 2',4,'kg'), mkIng('Huile de soja',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r9', code: 'MAFR', designation: 'Mortadelle MAFR (Fromage)', gamme: 'mortadelle',
    grammages: ['300g', '600g'],
    ingredients: [
      mkIng('VSM',60,'kg'), mkIng('Peau',40,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('MIX MORT',0,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('CEYLAROME FROMAGE',9,'kg'), mkIng('Huile de soja',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r10', code: 'MAFH', designation: 'Mortadelle MAFH (Fine Herbe)', gamme: 'mortadelle',
    grammages: ['300g', '600g'],
    ingredients: [
      mkIng('VSM',60,'kg'), mkIng('Peau',40,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('MIX MORT',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('Fine Herbe',2,'kg'), mkIng('Huile de soja',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r11', code: 'MAO', designation: 'Mortadelle MAO', gamme: 'mortadelle',
    grammages: ['90g', '300g', '600g'],
    ingredients: [
      mkIng('VSM',60,'kg'), mkIng('Peau',40,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('MIX MORT',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('Fine Herbe',0,'kg'), mkIng('Huile de soja',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r12', code: 'SAP', designation: 'Saucisson SAP', gamme: 'saucisson',
    grammages: ['90g', '200g', '280g', '350g', '700g', '1500g', '1700g'],
    ingredients: [
      mkIng('VSM',60,'kg'), mkIng('Peau',40,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('AROME SAUCISSON',4,'kg'),
      mkIng('Oléo résine piquant',2,'kg'), mkIng('Fine Herbe',0,'kg'), mkIng('Huile de soja',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r13', code: 'SFP', designation: 'Saucisson SFP', gamme: 'saucisson',
    grammages: ['90g', '280g', '1700g'],
    ingredients: [
      mkIng('VSM',60,'kg'), mkIng('Peau',40,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('AROME SAUCISSON',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('Fine Herbe',0,'kg'), mkIng('Huile de soja',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r14', code: 'SAN', designation: 'Saucisson SAN', gamme: 'saucisson',
    grammages: ['90g', '200g', '300g', '350g', '700g', '1500g', '1700g'],
    ingredients: [
      mkIng('VSM',60,'kg'), mkIng('Peau',40,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('AROME SAUCISSON',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('Fine Herbe',0,'kg'), mkIng('Huile de soja',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r15', code: 'SOP', designation: 'Saucisson SOP', gamme: 'saucisson',
    grammages: ['200g'],
    ingredients: [
      mkIng('VSM',80,'kg'), mkIng('Peau',20,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('MIX MORTADELLE 2',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('Fine Herbe',0,'kg'), mkIng('Huile de soja',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r16', code: 'SFN', designation: 'Saucisson SFN', gamme: 'saucisson',
    grammages: ['1700g'],
    ingredients: [
      mkIng('VSM',60,'kg'), mkIng('Peau',40,'kg'), mkIng('Amidon',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('AROME SAUCISSON',4,'kg'),
      mkIng('Oléo résine piquant',0,'kg'), mkIng('Fine Herbe',0,'kg'), mkIng('Huile de soja',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
  {
    id: 'r17', code: 'HGFD', designation: 'Haute Gamme Filet de Dinde', gamme: 'haute_gamme',
    grammages: ['550g', '900g', '1000g', '1400g', '1800g'],
    ingredients: [
      mkIng('Filet de Dinde',60,'kg'), mkIng('Peau',0,'kg'), mkIng('Fécule de Pomme de Terre',65,'kg'), mkIng('Eau',120,'L'),
      mkIng('Sel Nitrité',3.5,'kg'), mkIng('Lactate de sodium',9,'kg'), mkIng('AROME SAUCISSON',4,'kg'),
      mkIng('FUMISAL',1,'kg'), mkIng('Fine Herbe',0,'kg'), mkIng('Huile de soja',0,'kg'), mkIng('Colorante E120',0.07,'kg'),
    ],
    emballages: STD_EMB, updatedAt: '2025-01-01',
  },
];

const DEMO_OF: OrdreFabrication[] = [
  { id: 'of1', numeroOF: 'OF/2025-001', produit: 'Merguez Boeuf 100%', codeProduit: 'MRG-BF-100', quantitePrevue: 200, unite: 'kg', dateFabrication: '2025-01-16', operateur: 'MOUHSSINE Karim', responsable: 'BENALI Fatima', statut: 'termine', lotsMP: [{ lotMPId: 'mp1', lotInterne: 'MP/VB/2025-001', designation: 'Viande Bovine 80VL', quantiteUtilisee: 160, unite: 'kg' }, { lotMPId: 'mp3', lotInterne: 'MP/EP/2025-003', designation: 'Mélange épices Merguez', quantiteUtilisee: 8, unite: 'kg' }], notes: '', createdAt: '2025-01-16' },
];

const DEMO_PROD: Production[] = [
  { id: 'pr1', lotProduitFini: 'MRG/2025-001', ofId: 'of1', numeroOF: 'OF/2025-001', produit: 'Merguez Boeuf 100%', codeProduit: 'MRG-BF-100', dateFabrication: '2025-01-16', cutter: 'CUTTER-01', ligneEmbossage: 'LIGNE-A', fourAutoclave: 'FOUR-01', operateur: 'MOUHSSINE Karim', lotsMP: [{ lotMPId: 'mp1', lotInterne: 'MP/VB/2025-001', designation: 'Viande Bovine 80VL', quantiteUtilisee: 160, unite: 'kg' }, { lotMPId: 'mp3', lotInterne: 'MP/EP/2025-003', designation: 'Mélange épices Merguez', quantiteUtilisee: 8, unite: 'kg' }], lotsEmballages: [{ lotEmballageId: 'e1', lotEmballage: 'EMB/FILM/2025-001', type: 'film', quantiteUtilisee: 200, unite: 'mètre' }], quantiteProduite: 195, unite: 'kg', statut: 'libere', createdAt: '2025-01-16' },
];

const DEMO_STOCK: StockProduitFini[] = [
  { id: 'spf1', productionId: 'pr1', lotProduitFini: 'MRG/2025-001', produit: 'Merguez Boeuf 100%', codeProduit: 'MRG-BF-100', quantiteEntree: 195, quantiteDisponible: 95, unite: 'kg', chambre: 'C4 - Négatif', dateFabrication: '2025-01-16', dlc: '2025-04-16', statut: 'disponible', createdAt: '2025-01-16' },
];

const DEMO_EXP: Expedition[] = [
  { id: 'ex1', numeroBL: 'BL/2025-001', client: 'METRO MAROC - Casablanca', dateExpedition: '2025-01-17', camion: '73-A-4521', chauffeur: 'ALAOUI Mohamed', operateur: 'TAZI Ahmed', lignes: [{ stockId: 'spf1', lotProduitFini: 'MRG/2025-001', produit: 'Merguez Boeuf 100%', quantite: 100, unite: 'kg' }], statut: 'livre', notes: '', createdAt: '2025-01-17' },
];

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,
      currentModule: 'dashboard',

      login: (email, password) => {
        const user = get().users.find(u => u.email === email && u.actif);
        if (user) {
          const userPassword = user.password || 'almarai2025';
          if (password === userPassword) {
            set({ currentUser: user, isAuthenticated: true });
            return true;
          }
        }
        return false;
      },

      logout: () => set({ currentUser: null, isAuthenticated: false, currentModule: 'dashboard' }),

      setCurrentModule: (module) => set({ currentModule: module }),

      roles: DEMO_ROLES,
      addRole: (role) => set(state => ({
        roles: [...state.roles, { ...role, id: Date.now().toString() }]
      })),
      updateRole: (id, role) => set(state => ({
        roles: state.roles.map(r => r.id === id ? { ...r, ...role } : r)
      })),
      deleteRole: (id) => set(state => ({
        roles: state.roles.filter(r => r.id !== id && !r.systeme)
      })),

      users: DEMO_USERS,
      addUser: (user) => set(state => ({
        users: [...state.users, { ...user, id: Date.now().toString(), createdAt: format(new Date(), 'yyyy-MM-dd') }]
      })),
      updateUser: (id, user) => set(state => ({
        users: state.users.map(u => u.id === id ? { ...u, ...user } : u)
      })),
      deleteUser: (id) => set(state => ({
        users: state.users.filter(u => u.id !== id)
      })),

      fournisseurs: DEMO_FOURNISSEURS,
      addFournisseur: (f) => set(state => ({
        fournisseurs: [...state.fournisseurs, { ...f, id: Date.now().toString() }]
      })),
      updateFournisseur: (id, f) => set(state => ({
        fournisseurs: state.fournisseurs.map(x => x.id === id ? { ...x, ...f } : x)
      })),

      matieresPremières: DEMO_MP,
      addMatierePremiere: (mp) => {
        const lotInterne = generateLotMP(mp.categorie, get().matieresPremières.length + 1);
        set(state => ({
          matieresPremières: [...state.matieresPremières, { ...mp, id: Date.now().toString(), lotInterne, createdAt: format(new Date(), 'yyyy-MM-dd') }]
        }));
      },
      updateMatierePremiere: (id, mp) => set(state => ({
        matieresPremières: state.matieresPremières.map(x => x.id === id ? { ...x, ...mp } : x)
      })),
      deleteMatierePremiere: (id) => set(state => ({
        matieresPremières: state.matieresPremières.filter(x => x.id !== id)
      })),
      bloquerLotMP: (id) => set(state => ({
        matieresPremières: state.matieresPremières.map(x => x.id === id ? { ...x, statut: 'bloque' } : x)
      })),
      libererLotMP: (id) => set(state => ({
        matieresPremières: state.matieresPremières.map(x => x.id === id ? { ...x, statut: 'libere' } : x)
      })),

      emballages: DEMO_EMB,
      addEmballage: (e) => set(state => ({
        emballages: [...state.emballages, { ...e, id: Date.now().toString(), createdAt: format(new Date(), 'yyyy-MM-dd') }]
      })),
      updateEmballage: (id, e) => set(state => ({
        emballages: state.emballages.map(x => x.id === id ? { ...x, ...e } : x)
      })),

      ordresFabrication: DEMO_OF,
      addOrdreFabrication: (of) => {
        const numeroOF = generateNumeroOF(get().ordresFabrication.length + 1);
        set(state => ({
          ordresFabrication: [...state.ordresFabrication, { ...of, id: Date.now().toString(), numeroOF, createdAt: format(new Date(), 'yyyy-MM-dd') }]
        }));
      },
      updateOrdreFabrication: (id, of) => set(state => ({
        ordresFabrication: state.ordresFabrication.map(x => x.id === id ? { ...x, ...of } : x)
      })),
      deleteOrdreFabrication: (id) => set(state => ({
        ordresFabrication: state.ordresFabrication.filter(x => x.id !== id)
      })),

      productions: DEMO_PROD,
      addProduction: (p) => {
        const count = get().productions.length + 1;
        const lotProduitFini = generateLotPF(p.codeProduit, count);
        set(state => ({
          productions: [...state.productions, { ...p, id: Date.now().toString(), lotProduitFini, createdAt: format(new Date(), 'yyyy-MM-dd') }]
        }));
      },
      updateProduction: (id, p) => set(state => ({
        productions: state.productions.map(x => x.id === id ? { ...x, ...p } : x)
      })),

      cuissons: [],
      addCuisson: (c) => set(state => ({
        cuissons: [...state.cuissons, { ...c, id: Date.now().toString(), createdAt: format(new Date(), 'yyyy-MM-dd') }]
      })),

      stockPF: DEMO_STOCK,
      addStockPF: (s) => set(state => ({
        stockPF: [...state.stockPF, { ...s, id: Date.now().toString(), createdAt: format(new Date(), 'yyyy-MM-dd') }]
      })),
      updateStockPF: (id, s) => set(state => ({
        stockPF: state.stockPF.map(x => x.id === id ? { ...x, ...s } : x)
      })),
      bloquerLotPF: (id) => set(state => ({
        stockPF: state.stockPF.map(x => x.id === id ? { ...x, statut: 'bloque' } : x)
      })),

      expeditions: DEMO_EXP,
      addExpedition: (e) => {
        const numeroBL = generateNumeroBL(get().expeditions.length + 1);
        // Update stock quantities
        const updatedStock = [...get().stockPF];
        e.lignes.forEach(ligne => {
          const idx = updatedStock.findIndex(s => s.id === ligne.stockId);
          if (idx >= 0) {
            updatedStock[idx] = { ...updatedStock[idx], quantiteDisponible: Math.max(0, updatedStock[idx].quantiteDisponible - ligne.quantite) };
          }
        });
        set(state => ({
          expeditions: [...state.expeditions, { ...e, id: Date.now().toString(), numeroBL, createdAt: format(new Date(), 'yyyy-MM-dd') }],
          stockPF: updatedStock,
        }));
      },
      updateExpedition: (id, e) => set(state => ({
        expeditions: state.expeditions.map(x => x.id === id ? { ...x, ...e } : x)
      })),

      recettes: DEMO_RECETTES,
      addRecette: (r) => set(state => ({
        recettes: [...state.recettes, { ...r, id: Date.now().toString(), updatedAt: format(new Date(), 'yyyy-MM-dd') }]
      })),
      updateRecette: (id, r) => set(state => ({
        recettes: state.recettes.map(x => x.id === id ? { ...x, ...r, updatedAt: format(new Date(), 'yyyy-MM-dd') } : x)
      })),
      deleteRecette: (id) => set(state => ({
        recettes: state.recettes.filter(x => x.id !== id)
      })),

      retraitsRappels: [],
      addRetaitRappel: (r) => {
        const numeroRapport = generateNumeroRapport(get().retraitsRappels.length + 1);
        set(state => ({
          retraitsRappels: [...state.retraitsRappels, { ...r, id: Date.now().toString(), numeroRapport, createdAt: format(new Date(), 'yyyy-MM-dd') }]
        }));
      },
      updateRetaitRappel: (id, r) => set(state => ({
        retraitsRappels: state.retraitsRappels.map(x => x.id === id ? { ...x, ...r } : x)
      })),

      traceabiliteAmont: (lotPF) => {
        const { productions, ordresFabrication, matieresPremières, emballages, cuissons, stockPF, expeditions } = get();
        const production = productions.find(p => p.lotProduitFini === lotPF) || null;
        const of = production ? ordresFabrication.find(o => o.id === production.ofId) || null : null;
        const mps = production ? production.lotsMP.map(l => matieresPremières.find(mp => mp.id === l.lotMPId)).filter(Boolean) as MatierePremiere[] : [];
        const embs = production ? production.lotsEmballages.map(l => emballages.find(e => e.id === l.lotEmballageId)).filter(Boolean) as Emballage[] : [];
        const cuisson = production ? cuissons.find(c => c.productionId === production.id) || null : null;
        const stock = stockPF.find(s => s.lotProduitFini === lotPF) || null;
        const exps = expeditions.filter(e => e.lignes.some(l => l.lotProduitFini === lotPF));
        return { lotPF, production, of, matieresPremières: mps, emballagesUtilises: embs, cuisson, stock, expeditions: exps };
      },

      traceabiliteAval: (lotMP) => {
        const { matieresPremières, productions, stockPF, expeditions } = get();
        const matierePremiere = matieresPremières.find(mp => mp.lotInterne === lotMP) || null;
        const prods = productions.filter(p => p.lotsMP.some(l => l.lotInterne === lotMP));
        const lots = prods.map(p => p.lotProduitFini);
        const stocks = stockPF.filter(s => lots.includes(s.lotProduitFini));
        const exps = expeditions.filter(e => e.lignes.some(l => lots.includes(l.lotProduitFini)));
        return { lotMP, matierePremiere, productions: prods, stocksPF: stocks, expeditions: exps };
      },
    }),
    {
      name: 'almarai-tracabilite-v1',
      version: 2,
      migrate: (state: any, version: number) => {
        if (version < 2) {
          // Ajoute les grammages aux recettes qui n'en ont pas
          if (state.recettes) {
            state.recettes = state.recettes.map((r: any) => ({
              ...r,
              grammages: r.grammages ?? DEMO_RECETTES.find((d) => d.id === r.id)?.grammages ?? [],
            }));
          }
        }
        return state;
      },
    }
  )
);
