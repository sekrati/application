export type UserRole = string; // extensible — peut être n'importe quel id de rôle

export type Gamme = 'luncheon' | 'mortadelle' | 'saucisson' | 'haute_gamme';

export interface RecetteIngredient {
  id: string;
  designation: string;
  quantite: number;
  unite: string;
}

export interface RecetteEmballage {
  id: string;
  designation: string;
  quantite: number;
  unite: string;
}

export interface Recette {
  id: string;
  code: string;
  designation: string;
  gamme: Gamme;
  grammages: string[];
  ingredients: RecetteIngredient[];
  emballages: RecetteEmballage[];
  updatedAt: string;
}

export interface Role {
  id: string;           // identifiant unique du rôle (ex: 'admin', 'comptable')
  label: string;        // nom affiché (ex: 'Administrateur', 'Comptable')
  color: string;        // classes Tailwind pour le badge (ex: 'bg-red-100 text-red-700')
  modules: string[];    // liste des modules accessibles par défaut
  systeme?: boolean;    // true = rôle système non supprimable
}

export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: UserRole;
  actif: boolean;
  createdAt: string;
  password?: string;
  permissions?: string[];       // si défini, remplace les modules du rôle
  actionPermissions?: string[]; // droits d'action spécifiques (ex: delete-mp, manage-fournisseurs)
}

export interface Fournisseur {
  id: string;
  nom: string;
  code: string;
  contact: string;
  telephone: string;
  email: string;
  adresse: string;
  certifications: string[];
  actif: boolean;
}

export interface MatierePremiere {
  id: string;
  lotInterne: string;
  lotFournisseur: string;
  fournisseurId: string;
  fournisseurNom: string;
  designation: string;
  categorie: 'viande' | 'epice' | 'additif' | 'boyau' | 'autre';
  dateReception: string;
  dlc: string;
  quantiteInitiale: number;
  quantiteDisponible: number;
  unite: string;
  chambre: string;
  statut: 'libere' | 'bloque' | 'en_attente' | 'epuise';
  temperature: number;
  operateur: string;
  notes: string;
  createdAt: string;
}

export interface Emballage {
  id: string;
  lotEmballage: string;
  type: 'film' | 'boyau' | 'carton' | 'barquette' | 'autre';
  designation: string;
  fournisseur: string;
  dateReception: string;
  dlc: string;
  quantiteInitiale: number;
  quantiteDisponible: number;
  unite: string;
  statut: 'disponible' | 'bloque' | 'epuise';
  notes: string;
  createdAt: string;
}

export interface OrdreFabrication {
  id: string;
  numeroOF: string;
  produit: string;
  codeProduit: string;
  grammage?: string;
  quantitePrevue: number;
  unite: string;
  dateFabrication: string;
  operateur: string;
  responsable: string;
  statut: 'planifie' | 'en_cours' | 'termine' | 'annule';
  lotsMP: LotMPUtilise[];
  notes: string;
  createdAt: string;
}

export interface LotMPUtilise {
  lotMPId: string;
  lotInterne: string;
  designation: string;
  quantiteUtilisee: number;
  unite: string;
}

export interface Production {
  id: string;
  lotProduitFini: string;
  ofId: string;
  numeroOF: string;
  produit: string;
  codeProduit: string;
  dateFabrication: string;
  cutter: string;
  ligneEmbossage: string;
  fourAutoclave: string;
  operateur: string;
  lotsMP: LotMPUtilise[];
  lotsEmballages: LotEmballageUtilise[];
  quantiteProduite: number;
  unite: string;
  statut: 'en_cours' | 'termine' | 'bloque' | 'libere';
  createdAt: string;
}

export interface LotEmballageUtilise {
  lotEmballageId: string;
  lotEmballage: string;
  type: string;
  quantiteUtilisee: number;
  unite: string;
}

export interface CuissonRecord {
  id: string;
  productionId: string;
  lotProduitFini: string;
  fourAutoclave: string;
  nombreChariots: number;
  nombreGrilles: number;
  temperatureCible: number;
  temperatureReelle: number;
  dureeMinutes: number;
  heureDebut: string;
  heureFin: string;
  operateur: string;
  ccpValide: boolean;
  notes: string;
  createdAt: string;
}

export interface Emballage2 {
  id: string;
  productionId: string;
  lotProduitFini: string;
  dateDlc: string;
  dlcJours: number;
  tauxAmidon: number;
  quantiteEmballee: number;
  unite: string;
  lotsEmballages: LotEmballageUtilise[];
  operateur: string;
  notes: string;
  createdAt: string;
}

export interface StockProduitFini {
  id: string;
  productionId: string;
  lotProduitFini: string;
  produit: string;
  codeProduit: string;
  quantiteEntree: number;
  quantiteDisponible: number;
  unite: string;
  chambre: string;
  dateFabrication: string;
  dlc: string;
  statut: 'disponible' | 'bloque' | 'expedie' | 'rappele';
  createdAt: string;
}

export interface Expedition {
  id: string;
  numeroBL: string;
  client: string;
  dateExpedition: string;
  camion: string;
  chauffeur: string;
  operateur: string;
  lignes: LigneExpedition[];
  statut: 'en_cours' | 'livre' | 'annule';
  notes: string;
  createdAt: string;
}

export interface LigneExpedition {
  stockId: string;
  lotProduitFini: string;
  produit: string;
  quantite: number;
  unite: string;
}

export interface AlerteDLC {
  id: string;
  type: 'mp' | 'pf';
  lot: string;
  designation: string;
  dlc: string;
  joursRestants: number;
  statut: string;
}

export interface RetaitRappel {
  id: string;
  numeroRapport: string;
  type: 'retrait' | 'rappel';
  motif: string;
  lotsBloquees: string[];
  clientsConcernes: string[];
  quantitesProduits: number;
  quantitesExpediees: number;
  quantitesRetournees: number;
  statut: 'ouvert' | 'en_cours' | 'clos';
  responsable: string;
  dateOuverture: string;
  dateCloture: string;
  notes: string;
  createdAt: string;
}
