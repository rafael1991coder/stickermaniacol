# Sticker ManiaCol

Catálogo estático de stickers físicos, optimizado para celulares y adaptable a PC. Sitio: https://rafael1991coder.github.io/stickermaniacol/

## Desarrollo y publicación

No requiere dependencias adicionales ni servidor de producción. Ejecutar `npm start` para la vista local en http://localhost:4173 y `npm test` antes de publicar. GitHub Pages sirve los archivos estáticos de la raíz de la rama configurada.

`catalog.json` contiene una entrada por diseño, con código estable, colección, proporción medida y preview WebP. `categories.js` organiza los temas. Las imágenes públicas son previews de hasta 480 px con marca de agua; los originales y recortes de alta calidad se conservan fuera del repositorio. No subir PDF, hojas A4 originales ni credenciales. Se excluyen los recortes cortados, dudosos o que muestran varios stickers juntos. El registro de descartes permanece fuera del repositorio.

No hay panel administrativo para gestionar el catálogo. Los diseños nuevos se incorporan mediante Codex y se publican junto con su catálogo actualizado.

## Parámetros económicos

Todos los valores editables están centralizados en `pricing-config.js`; `quote-engine.js` contiene únicamente el cálculo reutilizable. Valores vigentes: A4 física 21 × 29,7 cm; área útil provisional 20 × 28,7 cm; separación 0,2 cm; sobrante aprovechable mínimo 5 × 5 cm.

| Material | Papel por A4 | Valor comercial por A4 |
|---|---:|---:|
| Adhesivo normal | 500 COP | 8.000 COP |
| Resistente al agua | 2.000 COP | 12.000 COP |
| Holográfico | 2.000 COP | 12.000 COP |

Impresión: 800 COP/A4. Recorte manual: 500 COP/unidad. Margen bruto mínimo: 35%. Precio mínimo: **3.000 COP por sticker normal y 4.000 COP por sticker blanco resistente al agua u holográfico**, para cualquier cantidad. Redondeo unitario hacia arriba a múltiplos de 100 COP. Estos parámetros sustituyen la regla anterior que aplicaba el mínimo solo a pedidos unitarios.

## Fórmula comercial

1. Ajustar las dimensiones solicitadas conservando la proporción. Las medidas son límites y la ficha muestra el ancho y alto efectivos. Rechazar tamaños que no caben en A4, ni siquiera girándolos.
2. Estimar el rendimiento **r** con acomodo rectangular real y giros de 90°, probando tres estrategias de ocupación. No se obtiene dividiendo áreas. Se usa el mejor acomodo encontrado, sin garantía de óptimo.
3. Precio comercial unitario = máximo del mínimo de su material y valor comercial de la hoja / r.
4. Precio por margen = ((papel + impresión) / r + recorte) / (1 - margen).
5. Precio base unitario = redondear hacia arriba a 100 el máximo del mínimo, precio comercial y precio por margen.

| Rendimiento | Normal por unidad | Resistente / holográfico por unidad |
|---|---:|---:|
| 4 o más | 3.000 | 4.000 |
| 3 | 3.000 | 4.000 |
| 2 | 4.000 | 6.000 |
| 1 | 8.000 | 12.000 |

La tabla corresponde a los parámetros vigentes; si cambian los costos, el control del margen puede elevar esos valores.

## Consumo y sobrantes del pedido

El carrito se distribuye por material en hojas A4 independientes mediante espacios libres rectangulares. Un sobrante debe admitir al menos el rectángulo configurable de 5 × 5 cm, después de las separaciones. Una franja estrecha no cuenta solo por tener mucha área.

Las regiones rectangulares aprovechables se recortan al área física útil y se calcula su **unión geométrica**, para no sumar dos veces las zonas superpuestas. Fracción imputable de una hoja = 1 - área recuperable / área útil. Si no queda un rectángulo aprovechable, la fracción es 1: hoja completamente consumida. Si la geometría supera el límite configurable de complejidad, el cálculo conservador imputa la hoja completa.

Costo imputable por material = suma de fracciones × (papel + impresión) + unidades × recorte. El subtotal requerido cubre simultáneamente la suma de tarifas base, el mínimo por unidad de su material, el valor comercial de las fracciones consumidas —incluidas todas las hojas completas— y costo imputable / (1 - margen). El ajuste se distribuye proporcionalmente entre las tarifas base y se redondea cada precio unitario hacia arriba a 100. Subtotal de producto = cantidad × precio unitario; total = suma de subtotales. Papel e impresión se imputan una sola vez por hoja y fracción.

Al agregar unidades se conservan las posiciones válidas anteriores y se aplica un piso del subtotal anterior de ese material, con la misma versión económica, para que el total no disminuya. Editar medidas, retirar unidades o eliminar diseños puede recalcular el acomodo. El resultado sigue siendo una cotización aproximada, pendiente de confirmar físicamente.

## Reutilizar en el APK Cotizador Sticker Maniacol

Cargar `pricing-config.js` antes de `quote-engine.js`. Ambos funcionan en navegador/WebView sin DOM y en Node con CommonJS. API principal: `StickerQuote.quote(rows, previousQuote)` o `require('./quote-engine.js').quote(rows, previousQuote)`.

Cada línea requiere `id`, `aspectRatio`, `requestedWidth`, `requestedHeight`, `quantity` y `material` (papel/resistente/holografico). La salida incluye medidas efectivas, rendimiento, precio unitario, subtotal por producto, total, distribución de hojas y datos internos para verificar rentabilidad. La interfaz comercial muestra únicamente precios, cantidades, medidas; no muestra hojas consumidas, costos ni márgenes internos. Mantener `previousQuote` al agregar unidades para conservar la monotonicidad.

## WhatsApp y envío

El cliente abre su WhatsApp con la cotización dirigida al **+57 312 661 1414**, la revisa y pulsa Enviar desde su cuenta. La página no envía mensajes ni cobra automáticamente. El mensaje incluye códigos, diseños, medidas solicitadas y efectivas, materiales, cantidades, precios unitarios, subtotales, total, contacto, destino y transportadora.

Stickers prepagados por transferencia. Flete no incluido y pagadero al recibir, sujeto a cobertura y servicio de Servientrega, Inter Rapidísimo o Envía. La cotización final está sujeta a confirmación.

Solo se guardan en el navegador productos, medidas y el plan del carrito. Nombre, teléfono, ciudad, departamento y notas no se guardan ni se transmiten a un servidor de la tienda; se incluyen en el enlace de WhatsApp cuando el cliente lo solicita.

La galería mezcla todos los diseños con una semilla que cambia cada hora. Al abrir o recargar la tienda se toma la mezcla de la hora actual; durante esa visita se conserva el orden para que «Ver más» no repita ni omita diseños. La búsqueda y los filtros respetan esa misma mezcla.
