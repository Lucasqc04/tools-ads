import type { Cs2DemoRecord, Cs2SampleData, Cs2StudioDrawing, Cs2StudioNote, Cs2StudioPlaylist, Cs2StudioStrategy } from './types';
import type { DemoExplorerCollection, DemoExplorerFavorite, DemoExplorerMatch } from '../providers/types';

const DATABASE_NAME = 'tools-cs2-demo-studio';
const DATABASE_VERSION = 6;

type StoredNote = Cs2StudioNote;

let databasePromise: Promise<IDBDatabase> | null = null;

const openDatabase = (): Promise<IDBDatabase> => {
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains('matches')) database.createObjectStore('matches', { keyPath: 'id' });
      if (!database.objectStoreNames.contains('sample-data')) database.createObjectStore('sample-data', { keyPath: 'id' });
      if (!database.objectStoreNames.contains('notes')) {
        const notes = database.createObjectStore('notes', { keyPath: 'id' });
        notes.createIndex('matchId', 'matchId', { unique: false });
      }
      if (!database.objectStoreNames.contains('explorer-cache')) database.createObjectStore('explorer-cache', { keyPath: 'key' });
      if (!database.objectStoreNames.contains('explorer-favorites')) database.createObjectStore('explorer-favorites', { keyPath: 'id' });
      if (!database.objectStoreNames.contains('explorer-collections')) database.createObjectStore('explorer-collections', { keyPath: 'id' });
      if (!database.objectStoreNames.contains('playlists')) database.createObjectStore('playlists', { keyPath: 'id' });
      if (!database.objectStoreNames.contains('drawings')) {
        const drawings = database.createObjectStore('drawings', { keyPath: 'id' });
        drawings.createIndex('matchId', 'matchId', { unique: false });
      }
      if (!database.objectStoreNames.contains('strategies')) database.createObjectStore('strategies', { keyPath: 'id' });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB open failed'));
  });

  return databasePromise;
};

const requestValue = <T>(request: IDBRequest<T>): Promise<T> =>
  new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB request failed'));
  });

export const listDemoRecords = async (): Promise<Cs2DemoRecord[]> => {
  const database = await openDatabase();
  return requestValue(database.transaction('matches', 'readonly').objectStore('matches').getAll());
};

export const getDemoRecord = async (id: string): Promise<Cs2DemoRecord | undefined> => {
  const database = await openDatabase();
  return requestValue(database.transaction('matches', 'readonly').objectStore('matches').get(id));
};

export const getSampleData = async (id: string): Promise<Cs2SampleData | undefined> => {
  const database = await openDatabase();
  return requestValue(database.transaction('sample-data', 'readonly').objectStore('sample-data').get(id));
};

export const saveDemo = async (record: Cs2DemoRecord, samples: Cs2SampleData): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction(['matches', 'sample-data'], 'readwrite');
  transaction.objectStore('matches').put(record);
  transaction.objectStore('sample-data').put(samples);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB save failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB save cancelled'));
  });
};

export const deleteDemoCache = async (id: string): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction(['matches', 'sample-data'], 'readwrite');
  transaction.objectStore('matches').delete(id);
  transaction.objectStore('sample-data').delete(id);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB delete failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB delete cancelled'));
  });
};

export const listNotes = async (matchId?: string): Promise<StoredNote[]> => {
  const database = await openDatabase();
  const transaction = database.transaction('notes', 'readonly');
  const store = transaction.objectStore('notes');
  return requestValue(matchId ? store.index('matchId').getAll(matchId) : store.getAll());
};

export const saveNote = async (note: StoredNote): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction('notes', 'readwrite');
  transaction.objectStore('notes').put(note);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB note save failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB note save cancelled'));
  });
};

export const deleteNote = async (id: string): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction('notes', 'readwrite');
  transaction.objectStore('notes').delete(id);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB note delete failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB note delete cancelled'));
  });
};

export const listCs2StudioPlaylists = async (): Promise<Cs2StudioPlaylist[]> => {
  const database = await openDatabase();
  const playlists = await requestValue(database.transaction('playlists', 'readonly').objectStore('playlists').getAll()) as Cs2StudioPlaylist[];
  return playlists.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
};

export const saveCs2StudioPlaylist = async (playlist: Cs2StudioPlaylist): Promise<void> => {
  const name = playlist.name.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 60);
  if (!playlist.id || !name || !Array.isArray(playlist.clips) || playlist.clips.length > 500) throw new Error('invalid_playlist');
  const clips = playlist.clips.map((clip) => {
    if (!clip.id || !clip.matchId || !Number.isInteger(clip.roundNumber) || clip.roundNumber < 1
      || !Number.isFinite(clip.startTick) || !Number.isFinite(clip.endTick) || clip.startTick < 0 || clip.endTick <= clip.startTick) {
      throw new Error('invalid_playlist');
    }
    return { ...clip, comment: clip.comment.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, 500) };
  });
  const database = await openDatabase();
  const transaction = database.transaction('playlists', 'readwrite');
  transaction.objectStore('playlists').put({ ...playlist, name, clips, updatedAt: new Date().toISOString() } satisfies Cs2StudioPlaylist);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Playlist save failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Playlist save cancelled'));
  });
};

export const deleteCs2StudioPlaylist = async (id: string): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction('playlists', 'readwrite');
  transaction.objectStore('playlists').delete(id);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Playlist delete failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Playlist delete cancelled'));
  });
};

export const listCs2StudioDrawings = async (matchId: string): Promise<Cs2StudioDrawing[]> => {
  const database = await openDatabase();
  const drawings = await requestValue(database.transaction('drawings', 'readonly').objectStore('drawings').index('matchId').getAll(matchId)) as Cs2StudioDrawing[];
  return drawings;
};

export const saveCs2StudioDrawing = async (drawing: Cs2StudioDrawing): Promise<void> => {
  if (!drawing.id || !drawing.matchId || !drawing.mapName || !Number.isInteger(drawing.roundNumber) || drawing.roundNumber < 1
    || (drawing.kind !== 'path' && drawing.kind !== 'arrow') || (drawing.color !== 'brand' && drawing.color !== 'accent')
    || !Number.isFinite(drawing.width) || drawing.width < 1 || drawing.width > 8 || drawing.points.length < 2 || drawing.points.length > 256
    || drawing.points.some((point) => !Number.isFinite(point.x) || !Number.isFinite(point.y))) throw new Error('invalid_drawing');
  const database = await openDatabase();
  const transaction = database.transaction('drawings', 'readwrite');
  transaction.objectStore('drawings').put(drawing);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Drawing save failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Drawing save cancelled'));
  });
};

export const deleteCs2StudioDrawing = async (id: string): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction('drawings', 'readwrite');
  transaction.objectStore('drawings').delete(id);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Drawing delete failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Drawing delete cancelled'));
  });
};

export const listCs2StudioStrategies = async (): Promise<Cs2StudioStrategy[]> => {
  const database = await openDatabase();
  const strategies = await requestValue(database.transaction('strategies', 'readonly').objectStore('strategies').getAll()) as Cs2StudioStrategy[];
  return strategies.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
};

export const saveCs2StudioStrategy = async (strategy: Cs2StudioStrategy): Promise<void> => {
  const name = strategy.name.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80);
  const notes = strategy.notes.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').slice(0, 2000);
  if (!strategy.id || !name || !strategy.mapId || (strategy.side !== 2 && strategy.side !== 3)
    || strategy.players.length !== 5 || strategy.routes.length > 100) throw new Error('invalid_strategy');
  for (const player of strategy.players) {
    if (!Number.isInteger(player.slot) || player.slot < 1 || player.slot > 5
      || (player.x !== undefined && !Number.isFinite(player.x)) || (player.y !== undefined && !Number.isFinite(player.y))) throw new Error('invalid_strategy');
  }
  for (const route of strategy.routes) {
    if (!route.id || !Number.isInteger(route.slot) || route.slot < 1 || route.slot > 5 || route.points.length < 2 || route.points.length > 256
      || route.points.some((point) => !Number.isFinite(point.x) || !Number.isFinite(point.y))) throw new Error('invalid_strategy');
  }
  const database = await openDatabase();
  const transaction = database.transaction('strategies', 'readwrite');
  transaction.objectStore('strategies').put({ ...strategy, name, notes, updatedAt: new Date().toISOString() } satisfies Cs2StudioStrategy);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Strategy save failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Strategy save cancelled'));
  });
};

export const deleteCs2StudioStrategy = async (id: string): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction('strategies', 'readwrite');
  transaction.objectStore('strategies').delete(id);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Strategy delete failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Strategy delete cancelled'));
  });
};

export const getStorageEstimate = async (): Promise<{ usage?: number; quota?: number }> => {
  if (!navigator.storage?.estimate) return {};
  return navigator.storage.estimate();
};

type ExplorerCacheRecord = { key: string; value: unknown; expiresAt: number };

export const getDemoExplorerCache = async <T>(key: string): Promise<T | undefined> => {
  const database = await openDatabase();
  const store = database.transaction('explorer-cache', 'readonly').objectStore('explorer-cache');
  const record = await requestValue(store.get(key)) as ExplorerCacheRecord | undefined;
  if (!record) return undefined;
  if (record.expiresAt <= Date.now()) {
    const write = database.transaction('explorer-cache', 'readwrite');
    write.objectStore('explorer-cache').delete(key);
    return undefined;
  }
  return record.value as T;
};

export const saveDemoExplorerCache = async (key: string, value: unknown, ttlMs: number): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction('explorer-cache', 'readwrite');
  transaction.objectStore('explorer-cache').put({ key, value, expiresAt: Date.now() + Math.max(1_000, ttlMs) } satisfies ExplorerCacheRecord);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Explorer cache save failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Explorer cache save cancelled'));
  });
};

export const listDemoExplorerFavorites = async (): Promise<DemoExplorerFavorite[]> => {
  const database = await openDatabase();
  return requestValue(database.transaction('explorer-favorites', 'readonly').objectStore('explorer-favorites').getAll());
};

export const saveDemoExplorerFavorite = async (match: DemoExplorerMatch): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction('explorer-favorites', 'readwrite');
  transaction.objectStore('explorer-favorites').put({ ...match, savedAt: new Date().toISOString() } satisfies DemoExplorerFavorite);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Explorer favorite save failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Explorer favorite save cancelled'));
  });
};

export const deleteDemoExplorerFavorite = async (id: string): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction('explorer-favorites', 'readwrite');
  transaction.objectStore('explorer-favorites').delete(id);
  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('Explorer favorite delete failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('Explorer favorite delete cancelled'));
  });
};

const waitForTransaction = (transaction: IDBTransaction, action: string): Promise<void> =>
  new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error(`${action} failed`));
    transaction.onabort = () => reject(transaction.error ?? new Error(`${action} cancelled`));
  });

export const listDemoExplorerCollections = async (): Promise<DemoExplorerCollection[]> => {
  const database = await openDatabase();
  const collections = await requestValue(database.transaction('explorer-collections', 'readonly').objectStore('explorer-collections').getAll()) as DemoExplorerCollection[];
  return collections.sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
};

export const createDemoExplorerCollection = async (rawName: string): Promise<DemoExplorerCollection> => {
  const name = rawName.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 60);
  if (!name) throw new Error('invalid_name');
  const database = await openDatabase();
  const transaction = database.transaction('explorer-collections', 'readwrite');
  const store = transaction.objectStore('explorer-collections');
  const collection: DemoExplorerCollection = {
    id: crypto.randomUUID(),
    name,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    matches: [],
  };
  const countRequest = store.count();
  countRequest.onsuccess = () => {
    if (countRequest.result >= 100) {
      transaction.abort();
      return;
    }
    store.add(collection);
  };
  await waitForTransaction(transaction, 'Collection create');
  return collection;
};

export const saveDemoExplorerCollection = async (collection: DemoExplorerCollection): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction('explorer-collections', 'readwrite');
  transaction.objectStore('explorer-collections').put(collection);
  await waitForTransaction(transaction, 'Collection save');
};

export const deleteDemoExplorerCollection = async (id: string): Promise<void> => {
  const database = await openDatabase();
  const transaction = database.transaction('explorer-collections', 'readwrite');
  transaction.objectStore('explorer-collections').delete(id);
  await waitForTransaction(transaction, 'Collection delete');
};

export const addMatchToDemoExplorerCollection = async (collectionId: string, match: DemoExplorerMatch): Promise<DemoExplorerCollection> => {
  const database = await openDatabase();
  const transaction = database.transaction('explorer-collections', 'readwrite');
  const store = transaction.objectStore('explorer-collections');
  const request = store.get(collectionId) as IDBRequest<DemoExplorerCollection | undefined>;
  let updated: DemoExplorerCollection | undefined;
  request.onsuccess = () => {
    const current = request.result;
    if (!current) return;
    updated = {
      ...current,
      updatedAt: new Date().toISOString(),
      matches: current.matches.some((item) => item.id === match.id) ? current.matches : [...current.matches, match],
    };
    store.put(updated);
  };
  await waitForTransaction(transaction, 'Collection update');
  if (!updated) throw new Error('collection_not_found');
  return updated;
};

export const removeMatchFromDemoExplorerCollection = async (collectionId: string, matchId: string): Promise<DemoExplorerCollection> => {
  const database = await openDatabase();
  const transaction = database.transaction('explorer-collections', 'readwrite');
  const store = transaction.objectStore('explorer-collections');
  const request = store.get(collectionId) as IDBRequest<DemoExplorerCollection | undefined>;
  let updated: DemoExplorerCollection | undefined;
  request.onsuccess = () => {
    const current = request.result;
    if (!current) return;
    updated = { ...current, updatedAt: new Date().toISOString(), matches: current.matches.filter((item) => item.id !== matchId) };
    store.put(updated);
  };
  await waitForTransaction(transaction, 'Collection update');
  if (!updated) throw new Error('collection_not_found');
  return updated;
};

export const importDemoExplorerCollections = async (imported: DemoExplorerCollection[]): Promise<DemoExplorerCollection[]> => {
  const database = await openDatabase();
  const transaction = database.transaction('explorer-collections', 'readwrite');
  const store = transaction.objectStore('explorer-collections');
  const existingRequest = store.getAll() as IDBRequest<DemoExplorerCollection[]>;
  let created: DemoExplorerCollection[] = [];
  existingRequest.onsuccess = () => {
    const currentIds = new Set(existingRequest.result.map((item) => item.id));
    if (existingRequest.result.length + imported.length > 100) {
      transaction.abort();
      return;
    }
    const now = new Date().toISOString();
    created = imported.map((collection) => ({
      ...collection,
      id: currentIds.has(collection.id) ? crypto.randomUUID() : collection.id,
      createdAt: new Date(collection.createdAt).toISOString(),
      updatedAt: now,
    }));
    created.forEach((collection) => store.add(collection));
  };
  await waitForTransaction(transaction, 'Collection import');
  return created;
};
