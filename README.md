# Pokémon Defender
Tower Defense PvE no oficial. HTML, CSS, módulos JS y Canvas 2D. Publicación automática de cambios del juego en main, con pruebas previas y verificación pública.

## Publicar
Los cambios del juego en main activan Publicar juego automáticamente. Run workflow queda como respaldo. El workflow importa los CSV públicos de PokéAPI, preserva los ataques y estadísticas personalizados del catálogo base, aplica balance-overrides.json, verifica el catálogo y publica dist/. Requiere acceso de red y Pages configurado en Actions. Si una descarga o prueba falla, no publica una versión incompleta.

## Catálogo
El importador exige al menos 1025 especies, genera familias y evoluciones, agrega formas no exclusivas de combate, megas y nueve regiones. Todas las familias se desbloquean con fichas gratuitas; la Pokédex muestra las etapas evolutivas. Los Pokémon importados automáticamente tienen mecánicas y balance derivados de estadísticas y roles; NO son diseños personalizados individuales. El catálogo generado se construye al publicar, no está guardado entero en Git. Algunos sprites/formas pueden no existir en las fuentes externas.

## Gráficos
PMD SpriteCollab (XML y hojas animadas bajo demanda), sprite real alternativo de PokéAPI si falta una animación. Efectos y objetos pixel art de PMDCollab RawAsset: proyectiles, impactos, estados, portales, casas, árboles; Poké Balls de pixel art local. Respaldo de efectos pixel art originales. No se usan cuadrados con letras. Las formas que no tienen ruta PMD verificada usan sprite estático. Créditos en site/credits.html. Recursos de terceros sujetos a derechos y atribución; no existe licencia oficial de Pokémon ni garantía de disponibilidad. No monetizar. Considerar mantener el proyecto privado hasta disponer de autorización.

## Balance
Actions → Balancear → Run workflow. Requiere acceso de escritura de GitHub, valida el valor y guarda balance-overrides.json. No se publican credenciales ni un panel de administración. Después ejecutar Publicar juego. El panel visual privado con autenticación de servidor queda pendiente (Pages no ofrece autenticación de edición propia).

## Estado real
Los ejemplos de Kanto, Alola, Eevee, Grimer, Mimikyu, Cosmog y sus evoluciones tienen reglas explícitas. Las demás familias se generan con plantillas. Campaña de diez oleadas, infinito con expansión limitada, tres entrenadores, ocho Balls, misiones y gacha, guardado local. Faltan diseño manual por especie, todas las animaciones de formas/ataques únicos, cámara y expansión verdaderamente ilimitadas, validación de balance integral, pruebas de navegador y editor privado completo. No afirmar que se terminó la totalidad del juego sin estas comprobaciones.

## Interfaz y combate
Navegación por pantallas, Pokédex con ficha y afinidades, campaña secuencial de 71 encuentros, 39 Balls. Supers de activación directa, prioridades independientes, tarjetas de evolución ramificada y mapa ampliado con zoom. Los nuevos valores son experimentales; los sprites especiales dependen de las fuentes externas. La importación genera mecánicas para las especies no diseñadas individualmente.

## Control de combate
Pantalla de combate a viewport completo, rueda para zoom, navegación por casillas con mouse o WASD/flechas y Enter, teclas configurables, diálogos internos y academia interactiva de once pasos. Megas de 10 segundos, con multiplicadores explosivos configurados en datos. No se modifica el equipo ni las fichas de la cuenta al entrenar.

Megas: duración exacta de 10 segundos de combate, +50% PS, daño, alcance y frecuencia de ataque, −25% daño recibido. Únicamente halo animado y sprite de la forma durante la mega; desaparición inmediata del halo y regreso al sprite normal. Contador en HUD, sin explosión ni animación de retorno. No infligen daño adicional por transformación. La lección de mega espera el retorno a la forma normal.
