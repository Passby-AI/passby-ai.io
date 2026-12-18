import { watch } from 'node:fs';
import { stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { syncConfig } from './config.ts';
import { syncVault, type SyncOptions } from './sync.ts';

type Logger = Record<'info' | 'warn' | 'error', (message: string) => void>;

async function watchVault(options: SyncOptions, logger: Logger) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let running: Promise<void> | undefined;
  let pending = false;
  let closed = false;
  let scanStarted = 0;

  async function sync() {
    scanStarted = Date.now();
    try {
      const report = await syncVault(options);
      for (const warning of report.warnings) logger.warn(warning);
      logger.info(`Synced ${report.notes} notes and ${report.assets} attachments.`);
    } catch (error) {
      logger.error(`Sync failed: ${String(error)}. Save again to retry.`);
    }
  }

  function run() {
    if (closed) return;
    if (running) {
      pending = true;
      return;
    }
    running = sync().finally(() => {
      running = undefined;
      if (pending) {
        pending = false;
        run();
      }
    });
    return running;
  }

  // Watch before the initial scan so edits during startup are queued too.
  const watcher = watch(options.vault, { recursive: true, persistent: false }, async (event, name) => {
    if (closed || name?.split(/[\\/]/).some(part => part.startsWith('.'))) return;
    // Windows can report access-time changes caused by the scan itself.
    // Always rescan on renames, including atomic saves and removals.
    if (event === 'change' && name) {
      const file = await stat(`${options.vault}/${name}`).catch(() => undefined);
      if (closed || (file && file.mtimeMs < scanStarted && file.ctimeMs < scanStarted)) return;
    }
    clearTimeout(timer);
    timer = setTimeout(run, 400);
  });
  watcher.on('error', error => logger.error(`Watch failed: ${error.message}. Restart pnpm dev.`));
  await run();
  return async () => {
    closed = true;
    clearTimeout(timer);
    watcher.close();
    await running;
  };
}

export function obsidianDev(): AstroIntegration {
  let stop: (() => Promise<void>) | undefined;
  return {
    name: 'obsidian-dev',
    hooks: {
      async 'astro:config:setup'({ command, config, logger }) {
        if (command !== 'dev' || stop) return;
        const options = await syncConfig(fileURLToPath(config.root));
        if (!options) return logger.info('No vault configured. Using local posts.');
        stop = await watchVault(options, logger);
      },
      async 'astro:server:done'() {
        await stop?.();
        stop = undefined;
      },
    },
  };
}
