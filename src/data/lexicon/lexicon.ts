import type { TierId } from '../../engine/types';
import type { RawAnswerSpec, TierBuckets } from '../promptHelpers';

export interface LexEntry {
  name: string;
  aliases: string[];
  tags: ReadonlySet<string>;
  /** 1 = everyone says it first … 6 = specialist deep cut */
  rank: number;
}

export interface TagQuery {
  /** every tag must be present */
  all?: string[];
  /** at least one tag must be present */
  any?: string[];
  /** none of these tags may be present */
  none?: string[];
  /** extra name predicate (letters, length …) */
  where?: (e: LexEntry) => boolean;
}

export function parseLexicon(...sources: string[]): LexEntry[] {
  const byKey = new Map<string, { name: string; aliases: Set<string>; tags: Set<string>; rank: number }>();
  for (const src of sources) {
    for (const rawLine of src.split('\n')) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const parts = line.split('|');
      if (parts.length < 4) continue;
      const name = parts[0].trim();
      if (!name) continue;
      const key = name.toLowerCase();
      const parsedRank = Number.parseInt(parts[3], 10);
      const rank = Number.isFinite(parsedRank) ? Math.min(6, Math.max(1, parsedRank)) : 4;
      const aliases = parts[1].split(',').map((a) => a.trim()).filter(Boolean);
      const tags = parts[2].trim().split(/\s+/).filter(Boolean);
      const prev = byKey.get(key);
      if (prev) {
        // Same entity listed twice (e.g. two habitats): union tags & aliases, keep the more popular rank.
        for (const a of aliases) prev.aliases.add(a);
        for (const t of tags) prev.tags.add(t);
        prev.rank = Math.min(prev.rank, rank);
        continue;
      }
      byKey.set(key, { name, aliases: new Set(aliases), tags: new Set(tags), rank });
    }
  }
  return Array.from(byKey.values(), (e) => ({
    name: e.name,
    aliases: Array.from(e.aliases),
    tags: e.tags,
    rank: e.rank,
  }));
}

export function queryLexicon(entries: readonly LexEntry[], q: TagQuery): LexEntry[] {
  return entries.filter((e) => {
    if (q.all && !q.all.every((t) => e.tags.has(t))) return false;
    if (q.any && !q.any.some((t) => e.tags.has(t))) return false;
    if (q.none && q.none.some((t) => e.tags.has(t))) return false;
    if (q.where && !q.where(e)) return false;
    return true;
  });
}

/** Popularity rank → depth tier for entries the curated bank does not already place. */
export const RANK_TO_TIER: Record<number, TierId> = {
  1: 'plankton',
  2: 'schooler',
  3: 'schooler',
  4: 'rare',
  5: 'deepcut',
  6: 'deepcut', // the top tier is reserved for a hand-picked few per prompt
};

export function lexToBuckets(entries: readonly LexEntry[]): Partial<TierBuckets> {
  const buckets: Partial<TierBuckets> = {};
  for (const e of entries) {
    const tier = RANK_TO_TIER[e.rank] ?? 'rare';
    const spec: RawAnswerSpec = e.aliases.length > 0 ? [e.name, e.aliases] : e.name;
    (buckets[tier] ??= []).push(spec);
  }
  return buckets;
}
