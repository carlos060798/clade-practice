#!/usr/bin/env node

/**
 * Script de prueba para el hook HTTP PreToolUse
 * Ejecutar: node .claude/hooks/test-hook.js [token] [servidor]
 */

const http = require('http');

const TOKEN = process.argv[2] || 'test-token-123';
const SERVER_URL = process.argv[3] || 'http://localhost:8080';
const [HOST, PORT] = new URL(SERVER_URL).hostname, parseInt(new URL(SERVER_URL).port || 80);

console.log('🧪 Probando Hook HTTP PreToolUse');
console.log('='.repeat(50));

/**
 * Hace una petición HTTP
 * @param {string} method - GET, POST, etc.
 * @param {string} path - Ruta del endpoint
 * @param {object} headers - Headers HTTP
 * @param {string} body - Body JSON (opcional)
 * @returns {Promise<object>} Promesa con {status, data}
 */
function makeRequest(method, path, headers = {}, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(SERVER_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port || 80,
      path: url.pathname + url.search,
      method,
      headers: {
        'Content-Type': 'application/json',
        ...headers
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = data ? JSON.parse(data) : null;
          resolve({ status: res.statusCode, data: parsed, raw: data });
        } catch (e) {
          resolve({ status: res.statusCode, data: null, raw: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

/**
 * Ejecuta las pruebas
 * @async
 */
async function runTests() {
  try {
    // 1️⃣ Health check
    console.log('\n1️⃣ Verificando salud del servidor...');
    try {
      const health = await makeRequest('GET', '/health');
      if (health.status === 200 && health.data?.status === 'ok') {
        console.log('✅ Servidor corriendo');
        console.log(`   Status: ${health.status}`);
      }
    } catch (e) {
      console.log('❌ ERROR: El servidor no está disponible en ' + SERVER_URL);
      console.log('   Inicia: node .claude/hooks/hook-server.js');
      process.exit(1);
    }

    // 2️⃣ Sin token
    console.log('\n2️⃣ Test SIN token (debe fallar con 401)...');
    const noToken = await makeRequest('POST', '/hooks/pre-tool-use', {}, { toolName: 'Bash' });
    if (noToken.status === 401) {
      console.log('✅ Correcto: Rechazado sin token (401)');
      console.log(`   Error: ${noToken.data?.error}`);
    } else {
      console.log(`❌ Error inesperado: ${noToken.status}`);
    }

    // 3️⃣ Token incorrecto
    console.log('\n3️⃣ Test CON token INCORRECTO (debe fallar con 403)...');
    const badToken = await makeRequest(
      'POST',
      '/hooks/pre-tool-use',
      { 'X-Hook-Token': 'token-incorrecto' },
      { toolName: 'Bash', toolArgs: {} }
    );
    if (badToken.status === 403) {
      console.log('✅ Correcto: Rechazado con token incorrecto (403)');
      console.log(`   Error: ${badToken.data?.error}`);
    } else {
      console.log(`❌ Error inesperado: ${badToken.status}`);
    }

    // 4️⃣ Token correcto
    console.log('\n4️⃣ Test CON token CORRECTO (debe funcionar)...');
    const goodToken = await makeRequest(
      'POST',
      '/hooks/pre-tool-use',
      { 'X-Hook-Token': TOKEN },
      { toolName: 'Bash', toolArgs: { command: 'git status' } }
    );
    if (goodToken.status === 200 && goodToken.data?.allowed) {
      console.log('✅ EXITOSO: Hook ejecutado correctamente (200)');
      console.log(`   Allowed: ${goodToken.data.allowed}`);
      console.log(`   Tool: ${goodToken.data.toolName}`);
      console.log(`   Timestamp: ${goodToken.data.timestamp}`);
    } else {
      console.log(`❌ Error: Status ${goodToken.status}`);
      console.log(`   Data: ${JSON.stringify(goodToken.data)}`);
    }

    // 5️⃣ Sin toolName
    console.log('\n5️⃣ Test SIN toolName requerido (debe fallar con 400)...');
    const noTool = await makeRequest(
      'POST',
      '/hooks/pre-tool-use',
      { 'X-Hook-Token': TOKEN },
      { toolArgs: {} }
    );
    if (noTool.status === 400) {
      console.log('✅ Correcto: Rechazado sin toolName (400)');
      console.log(`   Error: ${noTool.data?.error}`);
    } else {
      console.log(`❌ Error inesperado: ${noTool.status}`);
    }

    console.log('\n' + '='.repeat(50));
    console.log('✅ Pruebas completadas');

  } catch (error) {
    console.error('❌ Error durante las pruebas:', error.message);
    process.exit(1);
  }
}

runTests();
