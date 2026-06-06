---
name: Demo de Parámetros de Skills
description: Aprende cómo funcionan los parámetros de skills con ejemplos interactivos. Demuestra name, description, when_to_use, arguments, allowed-tools, paths, model y más.
when_to_use: Cuando quieras entender cómo configurar skills, ver ejemplos prácticos, explorar qué hace cada parámetro, o construir tu propio skill personalizado.
argument-hint: [nombre-del-parametro] o [palabra-clave]
arguments: parametro
allowed-tools: Read Write Edit Bash Glob Grep
user-invocable: true
disable-model-invocation: false
---

# 🎯 Demo Interactiva: Parámetros de Skills

Este skill demuestra **cómo funcionan todos los parámetros** que ves en la tabla de configuración de skills. Vamos a explorar cada uno con ejemplos reales.

---

## 📋 Tabla de Parámetros (desde tu contexto)

| Campo | Requerido | Qué hace | Ejemplo |
|-------|-----------|----------|---------|
| **name** | No | Nombre mostrado en listados | `frontend-design` |
| **description** | Recomendado | Qué hace y cuándo usarlo | `Create distinctive, production-grade frontend...` |
| **when_to_use** | No | Contexto adicional (frases desencadenantes) | `cuando el usuario pida "build web components"` |
| **argument-hint** | No | Sugerencia en autocompletado | `[issue-number]` o `[filename]` |
| **arguments** | No | Args posicionales para `$name` sustitución | `filename format` (espacios o YAML) |
| **disable-model-invocation** | No | `true` = no se carga automáticamente | default: `false` |
| **user-invocable** | No | `false` = ocultar del menú `/` | default: `true` |
| **allowed-tools** | No | Herramientas sin pedir permiso | `Bash Read Edit Write` |
| **disallowed-tools** | No | Herramientas prohibidas en este skill | `AskUserQuestion` |
| **model** | No | Modelo a usar (anula sesión) | `opus`, `sonnet`, `haiku` |
| **effort** | No | Nivel de esfuerzo | `low`, `medium`, `high`, `max` |
| **context** | No | `fork` = subagent bifurcado | default: heredado |
| **agent** | No | Tipo de subagent si `context: fork` | `general-purpose`, `Explore` |
| **hooks** | No | Hooks limitados al skill | formato YAML |
| **paths** | No | Patrones glob de activación automática | `src/**/*.tsx src/**/*.ts` |
| **shell** | No | Shell para bloques `` !`command` `` | `bash` (default) o `powershell` |

---

## 🔍 Exploremos cada parámetro

### 1️⃣ **name** - El identificador visual
```yaml
name: Demo de Parámetros de Skills
```
- ✅ Se muestra en listados y menús
- ✅ Puede contener espacios y caracteres especiales
- ✅ Es distinto del comando para invocar (`/nombre-comando`)
- ❌ No determina el archivo ni la carpeta

### 2️⃣ **description** - Tu ascensor ("elevator pitch")
```yaml
description: Aprende cómo funcionan los parámetros de skills con ejemplos interactivos...
```
- ✅ Claude usa esto para decidir **cuándo invocar automáticamente** el skill
- ✅ Máximo ~1536 caracteres (combinado con `when_to_use`)
- ✅ Si lo omites, usa el primer párrafo del markdown
- 💡 **Coloca el caso de uso clave PRIMERO**

### 3️⃣ **when_to_use** - Disparo automático
```yaml
when_to_use: Cuando quieras entender cómo configurar skills, ver ejemplos prácticos...
```
- ✅ Se añade a `description` en el listado
- ✅ Frases como: "cuando el usuario pida X", "si menciona Y", "para tareas de Z"
- ✅ Ayuda a Claude a reconocer cuándo cargar el skill
- 🎯 Ej: "cuando pida 'build web components'" → `frontend-design` se activa

### 4️⃣ **argument-hint** - Ayuda en autocompletado
```yaml
argument-hint: [nombre-del-parametro] o [palabra-clave]
```
- ✅ Aparece cuando escribes `/skill-name` + ENTER
- ✅ Formato: `[arg1] [arg2]` o descriptivo
- ✅ Ejemplo real: `/movie-finder [nombre-película]` → sugiere qué escribir
- ❌ No reemplaza ni valida, solo es una sugerencia

### 5️⃣ **arguments** - Sustitución en el contenido
```yaml
arguments: parametro
```
Convierte argumentos en variables `$parametro` que aparecen en el markdown.

**Ejemplo práctico:**
```yaml
arguments: archivo formato
# En el markdown puedes usar: $archivo, $formato
# Cuando ejecutas: /skill archivo.txt json
# → $archivo = "archivo.txt", $formato = "json"
```

### 6️⃣ **disable-model-invocation** - Control manual
```yaml
disable-model-invocation: false  # default: false
```
- ✅ `false` (default) = Claude carga automáticamente si encaja
- ✅ `true` = Solo se invoca manualmente con `/nombre`
- 🎯 Usa `true` para flujos especializados que no quieres que se auto-triggereen

### 7️⃣ **user-invocable** - Visibilidad
```yaml
user-invocable: true  # default: true
```
- ✅ `true` = Aparece en menú `/`
- ✅ `false` = Conocimiento de fondo (solo para contexto de Claude, invisible)
- 🎯 Usa `false` para skills que solo deben usarse indirectamente

### 8️⃣ **allowed-tools** - Permisos sin preguntar
```yaml
allowed-tools: Read Write Edit Bash Glob Grep
```
- ✅ Estas herramientas se ejecutan **sin pedir confirmación**
- ✅ Mientras el skill esté activo
- ✅ Formato: espacios, comas, o lista YAML
- 💡 Ahorra prompts de permiso durante ejecución

### 9️⃣ **disallowed-tools** - Prohibiciones
```yaml
disallowed-tools: AskUserQuestion
```
- ✅ Herramientas **bloqueadas** mientras el skill corre
- ✅ Útil para skills autónomos que NO deben preguntar
- ✅ Se limpian al siguiente prompt

### 🔟 **model** - Override del modelo
```yaml
model: opus  # o sonnet, haiku, inherit
```
- ✅ Anula el modelo de la sesión solo para este skill
- ✅ `inherit` = mantener el modelo actual
- ✅ Duración: solo el turno actual del skill
- 🎯 Usa para skills que necesitan más capacidad (Opus) o menos costo (Haiku)

### 1️⃣1️⃣ **effort** - Profundidad de análisis
```yaml
effort: high  # low, medium, high, xhigh, max
```
- ✅ `low` = rápido, superficial
- ✅ `medium` = equilibrio
- ✅ `high`/`xhigh`/`max` = exhaustivo
- 🎯 Para code-review: `low` vs `max` es la diferencia entre 5 y 50 minutos

### 1️⃣2️⃣ **context** - Bifurcación en subagent
```yaml
context: fork
agent: general-purpose
```
- ✅ `fork` = el skill corre en su propio subagent
- ✅ Aislado del contexto principal
- ✅ Evita contaminar tu historial principal
- 🎯 Para tareas autónomas largas (buscar, explorar, investigar)

### 1️⃣3️⃣ **paths** - Activación por archivo
```yaml
paths: src/**/*.tsx src/**/*.ts
```
- ✅ El skill solo se carga si trabajas con archivos que encajen
- ✅ Usa patrones **glob** (como en reglas)
- ✅ Múltiples patrones separados por espacios o YAML
- 🎯 Ej: `frontend-design` se activa solo en `src/**/*.tsx`

### 1️⃣4️⃣ **shell** - Intérprete para comandos
```yaml
shell: powershell  # bash (default) o powershell
```
- ✅ `bash` (default) = scripts POSIX
- ✅ `powershell` = comandos de PowerShell en Windows
- ✅ Requiere `CLAUDE_CODE_USE_POWERSHELL_TOOL=1`
- 🎯 En Windows, usa `powershell` si necesitas cmdlets nativos

---

## 🚀 Cómo construir tu propio skill

### Paso 1: Crea la carpeta
```bash
mkdir -p .claude/skills/mi-skill-nombre
```

### Paso 2: Escribe `skill.md` con frontmatter
```yaml
---
name: Mi Skill Personalizado
description: Qué hace y por qué lo querría usar
when_to_use: Cuándo Claude debe activarlo automáticamente
arguments: arg1 arg2
allowed-tools: Read Write Bash
paths: src/**/*.ts
---

# Contenido en Markdown
Tu instrucción especial aquí...
```

### Paso 3: Invócalo
```
/mi-skill-nombre  # Si es user-invocable: true
```

---

## 💡 Ejemplos de Patrones Reales

### Skill para refactorizar componentes React
```yaml
name: Refactor React Components
description: Refactoriza componentes React para mejor rendimiento y legibilidad
when_to_use: cuando pidas "refactor this component", "optimize this React code"
paths: src/**/*.{jsx,tsx}
allowed-tools: Read Edit Write Bash Grep
model: sonnet
effort: high
```

### Skill para documentación de API
```yaml
name: API Doc Generator
description: Genera documentación OpenAPI/Swagger automáticamente
when_to_use: cuando pidas "document this API", "generate swagger for"
arguments: api-path output-format
argument-hint: [api-path] [json|yaml|html]
allowed-tools: Read Write Bash
disallowed-tools: AskUserQuestion
disable-model-invocation: true
user-invocable: true
```

### Skill autónomo para exploración
```yaml
name: Code Explorer
description: Explora y reporta sobre estructura del proyecto
when_to_use: cuando pidas "explore this codebase", "show me the architecture"
context: fork
agent: Explore
allowed-tools: Glob Grep Read
disallowed-tools: Edit Write Bash
```

---

## ✅ Checklist para crear skills

- [ ] ¿Tiene un `name` claro y corto?
- [ ] ¿La `description` explica QUÉ hace en la primera línea?
- [ ] ¿`when_to_use` incluye frases desencadenantes específicas?
- [ ] ¿Has definido `arguments` si necesitas parámetros?
- [ ] ¿`allowed-tools` cubre todo lo que necesita (sin pedir permiso)?
- [ ] ¿`paths` limita el skill a los archivos correctos (si aplica)?
- [ ] ¿Has puesto `disable-model-invocation: true` si es manual?
- [ ] ¿`effort` es apropiado para la complejidad de la tarea?
- [ ] ¿Está documentado el resultado esperado?

---

## 🎓 Próximos pasos

Para aprender más:
- Usa `/curso-retomar` para seguir con **Curso Claude Code Mastery**
- Explora los skills existentes en tu proyecto: `.claude/skills/`
- Lee la documentación oficial en `claude.ai/code`

¿Quieres crear un skill específico para tu proyecto **Kōhi waitlist**? 🚀
