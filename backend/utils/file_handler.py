import os
import tempfile


def create_temp_sol_file(code: str) -> str:
    """Create a temporary Solidity file and return its absolute path."""
    fd, temp_path = tempfile.mkstemp(suffix=".sol", prefix="smartpatch_")
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as temp_file:
            temp_file.write(code)
        return temp_path
    except Exception:
        cleanup_temp_file(temp_path)
        raise


def cleanup_temp_file(filepath: str) -> None:
    """Remove a temporary file if it exists."""
    if filepath and os.path.exists(filepath):
        os.remove(filepath)
