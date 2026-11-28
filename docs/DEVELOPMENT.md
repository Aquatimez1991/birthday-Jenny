# Desarrollo y vista previa

Requisitos: Node.js 22 o posterior y npm.

```powershell
npm.cmd install
npm.cmd run dev
```

- `http://127.0.0.1:3000/`: experiencia con la fecha real y validación del servidor.
- `http://127.0.0.1:3000/preview`: vista previa local con dedicatoria de ejemplo y botón para alternar entre espera e historia.

La vista previa y su endpoint devuelven 404 cuando `NODE_ENV` no es `development`. Un parámetro URL no desactiva el bloqueo real.

## Personalización

Copiar `.env.example` a `.env.local`. Definir `LETTER_CONTENT` como párrafos separados por saltos de línea dobles, `LETTER_SIGNATURE`, `LETTER_TITLE` y `RECIPIENT_NAME`. El contenido nunca debe usar un nombre `NEXT_PUBLIC_*`. No versionar `.env.local`.

Si no se establece `LETTER_CONTENT`, el servidor entrega el texto provisional del README una vez cumplida la fecha. La vista previa siempre utiliza ese texto de ejemplo, incluso si existe una carta privada configurada.

## Verificación

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
npm.cmd start
```

La fecha por defecto es `2026-11-29T05:00:00Z` (medianoche en Lima). La cuenta visual avanza con `performance.now()` a partir de la sincronización con el servidor y se vuelve a validar al llegar a cero y al recuperar visibilidad. Los endpoints se evalúan por solicitud y envían `Cache-Control: no-store`.

La arquitectura separa el calendario, la carta de servidor, el director GSAP, el libro WebGL, el ambiente y el audio. El bucle de audio no inicia sonidos nuevos cuando la pestaña está oculta; la secuencia GSAP se pausa mientras no es visible.

## Publicación futura

El proyecto está preparado para Next.js en Vercel. Configurar las variables privadas de `.env.example` en el servidor de producción y verificar el enlace sin autenticación antes de compartirlo. Esta primera entrega se solicita como vista previa local, y no implica que exista una publicación de producción.
