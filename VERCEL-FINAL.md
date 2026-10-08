# Vercel: MVP de presentación

Alcance actualizado por el usuario el 8 de octubre de 2026: versión publicada para presentación a un grupo pequeño, sin fines comerciales ni ingresos. content/presentacion.json aprueba la selección de 20 lugares, 16 eventos y tres propuestas. Los datos en revisión siguen identificados y las rutas no se convierten en itinerarios operativos verificados.

## Configuración

- Root Directory: valditour_mvp si se importa todo Valditour; raíz del paquete si se usa la entrega preparada.
- Framework Preset: Other; Next.js genera una exportación estática.
- Node.js: 24.x.
- Install Command: npm ci.
- Build Command: npm run build:presentacion.
- Output Directory: out.
- Sin variables de entorno, backend ni credenciales obligatorias para la aplicación.

vercel.json contiene estos ajustes y los encabezados de seguridad. La presentación emite noindex/nofollow. Esto evita solicitar indexación; para limitar acceso a invitados se debe activar protección de despliegue en Vercel. Los comandos actuales no crean cuentas ni suben nada.

## Criterio de publicación

build:presentacion valida contrato, referencias, recursos, selección aprobada y ausencia de rutas privadas en la salida. No exige datos de una operación turística comercial para esta presentación. Conserva créditos, permisos, fuentes y estados desconocidos.

build:publicacion y validate:m0 se mantienen para una eventual versión operativa posterior; no son el destino configurado ahora. Publicado para presentación se registra por versión/selección, separado de la verificación operativa de cada ficha.

## Entrega local

npm run prepare:vercel crea una carpeta nueva en entrega con código, recursos, catálogo, manifiesto y esta guía. Excluye node_modules, cachés, out local, resultados, respaldos y archivos de entorno. .vercelignore excluye esos archivos al cargar con CLI. Las entregas anteriores son históricas y no representan este alcance.

Comprobar con npm run check, npm run build:presentacion y npm run test:e2e. No añadir una reescritura global hacia inicio; deben conservarse fichas, enlaces directos y páginas no encontradas. La subida necesita una autorización posterior explícita.

Referencias: [configuración de Vercel](https://vercel.com/docs/project-configuration/vercel-json) y [Node.js](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).
