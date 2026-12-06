import { createCache, getOrSet } from '../class/cache.js';

/**
 * @typedef CollectableItem
 * @property {string} id
 * @property {string} name
 * @property {string} imageUrl
 * @property {string} category
 * @property {string} foodtype
 * @property {string} appliance
 * @property {string} material1
 * @property {string} amount1
 * @property {string} icon1
 * @property {string} condition1
 * @property {string} material2
 * @property {string} amount2
 * @property {string} icon2
 * @property {string} condition2
 * @property {string} material3
 * @property {string} amount3
 * @property {string} icon3
 * @property {string} condition3
 * @property {string} material4
 * @property {string} amount4
 * @property {string} icon4
 * @property {string} condition4
 * @property {string} material5
 * @property {string} amount5
 * @property {string} icon5
 * @property {string} condition5
 * @property {string} level
 */

const CACHE_TTL = 5 * 60 * 60 * 1000; // 1 day
const cache = createCache(CACHE_TTL);

/**
 * Fetches the collectables data.
 * @returns {Promise<CollectableItem[]>}
 */
export async function fetchCollectablesData() {
  const cacheKey = 'games8-collectables';

  return getOrSet(cache, cacheKey, async () => {
    const url = new URL('https://game8.co/api/tool_structural_mappings/901.json');
    url.searchParams.append('updatedAt', Date.now().toString());

    const response = await fetch(url.toString());
    if (!response.ok) {
      throw new Error(
        `Failed to fetch collectables data: ${response.status} ${response.statusText}`
      );
    }

    const data = await response.json();
    return data.collectionArraySchema.collectionItems;
  });
}
