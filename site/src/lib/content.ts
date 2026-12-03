import { getCollection as raw } from 'astro:content';

// Tiers held back from every page: U = license scope or feature parity unresolved, marked for review.
// Their products and the mappings to them are not listed, linked or counted.
export const HELD_BACK = ['U'];

export async function getCollection(name: 'categories' | 'products' | 'alternatives'): Promise<any[]> {
  const items: any[] = await raw(name as any);
  if (name === 'categories') return items;
  const products: any[] = await raw('products');
  const held = new Set(products.filter((p) => p.data.kind === 'oss' && HELD_BACK.includes(p.data.tier)).map((p) => p.data.id));
  return name === 'products' ? items.filter((p) => !held.has(p.data.id)) : items.filter((m) => !held.has(m.data.to));
}
