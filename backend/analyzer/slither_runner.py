import json
import os
import re
import subprocess
import sys
from typing import Any, Dict, List, Optional

from utils.file_handler import cleanup_temp_file, create_temp_sol_file
from utils.logger import get_logger


logger = get_logger(__name__)


class SlitherRunnerError(Exception):
    pass


def _make_detector(check: str, impact: str, line_number: int, description: str, snippet: str) -> Dict[str, Any]:
    return {
        "check": check,
        "impact": impact,
        "description": description,
        "elements": [
            {
                "type": "statement",
                "name": snippet.strip(),
                "source_mapping": {
                    "lines": [line_number],
                },
            }
        ],
    }


def run_fallback_analysis(code: str) -> Dict[str, Any]:
    detectors: List[Dict[str, Any]] = []
    lines = code.splitlines()
    line_lookup = {index + 1: line for index, line in enumerate(lines)}

    call_line = None
    balance_update_line = None
    for line_number, line in line_lookup.items():
        stripped = line.strip()
        if stripped.startswith("//") or stripped.startswith("///"):
            continue
        if ".call{value:" in stripped or ".call{" in stripped:
            call_line = line_number
        if "balances[msg.sender] -=" in stripped or "balances[msg.sender] = balances[msg.sender] -" in stripped:
            balance_update_line = line_number

    if call_line and balance_update_line and call_line < balance_update_line:
        detectors.append(
            _make_detector(
                "reentrancy-eth",
                "high",
                call_line,
                "External value transfer happens before the balance is updated, enabling reentrancy.",
                line_lookup[call_line],
            )
        )

    for line_number, line in line_lookup.items():
        stripped = line.strip()
        if stripped.startswith("//") or stripped.startswith("///"):
            continue
        if "unchecked {" in stripped:
            detectors.append(
                _make_detector(
                    "unchecked-arithmetic",
                    "medium",
                    line_number,
                    "Unchecked arithmetic can bypass balance safety and create overflow or underflow behavior.",
                    line,
                )
            )
        if "tx.origin" in stripped:
            detectors.append(
                _make_detector(
                    "tx-origin-auth",
                    "high",
                    line_number,
                    "Authorization relies on tx.origin instead of msg.sender, allowing phishing-style privilege escalation.",
                    line,
                )
            )

    return {
        "success": True,
        "engine": "fallback",
        "results": {
            "detectors": detectors,
        },
    }


class SlitherRunner:
    def __init__(self, default_solc_version: Optional[str] = None):
        self.default_solc_version = default_solc_version or os.getenv("SOLC_VERSION", "0.8.0")
        scripts_dir = os.path.dirname(sys.executable)
        self.slither_command = os.path.join(scripts_dir, "slither.exe")
        self.solc_select_command = os.path.join(scripts_dir, "solc-select.exe")
        self.solc_command = os.path.join(scripts_dir, "solc.exe")

        if not os.path.exists(self.slither_command):
            self.slither_command = "slither"
        if not os.path.exists(self.solc_select_command):
            self.solc_select_command = "solc-select"
        if not os.path.exists(self.solc_command):
            self.solc_command = "solc"

    def _ensure_solc_version(self, version: str) -> None:
        """Try to select/install the requested solc version through solc-select."""
        try:
            subprocess.run(
                [self.solc_select_command, "use", version, "--always-install"],
                capture_output=True,
                text=True,
                timeout=20,
                check=True,
            )
            logger.info("Using solc version %s", version)
        except FileNotFoundError as exc:
            raise SlitherRunnerError("Please run: solc-select install 0.8.0") from exc
        except subprocess.CalledProcessError as exc:
            logger.error("solc-select failed: %s", exc.stderr)
            raise SlitherRunnerError("Please run: solc-select install 0.8.0") from exc
        except subprocess.TimeoutExpired as exc:
            raise SlitherRunnerError("solc-select timed out while selecting compiler") from exc

    def _run_slither(self, temp_path: str) -> subprocess.CompletedProcess[str]:
        command = [
            self.slither_command,
            temp_path,
            "--json",
            "-",
            "--solc-remaps",
            "@openzeppelin/=node_modules/@openzeppelin/",
        ]
        logger.info("Running Slither analysis")
        return subprocess.run(
            command,
            capture_output=True,
            text=True,
            timeout=30,
        )

    @staticmethod
    def _looks_like_compiler_issue(stderr: str) -> bool:
        hints = [
            "solc",
            "compiler version",
            "pragma",
            "source file requires different compiler version",
            "no solc version set",
        ]
        lowered = stderr.lower()
        return any(hint in lowered for hint in hints)

    def _ensure_compiler_available(self) -> None:
        try:
            result = subprocess.run(
                [self.solc_command, "--version"],
                capture_output=True,
                text=True,
                timeout=15,
            )
            if result.returncode == 0:
                return
        except FileNotFoundError:
            pass
        except subprocess.TimeoutExpired as exc:
            raise SlitherRunnerError("Please run: solc-select install 0.8.0") from exc

        self._ensure_solc_version(self.default_solc_version)

    def run_analysis(self, code: str) -> Dict[str, Any]:
        temp_path = create_temp_sol_file(code)
        try:
            self._ensure_compiler_available()
            result = self._run_slither(temp_path)
            stderr = (result.stderr or "").lower()

            if result.returncode != 0 and self._looks_like_compiler_issue(stderr):
                logger.warning("Slither reported compiler issue, attempting solc-select fallback")
                self._ensure_solc_version(self.default_solc_version)
                result = self._run_slither(temp_path)

            stderr = (result.stderr or "").lower()
            stdout = result.stdout or ""

            if "slither" in stderr and "not recognized" in stderr:
                raise SlitherRunnerError("Please run: pip install slither-analyzer")

            if "solc" in stderr and "not found" in stderr:
                raise SlitherRunnerError("Please run: solc-select install 0.8.0")

            if "parsererror" in stderr or "syntax error" in stderr:
                raise SlitherRunnerError("Syntax error in contract - please check your code")

            if result.returncode != 0 and not stdout.strip():
                raise SlitherRunnerError(stderr.strip() or "Slither analysis failed")

            json_text = stdout.strip()
            # Slither can print warnings around JSON; isolate the object when needed.
            if not json_text.startswith("{"):
                match = re.search(r"\{.*\}", json_text, re.DOTALL)
                if match:
                    json_text = match.group(0)

            if not json_text:
                return {"results": {"detectors": []}}

            try:
                return json.loads(json_text)
            except json.JSONDecodeError as exc:
                logger.error("Invalid Slither JSON output: %s", stdout)
                raise SlitherRunnerError("Failed to parse Slither output") from exc

        except subprocess.TimeoutExpired as exc:
            raise SlitherRunnerError("Analysis timeout - try a smaller contract") from exc
        except FileNotFoundError as exc:
            raise SlitherRunnerError("Please run: pip install slither-analyzer") from exc
        finally:
            cleanup_temp_file(temp_path)
