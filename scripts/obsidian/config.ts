import { readFile } from 'node:fs/promises';
import path from 'node:path';

export async function syncConfig(root: string, overrides: { vault?: string; 'publish-status'?: string } = {}) {
  let config: { vault?: string; publishStatus?: string; publishTag?: unknown } = {};
  try { config = JSON.parse(await readFile(path.join(root, 'obsidian.local.json'), 'utf8')); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error; }
  if (config.publishTag !== undefined) throw new Error('publishTag is no longer supported. Replace it with publishStatus in obsidian.local.json; publishing now matches status only.');
  const vault = overrides.vault ?? process.env.OBSIDIAN_VAULT ?? config.vault;
  if (vault === undefined) return;
  if (typeof vault !== 'string' || !vault.trim()) throw new Error('Expected a non-empty Obsidian vault path.');
  return { root, vault: path.resolve(root, vault), publishStatus: overrides['publish-status'] ?? config.publishStatus };
}
