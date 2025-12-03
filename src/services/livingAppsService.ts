// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { GaesteAnmeldung } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://corsproxy.io/?url=https://my.living-apps.de/rest';
const API_KEY = '6915f82bvjhmjGdAXfmtRdIngjeJzOsrjomInMXbhmTSyNJASDLxVNRneftfuMgeYUuXSAbFSGMQrRnynpHVbJfOUfniYDFFGN'

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  const parts = url.split('/');
  return parts[parts.length - 1];
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'X-API-KEY': API_KEY, 'Content-Type': 'application/json' },
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- GAESTE_ANMELDUNG ---
  static async getGaesteAnmeldung(): Promise<GaesteAnmeldung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.GAESTE_ANMELDUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getGaesteAnmeldungEntry(id: string): Promise<GaesteAnmeldung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.GAESTE_ANMELDUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createGaesteAnmeldungEntry(fields: GaesteAnmeldung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.GAESTE_ANMELDUNG}/records`, { fields });
  }
  static async updateGaesteAnmeldungEntry(id: string, fields: Partial<GaesteAnmeldung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.GAESTE_ANMELDUNG}/records/${id}`, { fields });
  }
  static async deleteGaesteAnmeldungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.GAESTE_ANMELDUNG}/records/${id}`);
  }

}