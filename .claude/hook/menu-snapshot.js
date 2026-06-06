#!/usr/bin/env node
/**
 * Menu rápido con snapshots
 * Muestra estado del proyecto, convenciones y hooks en tiempo real
 */

const fs = require('fs');
const path = require('path');

const PROJECT_DIR = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const SNAPSHOT_FILE = path.join(PROJECT_DIR, '.claude', 'hook', '.snapshot.json');

function getSnapshot() {
  const snapshot = {
    timestamp: new Date().toISOString(),
    projectName: null,
    hooks: [],
    conventions: [],
    status: []
  };

  // 1. Nombre del proyecto
  const packageJsonPath = path.join(PROJECT_DIR, 'package.json');
  if (fs.existsSync(packageJsonPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      snapshot.projectName = pkg.name;
    } catch (e) {}
  }

  // 2. Hooks activos
  const settingsPath = path.join(PROJECT_DIR, '.claude', 'settings.json');
  if (fs.existsSync(settingsPath)) {
    try {
      const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
      if (settings.hooks) {
        if (settings.hooks.PreToolUse) {
          snapshot.hooks.push(`PreToolUse: ${settings.hooks.PreToolUse.length} hook(s)`);
        }
        if (settings.hooks.PostToolUse) {
          snapshot.hooks.push(`PostToolUse: ${settings.hooks.PostToolUse.length} hook(s)`);
        }
      }
    } catch (e) {}
  }

  // 3. Verificar convenciones
  const nodeModulesPath = path.join(PROJECT_DIR, 'node_modules');
  const srcAppPath = path.join(PROJECT_DIR, 'src', 'app.js');
  const envPath = path.join(PROJECT_DIR, '.env');

  snapshot.conventions.push(`Dependencies: ${fs.existsSync(nodeModulesPath) ? '✓' : '✗'}`);
  snapshot.conventions.push(`src/app.js: ${fs.existsSync(srcAppPath) ? '✓' : '✗'}`);
  snapshot.conventions.push(`.env: ${fs.existsSync(envPath) ? '✓' : '✗'}`);

  // 4. Logs disponibles
  const auditLog = path.join(PROJECT_DIR, '.claude', 'bash-audit.log');
  const convLog = path.join(PROJECT_DIR, '.claude', 'hook', 'convenciones.log');

  snapshot.status.push(`Bash audit: ${fs.existsSync(auditLog) ? '✓' : '✗'}`);
  snapshot.status.push(`Convenciones log: ${fs.existsSync(convLog) ? '✓' : '✗'}`);

  return snapshot;
}

function printMenu(snapshot) {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║  PROYECTO: ' + (snapshot.projectName || 'N/A').padEnd(27) + '║');
  console.log('╠════════════════════════════════════════╣');

  console.log('║  HOOKS ACTIVOS:');
  snapshot.hooks.forEach(h => {
    console.log('║    • ' + h);
  });

  console.log('║\n║  CONVENCIONES:');
  snapshot.conventions.forEach(c => {
    console.log('║    • ' + c);
  });

  console.log('║\n║  ESTADO:');
  snapshot.status.forEach(s => {
    console.log('║    • ' + s);
  });

  console.log('╚════════════════════════════════════════╝\n');
}

function saveSnapshot(snapshot) {
  try {
    fs.writeFileSync(SNAPSHOT_FILE, JSON.stringify(snapshot, null, 2));
  } catch (e) {
    // Fallar silenciosamente
  }
}

// Ejecutar
const snapshot = getSnapshot();
printMenu(snapshot);
saveSnapshot(snapshot);

process.exit(0);
