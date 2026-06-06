---
name: Demostrador de Argumentos
description: Muestra cómo funcionan los argumentos posicionales en skills. Proporciona ejemplos con $nombre, $tipo y $opciones.
when_to_use: cuando quieras ver argumentos en acción, probar sustitución de variables, aprender pattern ${var}
argument-hint: [nombre] [tipo] [opciones...]
arguments: nombre tipo opciones
allowed-tools: Read Write Edit
user-invocable: true
---

# 🎯 Demostrador de Argumentos en Skills

Este skill demuestra **cómo funcionan los argumentos posicionales** mediante sustitución de variables.

## Cómo usar este skill

Invócalo con argumentos:
```
/demostrador-de-argumentos MiComponente React "lazy-load,memoized"
```

Los argumentos se mapean así:
- **Posición 1** → `$nombre` = `MiComponente`
- **Posición 2** → `$tipo` = `React`
- **Posición 3** → `$opciones` = `lazy-load,memoized`

## Tu configuración actual

- **nombre**: $nombre
- **tipo**: $tipo
- **opciones**: $opciones

## Patrón común: sustitución de variables

En el frontmatter defines:
```yaml
arguments: nombre tipo opciones
```

Y en el markdown usas `$variable`:
```markdown
Refactorizando **$nombre** como componente **$tipo**
Opciones aplicadas: $opciones
```

## Casos de uso reales

### 1. Generar boilerplate
```
/skill [component-name] [framework] [template-type]
→ Arguments: componente, framework, tipo
→ Markdown: "Creando $componente en $framework usando $tipo"
```

### 2. Configurar herramientas
```
/skill [project-name] [language] [config-flags]
→ Arguments: proyecto, lenguaje, flags
→ Markdown: "Setup $proyecto en $lenguaje con flags: $flags"
```

### 3. Procesar archivos
```
/skill [file-path] [output-format] [optimization]
→ Arguments: ruta, formato, optimización
→ Markdown: "Convirtiendo $ruta a $formato, optimizado con: $optimización"
```

---

## ¿Quieres más ejemplos?

Este skill demuestra que:
- ✅ Los argumentos se definen en orden en `arguments`
- ✅ Se usan como `$nombre` en el markdown
- ✅ Claude reemplaza `$variable` con lo que escribiste
- ✅ Son opcionales (puedes invocar sin argumentos)
- ✅ Pueden ser 1, 2, 3... N argumentos

Perfecto para scripts, generadores, y skills parametrizables.
