/**
 * Node drag manager for LiveFlow
 */
export class NodeDragManager {
  constructor(hook) {
    this.hook = hook;
    this.draggingNodes = new Map(); // nodeId -> { startMouseX, startMouseY, startPosX, startPosY, element }
    this.lastPushTime = 0;
    this.pendingChanges = [];
  }

  /**
   * Check if we're currently dragging
   */
  isDragging() {
    return this.draggingNodes.size > 0;
  }

  /**
   * Start dragging a node
   */
  startDrag(nodeId, event) {
    if (!this.hook.config.nodesDraggable) return false;

    const nodeEl = this.hook.nodeLayer.querySelector(`[data-node-id="${nodeId}"]`);
    if (!nodeEl || nodeEl.dataset.draggable === 'false') return false;

    const [flowX, flowY] = this.hook.coords.eventToFlow(event);

    // If this node is selected, drag all selected nodes
    const nodesToDrag = this.hook.selectedNodes.has(nodeId)
      ? Array.from(this.hook.selectedNodes)
      : [nodeId];

    nodesToDrag.forEach(id => {
      const el = this.hook.nodeLayer.querySelector(`[data-node-id="${id}"]`);
      if (el && el.dataset.draggable !== 'false') {
        this.draggingNodes.set(id, {
          startMouseX: flowX,
          startMouseY: flowY,
          startPosX: parseFloat(el.style.left) || 0,
          startPosY: parseFloat(el.style.top) || 0,
          element: el
        });
        el.dataset.dragging = 'true';
      }
    });

    if (this.draggingNodes.size > 0) {
      this.pushDragStart();
      return true;
    }
    return false;
  }

  /**
   * Handle drag movement
   */
  moveDrag(event) {
    if (this.draggingNodes.size === 0) return;

    const [flowX, flowY] = this.hook.coords.eventToFlow(event);
    const changes = [];

    this.draggingNodes.forEach((drag, nodeId) => {
      let dx = flowX - drag.startMouseX;
      let dy = flowY - drag.startMouseY;

      // Snap to grid
      if (this.hook.config.snapToGrid) {
        const [snapX, snapY] = this.hook.coords.snapToGrid(
          drag.startPosX + dx,
          drag.startPosY + dy,
          this.hook.config.snapGridX,
          this.hook.config.snapGridY
        );
        dx = snapX - drag.startPosX;
        dy = snapY - drag.startPosY;
      }

      const newX = drag.startPosX + dx;
      const newY = drag.startPosY + dy;

      // Optimistic UI update
      drag.element.style.left = `${newX}px`;
      drag.element.style.top = `${newY}px`;

      changes.push({
        type: 'position',
        id: nodeId,
        position: { x: newX, y: newY },
        dragging: true
      });
    });

    // Throttled sync to server
    this.throttledPushChanges(changes);
  }

  /**
   * End dragging
   */
  endDrag() {
    if (this.draggingNodes.size === 0) return;

    const changes = [];

    this.draggingNodes.forEach((drag, nodeId) => {
      drag.element.dataset.dragging = 'false';

      changes.push({
        type: 'position',
        id: nodeId,
        position: {
          x: parseFloat(drag.element.style.left) || 0,
          y: parseFloat(drag.element.style.top) || 0
        },
        dragging: false
      });
    });

    this.draggingNodes.clear();

    // Final position push
    this.hook.pushNodeChange(changes);
    this.flushPendingChanges();
  }

  /**
   * Push drag start event
   */
  pushDragStart() {
    const changes = Array.from(this.draggingNodes.entries()).map(([id, drag]) => ({
      type: 'position',
      id,
      position: { x: drag.startPosX, y: drag.startPosY },
      dragging: true
    }));
    this.hook.pushNodeChange(changes);
  }

  /**
   * Throttled push of position changes
   */
  throttledPushChanges(changes) {
    const now = Date.now();
    if (now - this.lastPushTime > 50) {
      this.hook.pushNodeChange(changes);
      this.lastPushTime = now;
      this.pendingChanges = [];
    } else {
      this.pendingChanges = changes;
    }
  }

  /**
   * Flush any pending changes
   */
  flushPendingChanges() {
    if (this.pendingChanges.length > 0) {
      this.hook.pushNodeChange(this.pendingChanges);
      this.pendingChanges = [];
    }
  }

  destroy() {
    this.draggingNodes.clear();
    this.pendingChanges = [];
  }
}
