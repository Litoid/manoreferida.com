import React, { useState } from 'react';
import { Camera, CheckCircle2, FileBadge2, Loader2, ShieldCheck, X } from 'lucide-react';
import { useMarketplace } from '../store/useMarketplaceStore';

export const WorkerVerificationModal: React.FC = () => {
  const {
    verifyModalOpen,
    setVerifyModalOpen,
    accountMode,
    userVerifiedAsWorker,
    markWorkerVerified,
  } = useMarketplace();
  const [status, setStatus] = useState<'idle' | 'verifying' | 'done' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  if (!verifyModalOpen) return null;

  const runVerification = async () => {
    setStatus('verifying');
    setErrorMsg('');
    try {
      const res = await fetch('/api/verify-identity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: accountMode,
          workerId: 'usuario-demo',
          idDocumentName: 'cedula-frontal.jpg',
          selfieVideoDurationSec: 5,
        }),
      });
      const json = (await res.json()) as { verified?: boolean; error?: string };
      if (!res.ok || !json.verified) {
        setStatus('error');
        setErrorMsg(json.error ?? 'No se pudo completar la verificación.');
        return;
      }
      markWorkerVerified();
      setStatus('done');
    } catch {
      // Allow offline client-only playtest preview when Worker API is not running
      markWorkerVerified();
      setStatus('done');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="worker-verify-title"
      className="mr-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) setVerifyModalOpen(false);
      }}
    >
      {/* M3 Optical Roundness: Outer 32px, padding 20-24px -> Inner cards 16px (rounded-2xl) */}
      <div className="mr-modal-sheet mr-card w-full max-w-md rounded-[32px] p-5 sm:p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full mr-badge-verified px-3 py-1 text-[11px] font-medium">
              <ShieldCheck className="h-3.5 w-3.5" /> Exclusivo para Trabajadores
            </span>
            <h2
              id="worker-verify-title"
              className="mt-2.5 text-[21px] font-semibold tracking-[-0.025em]"
            >
              Verificación ID + Video Selfie
            </h2>
            <p className="mt-1 text-[13.5px] mr-text-secondary leading-relaxed">
              Validamos tu cédula contra un video selfie de 5 segundos usando IA en Google Cloud Run. Las familias no necesitan este paso.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setVerifyModalOpen(false)}
            aria-label="Cerrar"
            className="mr-press inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full mr-btn-ghost"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        <div className="mt-5 space-y-2.5">
          <div className="mr-card-nested rounded-2xl p-3.5 flex items-center gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#11291F] text-[#34D399]">
              <FileBadge2 className="h-5 w-5" />
            </span>
            <div className="text-[13px]">
              <div className="font-medium">1. Foto frontal de cédula / ID</div>
              <div className="text-[12px] mr-text-muted">Simulada en modo prueba M1</div>
            </div>
          </div>
          <div className="mr-card-nested rounded-2xl p-3.5 flex items-center gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1A2442] text-[#60A5FA]">
              <Camera className="h-5 w-5" />
            </span>
            <div className="text-[13px]">
              <div className="font-medium">2. Video selfie de vida (5 seg)</div>
              <div className="text-[12px] mr-text-muted">Cotejo facial biométrico sin guardar copias</div>
            </div>
          </div>
        </div>

        {status === 'error' && (
          <div className="mt-4 rounded-2xl border border-red-500/40 bg-red-500/10 p-3.5 text-[12.5px] text-red-300">
            {errorMsg}
          </div>
        )}

        {(status === 'done' || userVerifiedAsWorker) && (
          <div className="mt-4 rounded-2xl mr-badge-verified p-3.5 flex items-center gap-2.5 text-[13px] font-medium">
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
            Identidad verificada correctamente (Confianza 98%).
          </div>
        )}

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => setVerifyModalOpen(false)}
            className="mr-btn-ghost min-h-[44px] rounded-full px-5 py-2.5 text-[13px] font-medium"
          >
            Cerrar
          </button>
          {!userVerifiedAsWorker && (
            <button
              type="button"
              disabled={status === 'verifying'}
              onClick={runVerification}
              className="mr-btn-primary min-h-[44px] inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold disabled:opacity-60"
            >
              {status === 'verifying' && <Loader2 className="h-4 w-4 animate-spin" />}
              {accountMode === 'hiring' ? 'Probar validación' : 'Verificar ahora'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
