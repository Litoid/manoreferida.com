# ManoReferida — Worker-Only Identity Verifier (Google Cloud Run)

Microservicio stateless en Python (`FastAPI`) dedicado **exclusivamente** a validar la **cédula/ID + video selfie de vida** de los **trabajadores** (albañiles, pintores, carpinteros, niñeras, empleadas domésticas). Las **familias** que contratan nunca pasan por validación biométrica.

## Despliegue en Google Cloud Run (`min-instances=0`)

```bash
gcloud run deploy manoreferida-identity-verifier \
  --source ./services/identity-verifier-cloudrun \
  --region us-central1 \
  --min-instances 0 \
  --max-instances 5 \
  --memory 1Gi \
  --no-allow-unauthenticated
```

Luego configura la URL en `wrangler.jsonc` (`FACE_VERIFY_CLOUD_RUN_URL`) y guarda el token de servicio con `wrangler secret put FACE_VERIFY_SHARED_SECRET`.
