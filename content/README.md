# Contenido editorial, contrato 2.0.0

Datos conectados a la nueva demo mediante `src/repositories/content.ts`. `catalogo.schema.json` usa JSON Schema draft-07. `catalogo.editorial.json` cumple estructura y controles de integridad; todos sus registros están en borrador. La vista previa muestra esa condición y el modo de publicación aplica su gate editorial.

## Colecciones y separación de estados

Fuentes, zonas, lugares, eventos, grupos de eventos, rutas, trayectos, transportes, feriados, gestión editorial, historial y redirecciones. Estado de publicación independiente de calidad del dato y afiliación. Una fuente consultada no equivale a confirmación del operador. Las fuentes se vinculan mediante identificadores existentes.

Las categorías de producción son naturaleza, patrimonio, gastronomía y alojamiento. Museo/cultura/atractivo se conservan como subtipos de patrimonio; paisaje como subtipo de naturaleza. Comuna está en cada lugar. Los ocho sectores investigados pertenecen a cuatro zonas sin comuna única.

## Fechas y eventos

Fecha civil y hora local opcional con America/Santiago. `solo_fecha` permite anunciar un evento sin inventar hora; fecha final y hora final solo existen si hay evidencia. Los instantes pueden completarse cuando la hora exacta está confirmada y deben usar el desfase correspondiente. No convertir falta de hora en medianoche. Un evento de varias salas no debe recibir una sede única ficticia; lugares/zona pueden quedar pendientes.

El reloj inicial es actual; `agendaDesde` expresa el inicio de la selección, no simula hoy. Reloj de demostración exige fecha visible. Para eventos sin fin conocido, después de la última fecha anunciada no se seguirá afirmando que son próximos; se mostrará la precisión limitada sin inventar duración.

Fluvial tiene cuatro actividades vinculadas a un grupo, sin ficha padre adicional que infle el total. IRONMAN y 70.3 se separan por sus horas de inicio y comparten un grupo sin evento padre adicional. Cancelado/reprogramado conserva URL y cambio con fuente; historial y alias solo se llenan al existir cambios reales. El historial registra la revisión del 7 de octubre; no hay redirecciones nuevas.

## Disponibilidad, precios y rutas

Horario por temporadas, días ISO (1=lunes), tramos y excepciones. Se admiten franjas semanales distintas dentro de las mismas fechas; dos reglas aplicables al mismo día se consideran contradictorias. Fin excluyente; `finDiaSiguiente` representa horario nocturno. Calendario preparado para feriados nacionales regulares del 12 octubre al 31 diciembre 2026; no cubre extraordinarios/locales ni otros años. Fuera de esa cobertura hay incertidumbre.

Política de feriado por lugar: no inferir cierre global. Castillo de Niebla tiene horario semanal y cierres publicados; MuT tiene último ingreso y cierres especificados; El Bosque conserva el contraste entre calendarios oficiales y requiere confirmación. Datos incompletos/contradictorios de otros recintos permanecen en texto, sin horarios estructurados inventados. Cierre por servicio/sendero admite alcance distinto de todo el recinto. Consultar fuente y vigencia antes de calcular disponibilidad.

Precios contienen importe, moneda, unidad, grupo, condiciones, referencia y fuente. Para alojamiento incluir ocupación cuando proceda. `null` no significa cero; aporte voluntario no es precio fijo. No se afirma costo total de ruta con componentes pendientes.

Tres rutas son borradores temáticos. Orden, accesos, visitas, desplazamientos, pausas, margen y regreso aún deben revisarse. No hay trayectos o transportes inventados. `estimacionEditorial` permite mostrar presupuestos de visita, conexiones cartográficas y retorno separado con fuentes, alcance y limitaciones. Sus sumas y medios se validan, pero no completan `tiempo`, no prueban entradas exactas y no habilitan recomendaciones automáticas ni navegación. Ningún socio de la Cámara está confirmado; la opción asociada requiere evidencia y compatibilidad.

## Gestión y validación

Gestión editorial asigna provisionalmente los roles editorial/verificación/publicación al Equipo de Valdi Tour, por indicación del usuario el 7 de octubre. El operador definitivo sigue pendiente. El 7 de octubre el usuario designó `valditour11@gmail.com` como contacto de correcciones y se habilitó «Informar un dato incorrecto». El enlace abre un borrador editable en la aplicación de correo; no realiza envíos automáticos ni almacena mensajes en la web. Revisiones periódicas son una pauta de trabajo, no garantía de información vigente. Verificar eventos 48 horas antes de presentación y cambios urgentes al conocerlos.

La aplicación usa `scripts/validate-content.mts` con Ajv y formatos como dependencias propias. `validate:content` comprueba esquema, referencias, fechas, sectores, orden y coherencia; `validate:m0` añade mínimos publicables y requisitos de imágenes, entradas, logística y responsables. No verifica sitios externos ni permisos jurídicos. El modo de publicación bloquea esta preparación incompleta. Las herramientas externas de `../../valditour_docs/herramientas/` conservan la preparación documental previa.

La herramienta generadora lee el banco de investigación inicial. No volver a ejecutarla sobre cambios editoriales posteriores sin revisarlos: podría sobrescribirlos. El JSON preparado es el punto de partida vigente para la nueva implementación. La versión 2026-10-07.5 incorpora el contraste completo (`docs/validacion/verificacion-completa-2026-10-07`), horarios múltiples en IRONMAN 70.3 y estimaciones de rutas. `horarios.requiereConfirmacion` impide afirmar apertura cuando las páginas oficiales discrepan; `observaciones` muestra límites específicos. La versión 2026-10-07.4 incorporó la asignación editorial y la duración media de Niebla; la revisión previa de fechas y horarios se conserva en `../docs/validacion/revision-horarios-fuentes-2026-10-07.json`, con resultados, fuentes y discrepancias de los 36 registros.

Pendiente registrado: procesar fotografías ligeras para el futuro modo sin conexión, con AVIF/WebP y tamaños adaptados, almacenando una sola versión por foto del contenido elegido. Los objetivos de peso y aceptación están en `../docs/planificacion/Valditur_Plan_Desarrollo_MVP.md`; todavía no hay procesamiento ni caché sin conexión implementados.

## Alcance vigente: presentación publicada

Por instrucción del usuario el 8 de octubre de 2026, content/presentacion.json aprueba la selección para una versión de presentación a un grupo pequeño y sin fines comerciales. El estado publicado corresponde a esta versión y su selección. El estado editorial de cada ficha mantiene la investigación real; no implica verificación operativa. build:presentacion es la publicación configurada en Vercel y no requiere completar el M0 operativo para mostrar la presentación.
