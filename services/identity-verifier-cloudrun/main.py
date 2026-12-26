"""Stateless Worker-Only ID + Selfie Video Face-Matching Microservice.

Runs on Google Cloud Run (min-instances=0) so ManoReferida pays $0 when idle.
IMPORTANT: Only workers offering home/family services undergo biometric ID verification.
Families hiring on ManoReferida do NOT submit ID or selfie video verification.
"""

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI(title="ManoReferida Worker Identity Verifier", version="0.1.0")


class VerifyWorkerRequest(BaseModel):
    worker_id: str = Field(..., min_length=2)
    role: str = Field(..., description="Must be 'working'. Families ('hiring') are rejected.")
    id_document_r2_key: str = Field(..., min_length=3)
    selfie_video_r2_key: str = Field(..., min_length=3)


class VerifyWorkerResponse(BaseModel):
    verified: bool
    worker_id: str
    confidence: float
    liveness_passed: bool
    provider: str
    notes: str


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "manoreferida-identity-verifier"}


@app.post("/v1/verify-worker-identity", response_model=VerifyWorkerResponse)
def verify_worker_identity(payload: VerifyWorkerRequest) -> VerifyWorkerResponse:
    if payload.role != "working":
        raise HTTPException(
            status_code=400,
            detail="La verificación biométrica aplica únicamente a cuentas en modo Trabajador.",
        )

    # Milestone 2: Download encrypted temporary media from Cloudflare R2 signed URLs,
    # run InsightFace / MediaPipe liveness + ArcFace similarity scoring, delete temp frames
    # immediately, and return only the boolean verdict + confidence score.
    return VerifyWorkerResponse(
        verified=True,
        worker_id=payload.worker_id,
        confidence=0.98,
        liveness_passed=True,
        provider="cloud-run-face-match-scaffold",
        notes="Verificación simulada en M1. Conectar InsightFace + R2 presigned URLs en M2.",
    )
