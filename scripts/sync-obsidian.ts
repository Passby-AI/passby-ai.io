import { syncConfig } from './obsidian/config.ts';
import { parseArgs } from 'node:util';
import { syncVault } from './obsidian/sync.ts';

try {
  const { values } = parseArgs({ options: {
    vault: { type: 'string' }, 'publish-status': { type: 'string' }, strict: { type: 'boolean' },
    'dry-run': { type: 'boolean' }, help: { type: 'boolean' },
  } });
  if (values.help) {
    console.log('pnpm sync [--vault <path>] [--publish-status archived] [--strict] [--dry-run]\nLocal config: obsidian.local.json { "vault": "...", "publishStatus": "archived" }');
  } else {
    const config = await syncConfig(process.cwd(), values);
    if (!config) throw new Error('Set OBSIDIAN_VAULT, obsidian.local.json vault, or --vault <path>. See docs/publishing.md.');
    const report = await syncVault({ ...config, strict: values.strict, dryRun: values['dry-run'] });
    for (const warning of report.warnings) console.warn(`WARNING ${warning}`);
    console.log(`${report.dryRun ? 'Dry run' : 'Synced'}: ${report.notes} notes, ${report.assets} attachments, ${report.warnings.length} warnings.`);
  }
} catch (error) {
  console.error(`Obsidian sync failed: ${(error as Error).message}`);
  process.exitCode = 1;
}
