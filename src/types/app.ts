// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface GaesteAnmeldung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    vorname?: string;
    nachname?: string;
    email?: string;
    telefon?: string;
    anzahl_personen?: number;
    besondere_wuensche?: string;
    bestaetigung?: boolean;
  };
}

export const APP_IDS = {
  GAESTE_ANMELDUNG: '68b7414ffd4008b20c21893a',
} as const;

// Helper Types for creating new records
export type CreateGaesteAnmeldung = GaesteAnmeldung['fields'];