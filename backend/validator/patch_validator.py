from typing import Dict, List

from analyzer.slither_runner import SlitherRunner, SlitherRunnerError, run_fallback_analysis
from analyzer.vulnerability_parser import parse_slither_output
from api.models import Vulnerability


def validate_patch(
    original_code: str,
    patched_code: str,
    original_vulnerabilities: List[Vulnerability],
) -> Dict:
    runner = SlitherRunner()
    try:
        patched_raw = runner.run_analysis(patched_code)
        patched_vulnerabilities = parse_slither_output(patched_raw)
    except SlitherRunnerError:
        patched_raw = run_fallback_analysis(patched_code)
        patched_vulnerabilities = parse_slither_output(patched_raw)

    original_count = len(original_vulnerabilities)
    patched_count = len(patched_vulnerabilities)

    return {
        "passed": patched_count < original_count,
        "original_count": original_count,
        "patched_count": patched_count,
        "remaining": patched_vulnerabilities,
    }
