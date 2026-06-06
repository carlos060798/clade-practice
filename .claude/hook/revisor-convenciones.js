#!/usr/bin/env node
/**
 * Revisor de convenciones para Express.js
 * Valida: JSDoc, validación, queries, secrets
 */

const fs = require('fs');
const path = require('path');

const PROJECT_DIR = process.cwd();
const REPORT_FILE = path.join(PROJECT_DIR, '.claude', 'hook', 'reporte-convenciones.txt');

function log(message) {
  try {
    const timestamp = new Date().toISOString();
    fs.appendFileSync(REPORT_FILE, `[${timestamp}] ${message}\n`);
  } catch (e) {
    // Fallar silenciosamente
  }
}

function checkConventions() {
  try {
    log('=== INICIANDO REVISIÓN DE CONVENCIONES ===');

    const srcDir = path.join(PROJECT_DIR, 'src');
    if (!fs.existsSync(srcDir)) {
      log('ℹ Directorio src/ no encontrado');
      return;
    }

    const files = fs.readdirSync(srcDir).filter(f => f.endsWith('.js'));

    files.forEach(file => {
      if (file === 'test-hook.js') return; // Saltarse archivo de prueba

      const filePath = path.join(srcDir, file);
      const content = fs.readFileSync(filePath, 'utf8');

      log(`\n📄 Analizando: ${file}`);

      // 1. JSDoc
      const hasJSDoc = /\/\*\*[\s\S]*?\*\//.test(content);
      log(`  ${hasJSDoc ? '✓' : '✗'} JSDoc presente`);

      // 2. Queries parametrizadas
      const badQuery = /SELECT.*\+.*FROM|".*"\s*\+/i.test(content);
      log(`  ${!badQuery ? '✓' : '✗'} Queries sin concatenación`);

      // 3. Sin secrets
      const hasSecret = /(password|api_key|secret|token)\s*=\s*["'][^"']*["']/i.test(content);
      log(`  ${!hasSecret ? '✓' : '✗'} Sin secrets hardcodeados`);

      // 4. Validación de entrada
      const hasValidation = /req\.(body|params|query)|validate|check\(/i.test(content);
      log(`  ${hasValidation ? '✓' : '⚠'} Validación de entrada`);
    });

    log('\n=== FIN DE REVISIÓN ===');
  } catch (err) {
    log(`✗ Error: ${err.message}`);
  }
}

checkConventions();
process.exit(0);
