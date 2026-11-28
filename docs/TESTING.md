# Verificación de la primera versión

Fecha: 28 de noviembre de 2026. Entorno: Windows, Node.js 24.19.0, Chrome mediante Playwright CLI. No se ha publicado un despliegue externo.

## Resultado

| Comprobación | Resultado observado |
| --- | --- |
| `npm.cmd run build` | Compilación de producción y comprobación TypeScript correctas |
| `npm.cmd run typecheck` | Correcto |
| `npm.cmd test` | 5 pruebas de calendario correctas: equivalencia Lima/UTC, límite anterior, desbloqueo, más de 24 horas y configuración inválida |
| Servidor de producción con fecha futura controlada | `/api/letter` responde 403; el estado está bloqueado |
| Servidor de producción con fecha pasada controlada | `/api/letter` responde 200 con la carta; el estado está desbloqueado |
| Caché de endpoints | `Cache-Control: no-store` confirmado |
| Manipulación mediante parámetros URL | No permite acceder a la carta antes de la fecha |
| Vista previa en producción | `/preview` y `/api/preview/letter` responden 404 |
| Texto privado en contenido público | No se encontró la dedicatoria en el HTML inicial ni en `.next/static` |
| Reloj del cliente adelantado a 2099 | El servidor sigue bloqueado y el botón permanece deshabilitado |
| Recorrido interactivo | Libro, sobre y carta completan la secuencia; aparece el amanecer |
| Doble pulsación | Se alcanza una única secuencia de lectura |
| Lectura accesible | Región y título accesibles; foco dirigido al título; papel con desplazamiento vertical |
| Repetición | Regresa al prólogo y permite comenzar de nuevo |
| Movimiento reducido | Se alcanza la lectura mediante fundidos breves |
| Silencio | La preferencia de silencio se mantiene al repetir |
| Pérdida simulada de WebGL | Se muestra el libro CSS y se puede alcanzar la carta |
| Escena 3D durante la lectura | Canvas desmontado para liberar el renderizado |
| Tamaños revisados | 320×740, 390×844, 768×1024 y 1440×1000; sin desbordamiento horizontal |

Las comprobaciones de endpoints se pueden repetir con:

```powershell
node scripts/verify-http.mjs http://127.0.0.1:3001 locked
node scripts/verify-http.mjs http://127.0.0.1:3002 unlocked
```

Cada comando requiere un servidor de producción iniciado con la fecha futura o pasada correspondiente. Las fechas controladas solo se aplicaron a procesos de prueba; no se modificó la fecha real del proyecto ni el reloj del sistema.

## Evidencia visual

Capturas locales en `output/playwright/` (no versionadas): prólogo de escritorio, espera en cuatro tamaños, libro abriéndose, libro abierto, sobre, carta y alternativa CSS. Se corrigió la apertura que inicialmente recortaba la cubierta en móvil y la superposición de textos a 320 px.

## Límites de la validación

- Los tamaños móviles se emularon en Chrome de escritorio. Safari, Firefox, WhatsApp y dispositivos físicos requieren validación posterior.
- No se han medido LCP, INP, CLS ni FPS en un teléfono real.
- En el recorrido normal no se observaron errores de consola tras añadir el icono. La combinación instalada Three.js/React Three Fiber registra una advertencia de deprecación de `THREE.Clock`.
- La pérdida artificial de contexto produjo errores gráficos capturados por la barrera de recuperación; la alternativa CSS y la carta siguieron funcionando. Esa prueba no equivale a un fallo observado durante el recorrido normal.
- La música es un boceto de síntesis, las páginas tienen geometría plana y la vegetación forma parte de la ilustración. El paisaje no tiene todavía capas de vegetación animadas de forma independiente.
- La dedicatoria y la firma siguen siendo provisionales. El texto definitivo debe guardarse en variables privadas de servidor antes de publicar.
