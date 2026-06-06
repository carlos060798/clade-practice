# Sistema de Hooks Automáticos

## 🚀 Descripción General

El proyecto tiene un sistema de 3 hooks integrados que funcionan automáticamente:

### Hook 1: Auditoría de Bash (PreToolUse)
- **Cuándo:** Se dispara antes de ejecutar cualquier comando Bash
- **Qué hace:** Registra el comando en `.claude/bash-audit.log`
- **Estado:** ✅ Activo

### Hook 2: Protección de .env (Permissions)
- **Cuándo:** Se dispara antes de editar archivos `.env`
- **Qué hace:** Bloquea la edición
- **Configuración:** En `deny` permissions
- **Estado:** ✅ Activo

### Hook 3: Revisor Interactivo (PostToolUse) ⭐ **AUTOMÁTICO**
- **Cuándo:** Se dispara AUTOMÁTICAMENTE después de editar archivos `.js`
- **Qué hace:** Analiza el código y genera un prompt si hay violaciones
- **Script:** `.claude/hook/revisor-interactivo.js`
- **Estado:** ✅ AUTOMÁTICO

## 📋 Flujo Completo

```
1. Editas un archivo .js
   ↓
2. PostToolUse se dispara (asincrónico)
   ↓
3. revisor-interactivo.js analiza el código
   ↓
4. Si hay violaciones:
   ✗ Detecta: Función sin JSDoc, Queries concatenadas, Secrets hardcodeados
   ✗ Genera: Prompt detallado con ejemplos de cómo corregir
   ↓
5. Si todo está correcto:
   ✅ Mensaje: "TODAS LAS CONVENCIONES CUMPLIDAS"
```

## ✅ Convenciones del Proyecto

### 1. JSDoc en todas las funciones
```javascript
/**
 * Descripción clara de qué hace la función
 * @param {tipo} param - Descripción del parámetro
 * @returns {tipo} Descripción del retorno
 */
function miFunc(param) {
  // ...
}
```

### 2. Queries parametrizadas (sin concatenación)
```javascript
// ❌ MAL:
const query = "SELECT * FROM users WHERE id = " + userId;

// ✅ BIEN:
const query = "SELECT * FROM users WHERE id = ?";
db.run(query, [userId], callback);
```

### 3. Sin secrets hardcodeados
```javascript
// ❌ MAL:
const API_KEY = "sk-1234567890abcdef";

// ✅ BIEN:
const API_KEY = process.env.API_KEY;
```

### 4. Validación de entrada en endpoints
```javascript
// ❌ MAL:
app.post('/user', (req, res) => {
  const user = req.body;
  res.json(user);
});

// ✅ BIEN:
app.post('/user', (req, res) => {
  if (!req.body.email || !req.body.name) {
    return res.status(400).json({ error: 'Campos requeridos' });
  }
  res.json(req.body);
});
```

## 🔧 Uso Manual

```bash
# Ejecutar revisor manualmente
node .claude/hook/revisor-interactivo.js

# Ver auditoría de Bash
cat .claude/bash-audit.log
```

## 📊 Niveles de Severidad

- 🔴 **CRÍTICO:** Secrets hardcodeados (seguridad)
- 🔴 **ERROR:** JSDoc faltante, Queries concatenadas
- 🟡 **ADVERTENCIA:** Validación de entrada ausente

## 🎯 Objetivo

Mantener el código limpio, seguro y consistente asegurando que:
- Todo el código está documentado
- Las queries son seguras contra SQL injection
- No hay credenciales expuestas
- Los endpoints validan la entrada

## 📝 Notas

- Los hooks se ejecutan de forma asincrónica (no bloquean)
- El revisor interactivo se ejecuta después de cada edición
- Los prompts se muestran en la consola (si el hook se dispara correctamente)
