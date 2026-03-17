from typing import List, Optional

from pydantic import BaseModel, Field


class AnalyzeRequest(BaseModel):
    code: str = Field(..., min_length=1)
    filename: Optional[str] = "contract.sol"


class Vulnerability(BaseModel):
    id: str
    type: str
    severity: str
    line_number: int
    description: str
    affected_code: str
    gas_saved: int = 0


class AnalyzeResponse(BaseModel):
    vulnerabilities: List[Vulnerability]
    risk_score: int
    raw_output: str
    analysis_time_seconds: float
    stats: str


class PatchRequest(BaseModel):
    code: str = Field(..., min_length=1)
    vulnerabilities: List[Vulnerability]


class PatchResponse(BaseModel):
    patched_code: str
    explanation: str
    changes: List[str]
    validation_passed: bool
    validation_details: dict
    risk_before: int
    risk_after: int
    share_text: str


class ExploitRequest(BaseModel):
    code: str = Field(..., min_length=1)
    vulnerabilities: List[Vulnerability]


class ExploitResponse(BaseModel):
    exploit_code: str
    explanation: str


class BossExplainRequest(BaseModel):
    vulnerabilities: List[Vulnerability]
    shareText: Optional[str] = ""


class BossExplainResponse(BaseModel):
    boss_explanation: str
