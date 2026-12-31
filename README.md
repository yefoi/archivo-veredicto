# Archivo Veredicto

**Directorio público de teorías conspirativas, archivos desclasificados y predicciones virales** — diseñado para separar la evidencia documental del *hype* de internet y combatir el sesgo de supervivencia mediante un *track record* auditable de fuentes.

## Características principales

- **Directorio filtrable y buscable** con 18 expedientes curados que cubren los 5 estados del archivo:
  - *Confirmada documentalmente* (MKUltra, PRISM/NSA, Operación Northwoods, Paperclip, Tuskegee)
  - *Parcialmente cierta* (AATIP, Proyecto Stargate, Cártel Phoebus, ECHELON)
  - *Expediente abierto* (Majestic 12 original, USS Nimitz «Tic-Tac», Síndrome de La Habana)
  - *Predicción en curso con fecha límite* (Hilo 4chan MJ-12/PLF/Trantaloids, Profesor Jiang *Predictive History*, Disclosure UAP)
  - *Desmentida / Bulo / LARP* (Alien de 4chan 2017, Proyecto Blue Beam, Fin del mundo 2012)
- **Doble puntuación transparente (estilo *Rotten Tomatoes + Metaculus*):**
  - **Índice de Evidencia Documental (0–100 %):** desglosado públicamente en 5 criterios auditables de 20 puntos.
  - **Termómetro Comunitario (0–100 %):** votación interactiva guardada en `localStorage`.
- **Matriz interactiva Evidencia vs. Hype (SVG):** gráfico de dispersión en 4 cuadrantes con tooltips dinámicos y acceso directo a cada expediente.
- **Ranking de Fuentes y «Profetas» (*Track Record*):** mide la tasa histórica verificada de aciertos frente a fallos de cada tipo de fuente (archivos FOIA, prensa, hilos de 4chan, analistas virales, profecías).
- **Cinta de última hora (*Classified Wire Ticker*) y Spotlight con cuenta atrás en vivo** (días, horas, minutos y segundos) para las predicciones activas con botón de **Expediente aleatorio**.
- **Reto viral «¿Real o Humo?»:** 6 rondas rápidas con sellos animados, racha de aciertos, resultado copiable estilo *Wordle* (`🟩🟩🟥🟩🟩🟩`) y diploma PNG descargable.
- **Voto rápido en 1 clic desde cada tarjeta** + enlace directo a X y WhatsApp.
- **Generador de Tarjetas Virales PNG en 2 formatos:** Horizontal `1200×630` (X / Reddit) y Vertical `1080×1920` (TikTok / Instagram Stories / Reels) usando `<canvas>`.
- **Notas de la Comunidad con fuente obligatoria** y **formulario para proponer nuevos expedientes** (persistidos localmente).
- **Calculadora interactiva de Metodología** para puntuar cualquier rumor nuevo con la rúbrica de 100 puntos.
- **Estética editorial de alto contraste en dos temas:** *Modo Papel* (claro) y *Modo Microfilm* (oscuro), 100 % Vanilla HTML, CSS y ES Modules sin dependencias de compilación.

## Estructura del proyecto

```text
archivo-veredicto/
├── index.html                  # Aplicación principal (SEO + estructura semántica)
├── package.json                # Node 20+ ESM sin dependencias npm externas
├── api/                        # Vercel Serverless Functions
│   ├── _lib/
│   │   ├── http.js             # Helpers HTTP, CORS y validación anti-SSRF
│   │   ├── sources.js          # Conectores: Google Fact Check, Wayback, Wikipedia y Polymarket
│   │   ├── jev.js              # Integración TypeSafe AI Jev (/v1/systemone) + fallback
│   │   └── supabase.js         # Cliente PostgREST ligero para Supabase
│   ├── health.js               # GET  /api/health (estado de motores)
│   ├── verify.js               # POST /api/verify (auditoría multi-fuente + Jev)
│   ├── votes.js                # GET/POST /api/votes (votos compartidos)
│   └── notes.js                # GET/POST /api/notes (notas filtradas por Jev)
├── supabase/
│   └── schema.sql              # Tablas PostgreSQL + políticas RLS para Supabase
├── styles/                     # Sistema visual claro/oscuro de alto contraste
├── data/                       # Catálogo semilla (18 expedientes + 6 fuentes)
├── js/                         # Controlador, matriz SVG, reto viral, verificador y tarjetas PNG
├── vercel.json                 # Cabeceras de seguridad, no-store en /api y URLs limpias
└── .env.example                # Plantilla de variables de entorno para Vercel
```

## Cómo ejecutar en local

```bash
# Modo completo (frontend + Vercel Serverless Functions):
npx vercel dev

# O solo frontend estático:
python3 -m http.server 8080
```

## Despliegue en Vercel y variables de entorno

Sin añadir ninguna clave, **`/api/verify`** ya consulta en vivo **Wayback Machine**, **Wikipedia (ES/EN)** y **Polymarket**. Añade estas variables opcionales en **Vercel → Settings → Environment Variables** para activar el resto de motores:

| Variable | Obligatoria | Qué activa |
| :--- | :--- | :--- |
| `TYPESAFE_API_KEY` | Opcional | **TypeSafe AI Jev** (`POST /v1/systemone`): guardrails de difamación/spam y puntuación calibrada en ~0,4 s. |
| `TYPESAFE_MODEL` | Opcional | Modelo Jev a usar (por defecto `jev-latest`). |
| `GOOGLE_FACT_CHECK_API_KEY` | Opcional | **Google Fact Check Tools API** (*ClaimReview*: Maldita, Newtral, Chequeado, Snopes, AFP). |
| `SUPABASE_URL` | Opcional | Base de datos compartida (ejecuta [`supabase/schema.sql`](supabase/schema.sql) en tu proyecto). |
| `SUPABASE_SERVICE_ROLE_KEY` | Opcional | Permite a `/api/votes`, `/api/notes` y `/api/verify` guardar votos, notas y logs en Supabase. |

1. Entra en [vercel.com/new](https://vercel.com/new) e importa **`yefoi/archivo-veredicto`**.
2. **Framework Preset:** `Other` · **Build Command:** *(vacío)* · **Output Directory:** *(vacío)*.
3. Pulsa **Deploy**. Cada `git push` a `main` redesplegará automáticamente la web y las funciones `/api/*`.

## Despliegue en GitHub Pages

El repositorio incluye el workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml). Para activarlo en GitHub:
1. Ve a **Settings → Pages**.
2. En **Build and deployment → Source**, selecciona **GitHub Actions**.
3. Cada `push` a `main` publicará automáticamente la web.

## Política editorial

- Sin difamación contra personas físicas vivas.
- Separación estricta entre evidencia documental verificable y percepción comunitaria.
- Sin apuestas con dinero real.
