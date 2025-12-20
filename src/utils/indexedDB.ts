import { openDB } from 'idb';
import type { DBSchema, IDBPDatabase } from 'idb';
import type { StarCache } from '../types';

interface AlgorithmVisualizerDB extends DBSchema {
  settings: {
    key: string;
    value: {
      key: string;
      value: unknown;
    };
  };
  cache: {
    key: string;
    value: {
      key: string;
      data: unknown;
      timestamp: number;
    };
  };
}

let dbInstance: IDBPDatabase<AlgorithmVisualizerDB> | null = null;

async function getDB(): Promise<IDBPDatabase<AlgorithmVisualizerDB>> {
  if (dbInstance) return dbInstance;
  
  dbInstance = await openDB<AlgorithmVisualizerDB>('algorithm-visualizer', 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
      if (!db.objectStoreNames.contains('cache')) {
        db.createObjectStore('cache', { keyPath: 'key' });
      }
    },
  });
  
  return dbInstance;
}

// 保存播放速度
export async function savePlaybackSpeed(speed: number): Promise<void> {
  const db = await getDB();
  await db.put('settings', { key: 'playbackSpeed', value: speed });
}

// 获取播放速度
export async function getPlaybackSpeed(): Promise<number> {
  const db = await getDB();
  const result = await db.get('settings', 'playbackSpeed');
  return (result?.value as number) ?? 1;
}

// 保存GitHub Star缓存
export async function saveStarCache(count: number): Promise<void> {
  const db = await getDB();
  await db.put('cache', {
    key: 'githubStars',
    data: { count, timestamp: Date.now() } as StarCache,
    timestamp: Date.now(),
  });
}

// 获取GitHub Star缓存
export async function getStarCache(): Promise<StarCache | null> {
  const db = await getDB();
  const result = await db.get('cache', 'githubStars');
  if (!result) return null;
  return result.data as StarCache;
}

// 检查缓存是否有效（1小时内）
export function isCacheValid(cache: StarCache): boolean {
  const ONE_HOUR = 60 * 60 * 1000;
  return Date.now() - cache.timestamp < ONE_HOUR;
}
