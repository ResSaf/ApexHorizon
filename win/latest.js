// Puts the installer and the note that installed games read (update.js) side by side in dist/release.
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const at = f => new URL('../' + f, import.meta.url), { version } = JSON.parse(readFileSync(at('package.json'))), file = 'Apex-Horizon-Windows-Setup.exe', exe = readFileSync(at('dist/' + file));
rmSync(at('dist/release'), { recursive: true, force: true }); mkdirSync(at('dist/release'), { recursive: true }); copyFileSync(at('dist/' + file), at('dist/release/' + file));
const note = JSON.stringify({ version, file, size: exe.length, sha256: createHash('sha256').update(exe).digest('hex') }); writeFileSync(at('dist/release/latest.json'), note + '\n'); console.log(note);
