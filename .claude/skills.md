# Skills aprendidas en el proyecto Flotas/LiveFlow

## LiveFlow - Phoenix LiveView Flow Library

### Elixir/Phoenix

1. **Estructuras de datos para diagramas de flujo**
   - `LiveFlow.Node` - Nodos con posición, handles, estado de selección/arrastre
   - `LiveFlow.Edge` - Conexiones entre nodos con diferentes tipos de paths
   - `LiveFlow.Handle` - Puntos de conexión (:source/:target) con posiciones
   - `LiveFlow.Viewport` - Estado de pan/zoom con transformaciones de coordenadas
   - `LiveFlow.State` - Contenedor principal con CRUD para nodos/edges

2. **Cálculo de paths SVG**
   - Bezier curves para conexiones suaves
   - Straight lines para conexiones directas
   - Step paths para conexiones ortogonales (90°)
   - Smoothstep paths para conexiones ortogonales con esquinas redondeadas usando curvas quadráticas (Q command)

3. **LiveComponents para UI interactiva**
   - `LiveFlow.Components.Flow` - Contenedor principal con SVG + HTML
   - `LiveFlow.Components.NodeWrapper` - Wrapper para nodos con handles
   - `LiveFlow.Components.Edge` - Renderizado SVG de conexiones
   - `LiveFlow.Components.Handle` - Puntos de conexión clickeables

4. **Manejo de eventos LiveView**
   - `lf:selection_change` - Cambio de selección de nodos/edges
   - `lf:node_change` - Cambios de posición/dimensiones de nodos
   - `lf:connect_start` - Inicio de conexión desde un handle
   - `lf:connect_move` - Movimiento durante el arrastre de conexión
   - `lf:connect_end` - Conexión completada (con source y target válidos)
   - `lf:connect_cancel` - Conexión cancelada (soltada fuera de un target válido)

### JavaScript

5. **Phoenix Hooks para interacciones fluidas**
   - `LiveFlowHook` - Hook principal que integra todos los managers
   - Pan/Zoom con wheel y drag
   - Node dragging con soporte multi-selección
   - Connection dragging entre handles
   - Transformaciones de coordenadas (screen ↔ flow space)

6. **Managers de interacción separados**
   - `PanZoomManager` - Control de viewport
   - `NodeDragManager` - Arrastre de nodos
   - `ConnectionManager` - Creación de conexiones
   - `SelectionManager` - Selección simple/múltiple/box

### CSS

7. **Estilos con CSS custom properties**
   - Variables para theming (colores, bordes, sombras)
   - Clases BEM-like para componentes (.lf-node, .lf-edge, etc.)
   - Animaciones para edges animados
   - Estilos responsive para handles y nodos

### Debugging y resolución de errores

8. **MatchError en path calculation**
   - Problema: Intentar pattern matching de tuplas contra lista de strings
   - Solución: Trackear coordenadas directamente en el acumulador del reduce

9. **FunctionClauseError en eventos**
   - Problema: Eventos del JS hook sin handlers en el LiveView
   - Solución: Agregar `handle_event/3` para cada evento que envía el hook

10. **Warnings de clause ordering**
    - Problema: Funciones con mismo nombre/aridad separadas por otras funciones
    - Solución: Agrupar todas las cláusulas de `handle_event` juntas, mover helpers privados al final

---

## Notas de implementación

### Arquitectura de datos
```
User Action → JS Hook (optimistic UI) → pushEvent → LiveView handle_event
    → State update → DOM patch → Hook.updated() → Re-measure
```

### Transformación de coordenadas
```javascript
screenToFlow(screenX, screenY) {
  return [
    (screenX - this.viewport.x) / this.viewport.zoom,
    (screenY - this.viewport.y) / this.viewport.zoom
  ];
}
```

### Evitar loops de re-render
Durante drag, JS actualiza DOM directamente. Solo la posición final se sincroniza con el servidor:
- Drag start: `pushEvent("lf:node_change", [{type: "position", dragging: true}])`
- Drag move: JS actualiza `style.left/top` directamente (sin llamada al servidor)
- Drag end: `pushEvent("lf:node_change", [{type: "position", dragging: false}])`
