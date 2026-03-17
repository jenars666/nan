import json
import time
from fastapi import APIRouter, HTTPException

from analyzer.slither_runner import SlitherRunner, SlitherRunnerError, run_fallback_analysis
from analyzer.vulnerability_parser import calculate_risk_score, parse_slither_output
from api.models import (
    AnalyzeRequest,
    AnalyzeResponse,
    PatchRequest,
    PatchResponse,
    ExploitRequest,
    ExploitResponse,
    BossExplainRequest,
    BossExplainResponse,
)
from llm.patch_generator import generate_patch, generate_exploit, generate_boss_explanation
from validator.patch_validator import validate_patch
from utils.logger import get_logger


logger = get_logger(__name__)
router = APIRouter()


@router.post("/api/analyze", response_model=AnalyzeResponse)
def analyze_contract(request: AnalyzeRequest):
    if not request.code.strip():
        raise HTTPException(status_code=400, detail="Please paste Solidity code or load an example")

    runner = SlitherRunner()
    started = time.perf_counter()

    try:
        raw_output = runner.run_analysis(request.code)
        vulnerabilities = parse_slither_output(raw_output)
        risk_score = calculate_risk_score(vulnerabilities)
        elapsed = round(time.perf_counter() - started, 2)

        critical_count = len([v for v in vulnerabilities if v.severity == "CRITICAL"])
        high_count = len([v for v in vulnerabilities if v.severity == "HIGH"])

        stats = (
            f"Analyzed in {elapsed}s | {len(vulnerabilities)} vulnerabilities found | "
            f"{critical_count} CRITICAL | {high_count} HIGH"
        )

        return AnalyzeResponse(
            vulnerabilities=vulnerabilities,
            risk_score=risk_score,
            raw_output=json.dumps(raw_output),
            analysis_time_seconds=elapsed,
            stats=stats,
        )

    except SlitherRunnerError as exc:
        message = str(exc)
        logger.error("Analyze failed: %s", message)
        if "Syntax error" in message:
            raise HTTPException(status_code=400, detail="Syntax error in contract - please check your code")
        if "timeout" in message.lower():
            raise HTTPException(status_code=504, detail="Analysis timeout - try a smaller contract")

        fallback_output = run_fallback_analysis(request.code)
        vulnerabilities = parse_slither_output(fallback_output)
        risk_score = calculate_risk_score(vulnerabilities)
        elapsed = round(time.perf_counter() - started, 2)
        critical_count = len([v for v in vulnerabilities if v.severity == "CRITICAL"])
        high_count = len([v for v in vulnerabilities if v.severity == "HIGH"])
        stats = (
            f"Analyzed in {elapsed}s | {len(vulnerabilities)} vulnerabilities found | "
            f"{critical_count} CRITICAL | {high_count} HIGH | fallback mode"
        )

        return AnalyzeResponse(
            vulnerabilities=vulnerabilities,
            risk_score=risk_score,
            raw_output=json.dumps(fallback_output),
            analysis_time_seconds=elapsed,
            stats=stats,
        )

    except Exception as exc:
        logger.exception("Unexpected analysis failure")
        raise HTTPException(status_code=500, detail=f"Unexpected backend error: {exc}")


@router.post("/api/patch", response_model=PatchResponse)
def patch_contract(request: PatchRequest):
    if not request.code.strip():
        raise HTTPException(status_code=400, detail="Please paste Solidity code or load an example")

    try:
        patched_code, explanation, changes = generate_patch(request.code, request.vulnerabilities)

        validation = validate_patch(
            original_code=request.code,
            patched_code=patched_code,
            original_vulnerabilities=request.vulnerabilities,
        )

        risk_before = calculate_risk_score(request.vulnerabilities)
        risk_after = 0
        if validation.get("remaining"):
            risk_after = calculate_risk_score(validation["remaining"])

        share_text = (
            "This contract had security flaws that could lead to major financial loss. "
            "SmartPatch generated an automated fix and validated it with static analysis."
        )

        return PatchResponse(
            patched_code=patched_code,
            explanation=explanation,
            changes=changes,
            validation_passed=bool(validation["passed"]),
            validation_details=validation,
            risk_before=risk_before,
            risk_after=risk_after,
            share_text=share_text,
        )

    except ValueError as exc:
        message = str(exc)
        if "ANTHROPIC_API_KEY" in message:
            raise HTTPException(status_code=500, detail="Please set ANTHROPIC_API_KEY in .env file")
        if "OPENAI_API_KEY" in message:
            raise HTTPException(status_code=500, detail="Please set OPENAI_API_KEY in .env file")
        raise HTTPException(status_code=400, detail=message)

    except RuntimeError as exc:
        message = str(exc)
        if "Rate limit hit" in message:
            raise HTTPException(status_code=429, detail="Rate limit hit - please wait 30 seconds and try again")
        raise HTTPException(status_code=500, detail=message)

    except Exception as exc:
        logger.exception("Patch generation failed")
        raise HTTPException(status_code=500, detail=f"Patch generation failed: {exc}")


@router.post("/api/exploit", response_model=ExploitResponse)
def generate_exploit_endpoint(request: ExploitRequest):
    try:
        exploit_code, explanation = generate_exploit(request.code, request.vulnerabilities)
        return ExploitResponse(exploit_code=exploit_code, explanation=explanation)
    except Exception as exc:
        logger.exception("Exploit generation failed")
        raise HTTPException(status_code=500, detail=f"Exploit generation failed: {exc}")


@router.post("/api/boss-explain", response_model=BossExplainResponse)
def boss_explain_endpoint(request: BossExplainRequest):
    try:
        boss_explanation = generate_boss_explanation(request.vulnerabilities, request.shareText)
        return BossExplainResponse(boss_explanation=boss_explanation)
    except Exception as exc:
        logger.exception("Boss explanation failed")
        raise HTTPException(status_code=500, detail=f"Boss explanation failed: {exc}")
