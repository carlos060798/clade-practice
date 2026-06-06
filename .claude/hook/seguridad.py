#!/usr/bin/env python3
import sys
import json
import re
import os
from pathlib import Path

LOG_FILE = Path(__file__).parent / "security.log"

def log_event(message: str):
    """Registra eventos de seguridad para debugging."""
    try:
        with open(LOG_FILE, "a") as f:
            import datetime
            timestamp = datetime.datetime.now().isoformat()
            f.write(f"[{timestamp}] {message}\n")
    except Exception as e:
        pass

def check_file_write(file_path: str) -> tuple[bool, str]:
    """Verifica si la escritura a un archivo es segura."""
    if not file_path:
        return False, ""

    file_path_normalized = file_path.lower().replace("\\", "/")

    protected_patterns = [
        (r"\.env($|\.)", "Archivo de variables de entorno"),
        (r"(id_rsa|id_ed25519|\.pem|\.key)$", "Archivo de claves privadas"),
        (r"alembic/versions/.*\.py$", "Migración de BD (requiere revisión manual)"),
    ]

    for pattern, reason in protected_patterns:
        if re.search(pattern, file_path_normalized, re.IGNORECASE):
            return True, reason

    return False, ""

def main():
    try:
        log_event("=== HOOK INICIADO ===")

        # Leer stdin
        input_text = sys.stdin.read()
        log_event(f"Input recibido: {input_text[:200]}")

        if not input_text.strip():
            log_event("No hay input, intentando variables de entorno")
            sys.exit(0)

        input_data = json.loads(input_text)
        tool_name = input_data.get("tool_name", "")
        tool_input = input_data.get("tool_input", {})

        log_event(f"Tool: {tool_name}")
        log_event(f"Tool input: {json.dumps(tool_input)}")

        blocked = False
        reason = ""

        if tool_name in ("Write", "Edit", "MultiEdit"):
            file_path = tool_input.get("file_path", "")
            log_event(f"Archivo a modificar: {file_path}")
            blocked, reason = check_file_write(file_path)

        if blocked:
            log_event(f"*** BLOQUEADO: {reason} ***")
            output = {
                "hookSpecificOutput": {
                    "hookEventName": "PreToolUse",
                    "permissionDecision": "deny",
                    "permissionDecisionReason": f"Bloqueado por política de seguridad: {reason}"
                }
            }
            json.dump(output, sys.stdout)
            sys.exit(1)
        else:
            log_event("Acción permitida")
            sys.exit(0)

    except json.JSONDecodeError as e:
        log_event(f"ERROR JSON: {str(e)}")
        sys.exit(0)
    except Exception as e:
        log_event(f"ERROR: {str(e)}")
        sys.exit(0)

if __name__ == "__main__":
    main()