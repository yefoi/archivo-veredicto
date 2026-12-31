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
├── styles/
│   ├── tokens.css              # Sistema de diseño y variables de tema claro/oscuro
│   └── main.css                # Estilos editoriales responsivos
├── data/
│   ├── dossiers.js             # Catálogo curado de expedientes con criterios y cronologías
│   └── sources.js              # Historial verificable (track record) de fuentes
├── js/
│   ├── app.js                  # Controlador principal, filtros, drawer, modales y calculadora
│   ├── scoring.js              # Motor del Índice de Evidencia, brecha de hype y fechas límite
│   ├── storage.js              # Persistencia en localStorage
│   ├── matrix.js               # Visualización SVG interactiva Evidencia vs. Hype
│   └── shareCard.js            # Generador de tarjetas PNG en HTML5 Canvas
├── vercel.json                 # Configuración de cabeceras y URLs limpias para Vercel
└── .github/workflows/pages.yml # Despliegue automático a GitHub Pages
```

## Cómo ejecutar en local

No requiere paso de compilación ni instalación de dependencias. Basta con servir la carpeta con cualquier servidor estático:

```bash
python3 -m http.server 8080
```

O con Node.js:

```bash
npx serve .
```

Abre `http://localhost:8080` en tu navegador. También admite enlaces directos a cualquier expediente mediante hash (por ejemplo, `#EXP-013`).

## Despliegue en Vercel (recomendado)

El proyecto es 100 % estático y ya incluye [`vercel.json`](vercel.json) y [`.vercelignore`](.vercelignore):

1. Entra en [vercel.com/new](https://vercel.com/new) e importa el repositorio **`yefoi/archivo-veredicto`**.
2. Deja la configuración por defecto:
   - **Framework Preset:** `Other`
   - **Root Directory:** `./`
   - **Build Command:** *(vacío)*
   - **Output Directory:** *(vacío / `.`)*
3. Pulsa **Deploy**. Cada `git push` a `main` redesplegará automáticamente la web.

Si prefieres desplegar desde terminal con la CLI de Vercel:

```bash
npx vercel --prod
```

## Despliegue en GitHub Pages

El repositorio incluye el workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml). Para activarlo en GitHub:
1. Ve a **Settings → Pages**.
2. En **Build and deployment → Source**, selecciona **GitHub Actions**.
3. Cada `push` a `main` publicará automáticamente la web.

## Política editorial

- Sin difamación contra personas físicas vivas.
- Separación estricta entre evidencia documental verificable y percepción comunitaria.
- Sin apuestas con dinero real.
