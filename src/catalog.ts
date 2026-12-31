export type Group = 'cookies' | 'doughs' | 'chocolates' | 'toppings';
export type Catalog = Record<Group, any[]>;
export type CatalogResponse = { revision: number; catalog: Catalog };
export const initialCatalog: Catalog = { cookies: [], doughs: [], chocolates: [], toppings: [] };
export const groups: Group[] = ['cookies', 'doughs', 'chocolates', 'toppings'];

export async function api<T>(url: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method,
    credentials: 'same-origin',
    cache: 'no-store',
    ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || 'Unable to connect to the catalog server.');
  return data as T;
}
