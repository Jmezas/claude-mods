# model-router

Envía cada turno al modelo adecuado según la dificultad de la tarea, para que las peticiones simples no gasten los tokens de un modelo grande.

Antes de cada prompt, un modelo pequeño de clasificación (Haiku por defecto) lo etiqueta como `simple`, `medium`, `complex` o `extreme`, o como `same` para mantener el nivel anterior en una continuación corta. Las peticiones del turno se envían después al modelo configurado para ese nivel: Haiku lee y explora el proyecto (`simple`), Sonnet con esfuerzo medio escribe código (`medium`), Opus piensa y resuelve lo difícil (`complex`), y Fable recibe lo que es demasiado complicado para Opus (`extreme`). Los subagentes nunca se reenrutan.

Cada prompt enrutado a Haiku o Sonnet lleva adjuntas, sin que el usuario las vea, unas reglas de exactitud: no inventar archivos, funciones, APIs ni resultados, verificar con herramientas antes de afirmar, decir que no sabe cuando no puede verificar y hacer preguntas concretas al usuario cuando falta información, en lugar de adivinar.

## Instalación

En el prompt de una sesión de terminal:

```text
/plugin install model-router --marketplace Jmezas/claude-mods
```

Desde una shell: `claude plugin install model-router --marketplace Jmezas/claude-mods`. Responde `y` a `Add marketplace?` y elige el ámbito de usuario.

## Comandos

- `/router` muestra el estado, el mapa de niveles, los modelos inutilizables y la última decisión.
- `/router on` y `/router off` activan o desactivan el enrutado.
- `/router simple|medium|complex|extreme` fuerza todos los prompts a un nivel.
- `/router auto` vuelve al clasificador.
- `/router log` muestra las últimas 20 decisiones con el prompt recortado.
- `/router probe` vuelve a sondear los modelos configurados.

## Configuración

`simpleModel`, `mediumModel`, `complexModel`, `extremeModel` y `classifierModel` se definen en `/config` o en `pluginConfigs.model-router.options` de la configuración. Los alias `haiku`, `sonnet`, `opus` y `fable` se resuelven a ids completos; un id completo se usa tal cual.

## Cadena de respaldo

Cada nivel es una cadena que termina en el modelo de la sesión. Simple prueba el modelo simple, luego el medio y después el modelo de la sesión; medium prueba Sonnet y después el modelo de la sesión; complex prueba Opus, luego Fable y después el modelo de la sesión; extreme prueba Fable y después el modelo de la sesión.

Al iniciar la sesión, cada modelo configurado recibe una petición de un token. Un modelo que responde con un error de la API se omite; una petición sin respuesta (conexión caída) no lo descarta. Si un modelo no da respuesta durante un turno, el router lo marca como inutilizable, muestra un aviso y reenvía la misma petición al siguiente modelo de la cadena. El turno continúa sin que nadie ejecute `/model`.

## Advertencias

Cambiar de modelo entre turnos invalida la caché de prompts del modelo anterior, así que una conversación larga que alterna niveles paga algunas reescrituras de caché. El clasificador añade una petición pequeña antes de cada prompt.
