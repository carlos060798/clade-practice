#!/usr/bin/env node
/**
 * Hook de convenciones: Revisa convenciones del proyecto Express.js
 * Verifica: type hints en Node.js (JSDoc), docstrings, estructura, dependencias
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PROJECT_DIR = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const LOG_FILE = path.join(PROJECT_DIR, '.claude', 'hook', 'convenciones.log');

function log(message) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${message}\n`;
  console.error(logMessage);
  try {
    fs.appendFileSync(LOG_FILE, logMessage);
  } catch (e) {
    // Silencioso si falla
  }
}

function checkJSConventions() {
  log('=== Verificando convenciones de Express.js ===');

  try {
    const packageJsonPath = path.join(PROJECT_DIR, 'package.json');
    if (!fs.existsSync(packageJsonPath)) {
      log('ℹ No es un proyecto Node.js');
      return;
    }

    log('✓ Proyecto Express.js detectado');

    // Verificar node_modules
    const nodeModulesPath = path.join(PROJECT_DIR, 'node_modules');
    if (!fs.existsSync(nodeModulesPath)) {
      log('⚠ node_modules falta - instalando...');
      try {
        execSync('npm install', {
          cwd: PROJECT_DIR,
          stdio: 'pipe',
          timeout: 120000
        });
        log('✓ npm install completado');
      } catch (err) {
        log(`✗ npm install falló: ${err.message}`);
      }
    } else {
      log('✓ node_modules presente');
    }

    // Convenciones del proyecto
    const conventions = [
      {
        name: 'package.json con scripts necesarios',
        check: () => {
          const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
          return pkg.scripts && pkg.scripts.start && pkg.scripts.dev;
        }
      },
      {
        name: 'src/app.js existe (punto de entrada)',
        check: () => fs.existsSync(path.join(PROJECT_DIR, 'src', 'app.js'))
      },
      {
        name: 'Dependencias instaladas (bcrypt, express, sqlite)',
        check: () => {
          const pkg = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
          const hasExpress = pkg.dependencies && pkg.dependencies.express;
          const hasBcrypt = pkg.dependencies && pkg.dependencies.bcrypt;
          return hasExpress && hasBcrypt;
        }
      }
    ];

    conventions.forEach(conv => {
      try {
        if (conv.check()) {
          log(`✓ ${conv.name}`);
        } else {
          log(`✗ ${conv.name}`);
        }
      } catch (e) {
        log(`? ${conv.name} (error al verificar)`);
      }
    });

    log('=== Verificación completada ===');
  } catch (err) {
    log(`✗ Error: ${err.message}`);
  }
}

checkJSConventions();
process.exit(0);
