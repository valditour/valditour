# Valditour · Web estática

Nueva implementación del 6 de octubre de 2026, construida desde cero siguiendo el mockup aprobado. Next.js 16.4, React 19.3, TypeScript y JSON editorial; fuentes e ilustraciones locales. No requiere backend, cuentas ni GPS.

## Ejecutar con Node 24

```powershell
npm ci
npm run dev
```

Demo exportada:

```powershell
npm run check
npm run preview
```

Vista previa: http://127.0.0.1:4173. Desarrollo: http://127.0.0.1:3000. En Windows también se puede usar `scripts/Invoke-Valditour.ps1 -Task check -NodePath <ruta-a-node-24.exe>`.

## Estructura

```text
content/                 JSON y contrato editorial 2.0.0
src/app/                 Páginas y estados de Next
src/components/          Controles y presentación compartidos
src/features/            Catálogo, fichas, mapa, agenda, rutas, preferencias
src/domain/              Horarios, fechas, rutas y almacenamiento puro
src/repositories/        Lectura y selección del contenido
public/                  Ilustraciones propias y licencias de fuentes
scripts/                 Validación, build y servidor estático local
tests/unit/              Reglas críticas y recuperación
tests/e2e/               Recorridos Playwright y axe
docs/                    Producto, arquitectura y validación
```

Catálogo: 20 fichas, cuatro zonas. Agenda: 16 actividades anunciadas (IRONMAN y 70.3 tienen fichas propias por sus distintos inicios). Rutas: tres propuestas editoriales. Todos los datos continúan en revisión y la demo muestra esa condición; no atribuye afiliaciones ni tiempos faltantes.

## Funciones

Búsqueda sin tildes/mayúsculas, filtros en URL, regreso conservando resultados, fichas directas, disponibilidad por horario/temporada/feriado/excepción, fuentes, precios con unidad, agenda, asistente de tres pasos, favoritos y confirmaciones locales versionadas, restablecimiento de preferencias, copia/impresión de propuestas, error/vacío y mapa a demanda con alternativa de lista.

En «Dónde dormir», las fichas ofrecen «Consultar en la web oficial» para disponibilidad y reservas, con todas las fuentes y fecha de consulta dentro de «Ver Fuentes». El filtro y los estados de apertura turística no se aplican a habitaciones; no hay integración con sistemas de reservas ni llamadas automáticas.

Correcciones: `valditour11@gmail.com`, indicado por el usuario. Las fichas y la información de la muestra ofrecen un enlace que prepara un correo con nombre, URL y versión del contenido; la persona revisa y envía desde su aplicación de correo. No hay envío ni recepción automática de mensajes en la web.

Mapa: OpenStreetMap se solicita al elegir verlo. La investigación todavía no tiene entradas georreferenciadas verificadas; no hay marcadores inventados. Los enlaces externos ayudan a consultar ubicación sin certificar el acceso.

## Validación y publicación

```powershell
npm run typecheck
npm run lint
npm run validate:content
npm test
npm run build
npx playwright install chromium
npm run test:e2e
node scripts/audit-preview.mjs
npm run audit:content
npm run validate:m0
```

`check` ejecuta tipos, lint, contenido, unidades y exportación con Node 24. Playwright prueba la exportación, no solo desarrollo. El build prepara alias de los segmentos RSC que Next 16.4 solicita con nombres planos para mantener navegación en alojamiento estático.

Alcance vigente: MVP de presentación publicado sin fines comerciales para un grupo pequeño. `build:presentacion` valida la selección de `content/presentacion.json` y es el comando de Vercel. `validate:m0` y `build:publicacion` quedan reservados para una eventual versión operativa. En Vercel usar raíz `valditour_mvp`. Guía vigente: `docs/VERCEL-FINAL.md`.

Antes de publicar: revisar vigencia de eventos, horarios/precios, permisos, accesibilidad, afiliaciones, trayectos, responsable/contacto y condiciones del alojamiento. No cambiar los datos a publicado para eludir la revisión.

## Diseño y seguridad

Petróleo #153B42, fondo #F4F8F6, verde #CEE4DA y acción #176B5D; Manrope y Atkinson Hyperlegible locales bajo SIL OFL. Las ilustraciones no son fotos de destinos. Texto editorial sin HTML ejecutable, enlaces limitados a HTTP(S), retorno restringido al catálogo y almacenamiento validado sin secretos. Encabezados de seguridad previstos para Vercel; servidor local restringido a localhost.

Se aplicaron las skills del proyecto, referencias de Impeccable, Context7 y métodos de ECC. El motor de contexto de Impeccable no estuvo disponible y se siguió su lectura directa. Codex Security no devolvió el contexto de inicio del scan: ese análisis específico permanece pendiente. La revisión local no se presenta como un scan completado de ese complemento.

Evidencia actual: `docs/validacion/Implementacion_Web_2026-10-06.md`. Los resultados de la base anterior son históricos. Su respaldo permanece fuera de la aplicación y excluido de Git.

Revisión de fechas y horarios del 7 de octubre: `docs/validacion/Revision_Horarios_y_Fechas_2026-10-07.md`. Incluye las fuentes de las 36 fichas, coincidencias y discrepancias, y resultados de validación técnica. La información sin respaldo vigente permanece pendiente; no se confunden oficina, visitas, restaurante y tours.

Las aclaraciones explicativas se abren desde iconos «i» en tarjetas sobre el contenido, con cierre mediante toque o Escape y retorno del foco. Los cierres, cancelaciones, restricciones y datos desconocidos permanecen visibles. Validación: docs/validacion/Tarjetas_Informacion_2026-10-07.md.

## Correcciones del 7 de octubre de 2026

Roles editorial/verificación/publicación asignados provisionalmente al Equipo de Valdi Tour; el operador definitivo permanece pendiente. La consulta del catálogo conserva búsqueda, categoría, zona, fecha, hora y filtro de apertura en la URL; la agenda conserva fecha, zona e historial. Los favoritos de agenda móvil tienen 44 px y el borrado de preferencias requiere confirmación. El asistente filtra propuestas por interés, total aproximado, medio y día de visita, sin pedir hora de inicio. El cálculo operativo y la puerta editorial mantienen sus requisitos de conexiones dirigidas, origen, regreso y sumas, con pausas, margen y último ingreso. Las tres propuestas incluyen referencias de diez visitas, siete conexiones dirigidas y tres retornos de Google Maps. Los totales editoriales son 208, 274 y 364 minutos, sin regreso. Las entradas y aperturas pendientes mantienen las rutas en borrador. Evidencia: `docs/validacion/Revision_Logistica_y_Correcciones_2026-10-07.md`.

Contraste completo, versión 2026-10-07.5: `docs/validacion/verificacion-completa-2026-10-07/informe-final.md`. Incluye 20 lugares, 16 eventos y 3 rutas, con discrepancias y fuentes. `audit:content` comprueba todas las fichas a 319/1366 px y enlaces internos sobre una exportación servida en 4173.

Ajuste del asistente: opciones de hasta 4, 5 y 7 horas derivadas de los totales 208, 274 y 364 minutos, más No estoy seguro; visita solo por fecha, cierres diarios y resultados exclusivos de los filtros elegidos. Evidencia: `docs/validacion/planificador-2026-10-07/ajuste.md`.
