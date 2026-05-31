const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

(async () => {
  // Inicializar SQL.js
  const SQL = await initSqlJs();

  // Crear nueva BD (en memoria primero)
  const db = new SQL.Database();

  // Crear tabla waitlist
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS waitlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      position INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `;

  db.run(createTableSQL);
  console.log('✅ Tabla "waitlist" creada');

  // Insertar usuario de prueba
  const insertSQL = `
    INSERT INTO waitlist (name, email, password_hash, position)
    VALUES (?, ?, ?, ?)
  `;

  const stmt = db.prepare(insertSQL);
  stmt.bind(['Café Lover', 'test@kohi.com', 'placeholder', 1]);
  stmt.step();
  stmt.free();

  console.log('✅ Usuario de prueba insertado');

  // SELECT para confirmar
  const selectSQL = 'SELECT * FROM waitlist';
  const result = db.exec(selectSQL);

  console.log('\n📊 Resultado del SELECT:');
  console.log('─'.repeat(80));

  if (result.length > 0) {
    const columns = result[0].columns;
    const values = result[0].values;

    // Mostrar encabezados
    console.log(columns.map(col => col.padEnd(20)).join(' | '));
    console.log('─'.repeat(80));

    // Mostrar filas
    values.forEach(row => {
      console.log(
        row.map((val, idx) => {
          const strVal = val === null ? 'NULL' : String(val);
          return strVal.padEnd(20);
        }).join(' | ')
      );
    });
  }

  // Guardar BD a archivo
  const dbPath = path.join(__dirname, 'kohi.db');
  const data = db.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(dbPath, buffer);

  console.log('\n✅ Base de datos guardada en: kohi.db');
  console.log(`   Ubicación: ${dbPath}`);
})();
