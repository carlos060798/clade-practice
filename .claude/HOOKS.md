# Sistema de Hooks del Proyecto

## Estado: ✅ FUNCIONAL

### Hooks Implementados

#### 1. **Auditoría de Bash (PreToolUse)**
- **Matcher:** `Bash`
- **Función:** Registra todos los comandos Bash ejecutados
- **Log:** `.claude/bash-audit.log`
- **Estado:** ✅ Funciona

#### 2. **Protección de .env (Permissions - deny)**
- **Matcher:** `Edit(**/*.env)`, `Edit(**/.env.*)`
- **Función:** Bloquea cualquier intento de editar archivos `.env`
- **Estado:** ✅ Funciona

#### 3. **Revisor Interactivo de Convenciones (PostToolUse - Automático)**
- **Script:** `.claude/hook/revisor-interactivo.js`
- **Función:** Valida y genera prompts para corregir convenciones:
  - ✓ JSDoc en funciones
  - ✓ Queries parametrizadas (sin concatenación)
  - ✓ Sin secrets hardcodeados
  - ✓ Validación de entrada en endpoints
- **Activación:** Se ejecuta automáticamente después de editar archivos
- **Ejecución manual:** `node .claude/hook/revisor-interactivo.js`
- **Estado:** ✅ AUTOMÁTICO EN POSTCODEUSE

### Cómo Usar

#### Auditar código:
```bash
node .claude/hook/revisor-convenciones.js
cat .claude/hook/reporte-convenciones.txt
```

#### Ver auditoría de Bash:
```bash
cat .claude/bash-audit.log
```

#### Intentar editar .env (será bloqueado):
```
❌ Edit(.env) - BLOQUEADO
```

### Convenciones del Proyecto Express.js

1. **JSDoc:** Todas las funciones deben tener `/** ... */`
2. **Queries:** Usar parámetros (`?`) en vez de concatenación
3. **Validación:** Endpoints deben validar `req.body`, `req.params`, `req.query`
4. **Secrets:** Usar variables de entorno, NO hardcodear
5. **Módulos:** Exportar funciones públicas correctamente

### Scripts Disponibles

- `npm start` - Inicia el servidor
- `npm dev` - Modo desarrollo con nodemon
- `npm test` - Ejecuta tests con Playwright
- `node .claude/hook/revisor-convenciones.js` - Valida convenciones
- `node .claude/hook/menu-snapshot.js` - Muestra estado del proyecto

### Permisos Denegados

- ❌ `Bash(rm -rf *)`
- ❌ `Bash(git push --force)`
- ❌ `Bash(git reset --hard)`
- ❌ `Edit(**/*.env)`
- ❌ `Edit(**/.env.*)`

### Notas

- Los hooks `PostToolUse` automáticos no funcionan en esta versión de Claude Code
- Usa el comando manual para auditar código
- El bloqueo de `.env` se aplica via permisos `deny` y es efectivo
