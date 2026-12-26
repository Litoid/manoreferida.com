import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CITY_ZONES, PAY_BASIS_FILTER_LABELS, TRADE_CATEGORIES } from '../lib/constants';
import { useMarketplace } from '../store/useMarketplaceStore';
import type { CityZone, PayBasis, TradeCategory } from '../types/marketplace';

const STEPS = [
  'Oficio / Categoría',
  'Descripción',
  'Tarifa USD',
  'Fotos y Video 20s',
  'Revisar',
];

export const CreateListingWizardPage: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { accountMode, selectedCity, addPublishedService, addPublishedTask } = useMarketplace();

  const [kind, setKind] = useState<'service' | 'task'>(
    params.get('mode') === 'task' || accountMode === 'hiring' ? 'task' : 'service'
  );
  const [step, setStep] = useState(0);
  const [previewMode, setPreviewMode] = useState(false);

  const [category, setCategory] = useState<TradeCategory>('Albañilería');
  const [city, setCity] = useState<CityZone>(selectedCity);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [priceUsd, setPriceUsd] = useState('45');
  const [payBasis, setPayBasis] = useState<PayBasis>('day');
  const [beforeNote, setBeforeNote] = useState('');
  const [videoNote, setVideoNote] = useState('');

  const handlePublish = () => {
    const id = `new-${Date.now()}`;
    const slug = `${(title || category).toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()
      .toString()
      .slice(-4)}`;
    const numericPrice = Math.max(1, Number(priceUsd) || 30);

    if (kind === 'service') {
      addPublishedService({
        id,
        slug,
        workerId: 'w-mario',
        title: title.trim() || `${category} de confianza en ${city}`,
        summary:
          summary.trim() ||
          'Trabajo directo sin intermediarios, puntual y con materiales recomendados.',
        overview: summary.trim() || 'Atención personalizada para hogares de tu barrio.',
        deliverables: ['Cotización clara antes de empezar', 'Área limpia al finalizar'],
        howItWorks: ['Escríbeme por chat', 'Confirmamos horario y tarifa', 'Ejecuto el trabajo'],
        faqs: [],
        category,
        city,
        neighborhood: city.split('·')[1]?.trim() ?? city,
        createdAtIso: new Date().toISOString(),
        priceFromUsd: numericPrice,
        payBasis,
        deliveryText: 'Disponible esta semana',
        source: 'manoreferida',
        availableToday: true,
        isPro: false,
        skillTags: [category, 'Trato directo'],
        beforeAfterPairs: [],
      });
      navigate('/tratos');
    } else {
      addPublishedTask({
        id,
        slug,
        title: title.trim() || `Necesito apoyo de ${category}`,
        summary: summary.trim() || 'Buscamos persona recomendada para trabajo puntual en casa.',
        fullDescription: summary.trim() || 'Coordinar horario y herramientas por chat.',
        requirements: ['Referencias o verificación en ManoReferida'],
        responsibilities: ['Completar el trabajo acordado dejando todo limpio'],
        deliverables: ['Trabajo terminado a satisfacción'],
        category,
        city,
        neighborhood: city.split('·')[1]?.trim() ?? city,
        postedByName: 'Familia Maldonado',
        postedByInitials: 'FM',
        postedAtIso: new Date().toISOString(),
        budgetMinUsd: numericPrice,
        budgetMaxUsd: numericPrice + 30,
        payBasis,
        scheduleText: 'Por coordinar',
        urgencyText: 'Esta semana',
        source: 'manoreferida',
        emailConfirmed: true,
        tags: [category],
        applicantsCount: 0,
      });
      navigate('/explorar?tab=tasks');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] sm:text-[32px] font-bold tracking-[-0.03em]">
            {kind === 'service' ? 'Publicar mi servicio' : 'Publicar una tarea del hogar'}
          </h1>
          <p className="text-[13.5px] mr-text-secondary">
            Paso {step + 1} de {STEPS.length} · {STEPS[step]}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-full mr-card p-1">
            <button
              type="button"
              onClick={() => setKind('service')}
              className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                kind === 'service' ? 'bg-white text-black' : 'mr-text-muted'
              }`}
            >
              Servicio
            </button>
            <button
              type="button"
              onClick={() => setKind('task')}
              className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                kind === 'task' ? 'bg-white text-black' : 'mr-text-muted'
              }`}
            >
              Tarea
            </button>
          </div>
          <div className="inline-flex rounded-full mr-card p-1">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                !previewMode ? 'bg-[var(--mr-surface-elevated)] text-white' : 'mr-text-muted'
              }`}
            >
              Editar
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode(true)}
              className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                previewMode ? 'bg-[var(--mr-surface-elevated)] text-white' : 'mr-text-muted'
              }`}
            >
              Vista previa
            </button>
          </div>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-5 gap-2">
        {STEPS.map((label, idx) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(idx)}
            className={`h-1.5 rounded-full transition-colors ${
              idx <= step ? 'bg-[#34D399]' : 'bg-[var(--mr-border)]'
            }`}
            aria-label={label}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 mr-card rounded-2xl p-5 sm:p-6 space-y-5">
          {previewMode ? (
            <div className="space-y-3">
              <div className="text-[11.5px] uppercase tracking-wider mr-text-muted">Vista previa</div>
              <h2 className="text-[20px] font-bold">
                {title || (kind === 'service' ? `${category} en ${city}` : `Se busca ${category}`)}
              </h2>
              <p className="text-[14px] mr-text-secondary">
                {summary || 'Aquí aparecerá la descripción clara de tu publicación.'}
              </p>
              <div className="mr-card-nested rounded-xl p-4 inline-block">
                <div className="text-[11px] mr-text-muted">{kind === 'service' ? 'Desde' : 'Presupuesto'}</div>
                <div className="text-[20px] font-bold">
                  ${priceUsd || '45'} · {PAY_BASIS_FILTER_LABELS[payBasis]}
                </div>
              </div>
            </div>
          ) : (
            <>
              {step === 0 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[13px] font-medium mb-1.5">Oficio / Categoría *</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as TradeCategory)}
                      className="w-full rounded-xl mr-card-nested px-3.5 py-2.5 text-[14px] outline-none"
                    >
                      {TRADE_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium mb-1.5">Ciudad / Barrio *</label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value as CityZone)}
                      className="w-full rounded-xl mr-card-nested px-3.5 py-2.5 text-[14px] outline-none"
                    >
                      {CITY_ZONES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[13px] font-medium mb-1.5">Título claro *</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={
                        kind === 'service'
                          ? 'Ej: Pintura residencial limpia sin manchas'
                          : 'Ej: Arreglar bisagra de puerta y fuga en lavaplatos'
                      }
                      className="w-full rounded-xl mr-card-nested px-3.5 py-2.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium mb-1.5">Descripción</label>
                    <textarea
                      rows={5}
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      placeholder="Explica experiencia, herramientas que llevas o detalles importantes..."
                      className="w-full rounded-xl mr-card-nested p-3.5 text-[14px] outline-none"
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-medium mb-1.5">Tarifa en USD ($)</label>
                    <input
                      type="number"
                      min={1}
                      value={priceUsd}
                      onChange={(e) => setPriceUsd(e.target.value)}
                      className="w-full rounded-xl mr-card-nested px-3.5 py-2.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium mb-1.5">Modalidad</label>
                    <select
                      value={payBasis}
                      onChange={(e) => setPayBasis(e.target.value as PayBasis)}
                      className="w-full rounded-xl mr-card-nested px-3.5 py-2.5 text-[14px] outline-none"
                    >
                      {(['hour', 'day', 'project', 'month'] as PayBasis[]).map((b) => (
                        <option key={b} value={b}>
                          {PAY_BASIS_FILTER_LABELS[b]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-[13px] font-medium mb-1.5">
                      Evidencia Antes / Después (obligatorio en oficios)
                    </label>
                    <input
                      type="text"
                      value={beforeNote}
                      onChange={(e) => setBeforeNote(e.target.value)}
                      placeholder="Ej: Cocina con humedad -> sellada en 3 días (subida R2 en M2)"
                      className="w-full rounded-xl mr-card-nested px-3.5 py-2.5 text-[13.5px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium mb-1.5">
                      Guion corto de Video Presentación (20–30s)
                    </label>
                    <input
                      type="text"
                      value={videoNote}
                      onChange={(e) => setVideoNote(e.target.value)}
                      placeholder="Ej: Hola, soy... trabajo puntual y dejo todo limpio."
                      className="w-full rounded-xl mr-card-nested px-3.5 py-2.5 text-[13.5px] outline-none"
                    />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 rounded-full mr-badge-verified px-3 py-1 text-[12px] font-medium">
                    <CheckCircle2 className="h-4 w-4" /> Listo para publicar en {city}
                  </div>
                  <p className="text-[14px] mr-text-secondary">
                    Revisa tu tarifa: <strong>${priceUsd} USD ({PAY_BASIS_FILTER_LABELS[payBasis]})</strong> en <strong>{category}</strong>.
                  </p>
                </div>
              )}
            </>
          )}

          <div className="flex items-center justify-between pt-4 border-t mr-border">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="mr-btn-ghost inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" /> Anterior
            </button>
            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="mr-btn-primary inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-[13px] font-semibold"
              >
                Continuar <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePublish}
                className="mr-btn-primary rounded-full px-6 py-2.5 text-[13px] font-semibold"
              >
                Publicar ahora
              </button>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="mr-card rounded-2xl p-5 space-y-2">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#34D399]">
              <Clock className="h-3.5 w-3.5" /> Ventana editable de 24h
            </div>
            <p className="text-[13px] mr-text-secondary leading-relaxed">
              En el plan gratis puedes editar tu tarifa, texto y fotos durante las primeras <strong>24 horas</strong>. Después tu anuncio sigue activo y siempre puedes cambiar <strong>Disponible / Ocupado</strong>. Con <strong>Maestro Pro</strong> editas en cualquier momento.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
