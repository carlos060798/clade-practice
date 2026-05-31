const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../../kohi.db');
let dbInstance = null;
let SQL = null;
let initialized = false;

async function ensureInit() {
  if (!initialized) {
    SQL = await initSqlJs();

    if (fs.existsSync(dbPath)) {
      const filebuffer = fs.readFileSync(dbPath);
      dbInstance = new SQL.Database(filebuffer);
    } else {
      dbInstance = new SQL.Database();
    }
    initialized = true;
  }
}

function saveDatabase() {
  if (dbInstance) {
    const data = dbInstance.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

class Database {
  constructor() {
    this.ready = ensureInit();
  }

  async init() {
    await ensureInit();
  }

  prepare(sql) {
    const self = this;
    return {
      run(...params) {
        const stmt = dbInstance.prepare(sql);
        stmt.bind(params);
        stmt.step();
        stmt.free();
        saveDatabase();

        return {
          lastInsertRowid: dbInstance.exec('SELECT last_insert_rowid() as id')[0]?.values[0]?.[0] || null
        };
      },

      get(...params) {
        const stmt = dbInstance.prepare(sql);
        stmt.bind(params);

        let result = null;
        if (stmt.step()) {
          const columns = stmt.getColumnNames();
          const values = stmt.get();
          result = {};
          columns.forEach((col, idx) => {
            result[col] = values[idx];
          });
        }
        stmt.free();
        return result;
      },

      all(...params) {
        const stmt = dbInstance.prepare(sql);
        stmt.bind(params);

        const results = [];
        while (stmt.step()) {
          const columns = stmt.getColumnNames();
          const values = stmt.get();
          const row = {};
          columns.forEach((col, idx) => {
            row[col] = values[idx];
          });
          results.push(row);
        }
        stmt.free();
        return results;
      }
    };
  }

  pragma(stmt) {
    // No-op para compatibilidad
  }
}

module.exports = new Database();
