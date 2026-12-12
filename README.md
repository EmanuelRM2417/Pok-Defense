# Pok-Defense — alfa 0.1

Tower Defense táctico PvE, prototipo no oficial. Sin dependencias ni compilación del cliente: HTML, CSS, módulos JS y Canvas 2D. Sprites animados PMD bajo demanda, sprites estáticos alternativos de PokéAPI y efectos pixel art originales. Los recursos remotos requieren conexión y pueden fallar; consultar créditos.

## Jugar / publicar
En GitHub, Settings > Pages > Build and deployment > Source: GitHub Actions (una sola vez). Después Actions > Publicar juego > Run workflow > main. El workflow ejecuta pruebas y publica únicamente site/. No hay despliegues automáticos. Para desarrollo local: servidor HTTP estático sobre site/; no abrir index con file://.

## Balance
site/balance.json es la fuente de verdad. Workflow manual **Balancear** (solo colaboradores con permisos de escritura) cambia un parámetro numérico existente y valida las pruebas antes de confirmar. No expone una contraseña ni un panel administrativo público. El futuro editor visual privado puede usar los mismos datos y API de servidor con autenticación; no guardar tokens en el cliente. Para aplicar cambios al juego publicado, ejecutar Publicar juego. No se publican workflows ni pruebas ni documentos internos. Este repositorio es público; sus fuentes y datos son visibles. Para confidencialidad cambiar a privado y configurar alojamiento privado compatible.

## Alcance
Kanto y Alola con 3 iniciales + 1 sin evolución (Farfetch’d / Luvdisc), colección, equipos hasta 6 y un legendario, gacha de fichas ganadas y misiones locales, ocho Balls, 13 familias seleccionables, evoluciones por tiempo, Eevee y Cosmoem ramificados, tres megas, supers manuales, interceptores e híbrido Mimikyu, tipos (inmunidades ×0.5), enemigos especializados y entrenadores, campaña de 10 oleadas e infinito con expansión hasta cinco ciudades y multiplicador tope. Pausa y velocidad ×2. Balance inicial experimental, no se ha probado en la PC del usuario.

## Pendiente
Verificar cobertura, anclajes y atribución detallada de sprites PMD y autorización de los titulares; catálogo completo y regiones restantes; más evoluciones, Nincada, megas y formas; ataques únicos para todas las especies; selección de objetivos enemigos más rica; mapas infinitos con expansión por chunks más allá de cinco ciudades, cámara dedicada, más jefes y telegráficos, balance y pruebas de navegador. El editor visual autenticado y hospedaje privado no están implementados. No hay backend ni multijugador. No añadir recursos protegidos de terceros sin autorización.

## Pruebas
node tests/engine.test.mjs
node --check site/app.mjs
