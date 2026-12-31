# TinfoilRadar

**Radar público de teorías conspirativas, archivos desclasificados y predicciones virales** — diseñado en estética terminal negro/naranja para separar la evidencia documental del *hype* de internet y combatir el sesgo de supervivencia mediante un *track record* auditable de fuentes.

## Características principales (v3)

- **Directorio filtrable y buscable** con 50 expedientes curados (más propuestas comunitarias aprobadas y sobrescrituras editoriales en Supabase) cubriendo los 5 estados del archivo.
- **Doble puntuación transparente (estilo *Rotten Tomatoes + Metaculus*):**
  - **Índice de Evidencia Documental (0–100 %):** 5 criterios públicos de 20 puntos.
  - **Termómetro Comunitario (0–100 %):** votos compartidos en Supabase con protección anti-granjas (`ip_hash`) y actualización optimista sincronizada con la Matriz SVG.
- **SEO + Open Graph dinámico por expediente:**
  - Rutas limpias `/expediente/EXP-013` con `<title>`, meta tags OG/Twitter dinámicos y JSON-LD `schema.org/ClaimReview`.
  - Tarjetas PNG dinámicas `1200×630` generadas en servidor (`/api/og?id=EXP-013`) sin dependencias npm.
  - `/sitemap.xml` dinámico y `/robots.txt`.
- **Reto Diario determinista «¿Real o Humo?» (tipo Wordle):** misma tanda de 6 rondas cada día UTC para todos los jugadores, racha diaria, comparativa mundial en Supabase (`/api/quiz`) y diploma PNG.
- **Verificador IA en vivo (`/api/verify`):**
  - Consultas en paralelo a **8 fuentes** (**Google Fact Check**, **Prensa en vivo Google News**, **Wayback Machine** con congelación activa, **Archive.org FOIA**, **Wikipedia ES/EN**, **OpenAlex Papers**, **Polymarket** y **Manifold Markets**) + guardrails y puntuación calibrada de **TypeSafe AI Jev (`jev-latest`)**.
  - Caché de 12 h, feed público de **Últimas auditorías en vivo**, detección automática de fechas límite futuras y descarga de tarjetas virales PNG (`16:9` y `9:16`).
- **Comunidad con guardrails y utilidad:**
  - **Notas comunitarias** con URL obligatoria, filtro de Jev y voto de utilidad («¿Aporta contexto? Útil / No útil») destacando automáticamente la nota mejor valorada.
  - **Propuestas de nuevos expedientes (`+ Proponer`)** con selector de fuente y cola de moderación en Supabase.
  - **El Parte Semanal** (newsletter real en Supabase + sincronización opcional con Resend).
- **Operación y analítica:**
  - **Panel editorial protegido (`/admin`)** para aprobar propuestas, moderar notas, revisar logs Jev, gestionar alertas de caducidad y actualizar veredictos sin redeploy.
  - **Vercel Cron diario (`/api/cron`)** que revisa expedientes `en_curso` vencidos o próximos a vencer (≤ 7 días).
  - **Ranking de Fuentes** con exportación PNG por fuente y **Vercel Web Analytics**.

## Estructura del proyecto

```text
archivo-veredicto/
├── index.html                  # Aplicación principal + Vercel Analytics + WebSite JSON-LD
├── admin.html                  # Consola editorial protegida (/admin)
├── robots.txt                  # Reglas de rastreo + Sitemap
├── package.json                # Node 20+ ESM sin dependencias npm externas
├── api/                        # 11 Vercel Serverless Functions (≤ 12 límite Hobby)
│   ├── _lib/
│   │   ├── http.js             # CORS estricto, hashing IP, timing-safe y extracción de fechas
│   │   ├── rateLimit.js        # Rate limiting de doble capa (memoria + Supabase)
│   │   ├── sources.js          # Google Fact Check, Wayback (+Save), Wikipedia y Polymarket
│   │   ├── jev.js              # TypeSafe AI Jev (/v1/systemone) + guardrails notas/propuestas
│   │   ├── supabase.js         # Cliente PostgREST ligero (soporta sb_secret_ y service_role)
│   │   └── ogPng.js            # Generador nativo de PNG 1200x630 y SVG sin dependencias
│   ├── health.js               # GET /api/health
│   ├── verify.js               # GET/POST /api/verify (auditoría, caché 12h, feed, Wayback Save)
│   ├── votes.js                # GET/POST /api/votes (votos compartidos + control ip_hash)
│   ├── notes.js                # GET/POST /api/notes (notas Jev + voto de utilidad)
│   ├── submissions.js          # GET/POST /api/submissions (propuestas + overrides públicos)
│   ├── newsletter.js           # POST /api/newsletter (Supabase + Resend opcional)
│   ├── quiz.js                 # GET/POST /api/quiz (estadísticas reto diario)
│   ├── dossier.js              # SSR /expediente/:id (OG + ClaimReview) y /sitemap.xml
│   ├── og.js                   # GET /api/og?id=... (PNG dinámico 1200x630)
│   ├── admin.js                # GET/POST /api/admin (moderación protegida por ADMIN_SECRET)
│   └── cron.js                 # GET/POST /api/cron (revisión diaria de caducidades)
├── supabase/
│   └── schema.sql              # Esquema completo de 10 tablas + índices + RLS
├── styles/                     # Sistema visual claro/oscuro de alto contraste
├── data/                       # Catálogo curado (50 expedientes + 50 logos ASCII + 6 fuentes)
├── js/                         # Controlador, matriz SVG, reto diario, verificador, tarjetas y admin
├── vercel.json                 # Rewrites SEO, Cron diario, includeFiles y cabeceras de seguridad
└── .env.example                # Plantilla completa de variables de entorno
```

## Variables de entorno en Vercel

| Variable | Obligatoria | Qué activa |
| :--- | :--- | :--- |
| `SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL` | Recomendada | Base de datos compartida (ejecuta [`supabase/schema.sql`](supabase/schema.sql)). |
| `SUPABASE_SECRET_KEY` / `SUPABASE_SERVICE_ROLE_KEY` | Recomendada | Persistencia completa en las 10 tablas de Supabase. |
| `ADMIN_SECRET` | Recomendada | Protege `/admin` y `/api/admin` con token Bearer. |
| `CRON_SECRET` | Recomendada | Autentica las ejecuciones automáticas del cron diario `/api/cron`. |
| `TYPESAFE_API_KEY` | Opcional | **TypeSafe AI Jev**: guardrails legales y puntuación calibrada. |
| `TYPESAFE_MODEL` | Opcional | Modelo Jev (por defecto `jev-latest`). |
| `GOOGLE_FACT_CHECK_API_KEY` | Opcional | **Google Fact Check Tools API** (*ClaimReview*: Maldita, Newtral, Chequeado, Snopes, AFP). |
| `ALLOWED_ORIGINS` | Opcional | Dominios extra permitidos en CORS (separados por comas). |
| `RESEND_API_KEY` + `RESEND_AUDIENCE_ID` | Opcional | Sincronización automática de suscriptores de *El Parte Semanal* con Resend. |

## Política editorial

- Sin difamación contra personas físicas vivas.
- Separación estricta entre evidencia documental verificable y percepción comunitaria.
- Sin apuestas con dinero real.
