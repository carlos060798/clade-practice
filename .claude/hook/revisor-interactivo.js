#!/usr/bin/env node
/**
 * Revisor interactivo de convenciones - MEJORADO
 * Identifica errores y genera prompt para Claude que los corrija automáticamente
 */

const fs = require('fs');
const path = require('path');

const PROJECT_DIR = process.cwd();
const SRC_DIR = path.join(PROJECT_DIR, 'src');

function analyzeFile(filePath) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');
  const filename = path.basename(filePath);
  const errors = [];

  // 1. Detectar funciones sin JSDoc
  lines.forEach((line, idx) => {
    const funcMatch = line.match(/function\s+(\w+)\s*\(|app\.(get|post|put|delete|patch)\s*\(['"]([^'"]+)['"]/);
    if (funcMatch) {
      const funcName = funcMatch[1] || `${funcMatch[2]} ${funcMatch[3]}`;
      // Verificar si hay JSDoc en las líneas anteriores
      let hasJSDoc = false;
      for (let i = idx - 1; i >= Math.max(0, idx - 10); i--) {
        if (lines[i].includes('*/')) {
          hasJSDoc = true;
          break;
        }
        if (lines[i].includes('/**')) {
          break;
        }
      }
      if (!hasJSDoc) {
        errors.push({
          type: 'SIN_JSDOC',
          severity: 'error',
          message: `Función "${funcName}" sin JSDoc`,
          line: idx + 1
        });
      }
    }
  });

  // 2. Detectar queries concatenadas
  lines.forEach((line, idx) => {
    if ((line.includes('SELECT') || line.includes('INSERT') || line.includes('UPDATE')) &&
        (line.includes(' + ') || line.includes("' + ") || line.includes('" + '))) {
      errors.push({
        type: 'QUERY_CONCATENADA',
        severity: 'error',
        message: 'Query SQL concatenada detectada (usar parámetros ? en vez de +)',
        line: idx + 1,
        code: line.trim().substring(0, 80)
      });
    }
  });

  // 3. Detectar secrets hardcodeados
  lines.forEach((line, idx) => {
    if (/['"]([a-zA-Z0-9\-_]{10,}secret[a-zA-Z0-9\-_]*)['"]|sk[-_][a-zA-Z0-9]+|password\s*[:=]\s*['"][^'"]{5,}['"]/.test(line)) {
      errors.push({
        type: 'SECRET_HARDCODEADO',
        severity: 'critical',
        message: 'Secret o credencial hardcodeada detectada - usar process.env',
        line: idx + 1,
        code: line.trim().substring(0, 50)
      });
    }
  });

  // 4. Detectar endpoints sin validación de entrada
  lines.forEach((line, idx) => {
    const routeMatch = line.match(/app\.(post|put|delete|patch)\s*\(['"]([^'"]+)['"]\s*,\s*\((req|request)/);
    if (routeMatch) {
      let hasValidation = false;
      for (let i = idx; i < Math.min(lines.length, idx + 15); i++) {
        if (lines[i].includes('req.body') || lines[i].includes('validate') ||
            lines[i].includes('check(') || lines[i].includes('if (!req.body')) {
          hasValidation = true;
          break;
        }
      }
      if (!hasValidation) {
        errors.push({
          type: 'SIN_VALIDACION',
          severity: 'warning',
          message: `Endpoint ${routeMatch[1].toUpperCase()} ${routeMatch[2]} sin validación de entrada`,
          line: idx + 1
        });
      }
    }
  });

  return errors;
}

function generateFixPrompt(filename, errors) {
  if (errors.length === 0) {
    return null;
  }

  const critical = errors.filter(e => e.severity === 'critical');
  const errorsList = errors.filter(e => e.severity === 'error');
  const warnings = errors.filter(e => e.severity === 'warning');

  let prompt = `## ⚠️ VIOLACIONES DE CONVENCIONES DETECTADAS EN: ${filename}\n\n`;

  if (critical.length > 0) {
    prompt += `### 🔴 CRÍTICO (${critical.length}):\n`;
    critical.forEach(err => {
      prompt += `- **Línea ${err.line}:** ${err.message}\n`;
      if (err.code) prompt += `  \`${err.code}\`\n`;
    });
    prompt += '\n';
  }

  if (errorsList.length > 0) {
    prompt += `### 🔴 ERRORES (${errorsList.length}):\n`;
    errorsList.forEach(err => {
      prompt += `- **Línea ${err.line}:** ${err.message}\n`;
      if (err.code) prompt += `  \`${err.code}\`\n`;
    });
    prompt += '\n';
  }

  if (warnings.length > 0) {
    prompt += `### 🟡 ADVERTENCIAS (${warnings.length}):\n`;
    warnings.forEach(err => {
      prompt += `- **Línea ${err.line}:** ${err.message}\n`;
    });
    prompt += '\n';
  }

  prompt += `### ✅ CÓMO CORREGIR:\n`;
  if (critical.length > 0 || errorsList.some(e => e.type === 'SIN_JSDOC')) {
    prompt += `1. **Agregar JSDoc** a TODAS las funciones:\n   \`\`\`javascript\n   /**\n    * Descripción de la función\n    * @param {tipo} param - Descripción\n    * @returns {tipo} Descripción del retorno\n    */\n   function miFunc() { ... }\n   \`\`\`\n\n`;
  }
  if (errorsList.some(e => e.type === 'QUERY_CONCATENADA')) {
    prompt += `2. **Reemplazar queries concatenadas con parámetros**:\n   \`\`\`javascript\n   // ❌ MAL:\n   const query = "SELECT * FROM users WHERE id = " + userId;\n   // ✅ BIEN:\n   const query = "SELECT * FROM users WHERE id = ?";\n   db.run(query, [userId], callback);\n   \`\`\`\n\n`;
  }
  if (critical.some(e => e.type === 'SECRET_HARDCODEADO')) {
    prompt += `3. **Remover secrets hardcodeados** y usar variables de entorno:\n   \`\`\`javascript\n   // ❌ MAL:\n   const SECRET = "sk-1234567890";\n   // ✅ BIEN:\n   const SECRET = process.env.API_SECRET;\n   \`\`\`\n\n`;
  }
  if (warnings.length > 0) {
    prompt += `4. **Agregar validación de entrada** en endpoints POST/PUT:\n   \`\`\`javascript\n   app.post('/users', (req, res) => {\n     if (!req.body.email) return res.status(400).json({ error: 'Email requerido' });\n   });\n   \`\`\`\n\n`;
  }

  prompt += `**ACCIÓN REQUERIDA:** Corrige el archivo ${filename} ahora mismo implementando los cambios anteriores.`;

  return prompt;
}

function main() {
  if (!fs.existsSync(SRC_DIR)) {
    console.log('ℹ No hay directorio src/');
    process.exit(0);
  }

  const files = fs.readdirSync(SRC_DIR).filter(f => f.endsWith('.js'));
  let totalErrors = 0;

  files.forEach(file => {
    const filePath = path.join(SRC_DIR, file);
    const errors = analyzeFile(filePath);

    if (errors.length > 0) {
      totalErrors += errors.length;
      const prompt = generateFixPrompt(file, errors);
      if (prompt) {
        console.log(prompt);
        console.log('\n' + '='.repeat(70) + '\n');
      }
    }
  });

  if (totalErrors === 0) {
    console.log('✅ ¡TODAS LAS CONVENCIONES CUMPLIDAS! El código está limpio.');
  }
}

main();
process.exit(0);
