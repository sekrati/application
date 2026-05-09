import { format } from 'date-fns';

const YEAR = format(new Date(), 'yyyy');

export function generateLotMP(categorie: string, count: number): string {
  const prefixes: Record<string, string> = {
    viande: 'VB',
    epice: 'EP',
    additif: 'AD',
    boyau: 'BY',
    autre: 'AU',
  };
  const prefix = prefixes[categorie] || 'MP';
  const num = String(count).padStart(3, '0');
  return `MP/${prefix}/${YEAR}-${num}`;
}

export function generateLotPF(codeProduit: string, count: number): string {
  const parts = codeProduit.split('-');
  const prefix = parts.slice(0, 2).join('').replace(/[^A-Z]/g, '').substring(0, 3) || 'PF';
  const num = String(count).padStart(3, '0');
  return `${prefix}/${YEAR}-${num}`;
}

export function generateNumeroOF(count: number): string {
  const num = String(count).padStart(3, '0');
  return `OF/${YEAR}-${num}`;
}

export function generateNumeroBL(count: number): string {
  const num = String(count).padStart(3, '0');
  return `BL/${YEAR}-${num}`;
}

export function generateNumeroRapport(count: number): string {
  const num = String(count).padStart(3, '0');
  return `RR/${YEAR}-${num}`;
}

export function getDaysUntilExpiry(dlc: string): number {
  const today = new Date();
  const expiry = new Date(dlc);
  const diff = expiry.getTime() - today.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    return format(new Date(dateStr), 'dd/MM/yyyy');
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr: string): string {
  if (!dateStr) return '-';
  try {
    return format(new Date(dateStr), 'dd/MM/yyyy HH:mm');
  } catch {
    return dateStr;
  }
}
