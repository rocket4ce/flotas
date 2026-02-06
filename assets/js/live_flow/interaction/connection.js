/**
 * Connection manager for LiveFlow
 * Handles creating edges by dragging from handles
 */
export class ConnectionManager {
  constructor(hook) {
    this.hook = hook;
    this.connecting = null; // { nodeId, handleId, handleType, startX, startY, currentX, currentY }
  }

  /**
   * Check if currently connecting
   */
  isConnecting() {
    return this.connecting !== null;
  }

  /**
   * Start a connection from a handle
   */
  startConnection(nodeId, handleId, handleType, handlePosition, event) {
    if (!this.hook.config.nodesConnectable) return false;

    const handleEl = this.hook.container.querySelector(
      `[data-node-id="${nodeId}"] [data-handle-id="${handleId}"]`
    );
    if (!handleEl) return false;

    // Get handle center position in flow coordinates
    const rect = handleEl.getBoundingClientRect();
    const containerRect = this.hook.container.getBoundingClientRect();
    const screenX = rect.left + rect.width / 2 - containerRect.left;
    const screenY = rect.top + rect.height / 2 - containerRect.top;
    const [flowX, flowY] = this.hook.coords.screenToFlow(screenX, screenY);

    this.connecting = {
      nodeId,
      handleId,
      handleType,
      handlePosition: handlePosition || 'right',
      startX: flowX,
      startY: flowY,
      currentX: flowX,
      currentY: flowY
    };

    // Notify server (send to the LiveComponent)
    this.hook.pushEventTo(this.hook.el, 'lf:connect_start', {
      node_id: nodeId,
      handle_id: handleId,
      handle_type: handleType,
      from_position: handlePosition,
      from_x: flowX,
      from_y: flowY,
      to_x: flowX,
      to_y: flowY
    });

    return true;
  }

  /**
   * Move the connection preview
   */
  moveConnection(event) {
    if (!this.connecting) return;

    const [flowX, flowY] = this.hook.coords.eventToFlow(event);
    this.connecting.currentX = flowX;
    this.connecting.currentY = flowY;

    // Update server with new position for connection line rendering
    this.hook.pushEventTo(this.hook.el, 'lf:connect_move', {
      to_x: flowX,
      to_y: flowY
    });

    // Check for valid target handles
    this.checkHandleHover(event);
  }

  /**
   * End the connection attempt
   */
  endConnection(event) {
    if (!this.connecting) return;

    // Find target handle under cursor
    const target = this.findTargetHandle(event);

    if (target && this.isValidConnection(this.connecting, target)) {
      // Determine source and target based on handle types
      const isSourceHandle = this.connecting.handleType === 'source';

      this.hook.pushEventTo(this.hook.el, 'lf:connect_end', {
        source: isSourceHandle ? this.connecting.nodeId : target.nodeId,
        source_handle: isSourceHandle ? this.connecting.handleId : target.handleId,
        target: isSourceHandle ? target.nodeId : this.connecting.nodeId,
        target_handle: isSourceHandle ? target.handleId : this.connecting.handleId
      });
    } else {
      // Cancel connection
      this.hook.pushEventTo(this.hook.el, 'lf:connect_cancel', {});
    }

    this.connecting = null;
    this.clearHandleHighlights();
  }

  /**
   * Find a valid target handle under the cursor
   */
  findTargetHandle(event) {
    const elements = document.elementsFromPoint(event.clientX, event.clientY);

    for (const el of elements) {
      if (el.dataset.handleId && el.dataset.handleConnectable !== 'false') {
        const nodeEl = el.closest('[data-node-id]');
        if (nodeEl && nodeEl.dataset.nodeId !== this.connecting.nodeId) {
          return {
            nodeId: nodeEl.dataset.nodeId,
            handleId: el.dataset.handleId,
            handleType: el.dataset.handleType,
            handlePosition: el.dataset.handlePosition
          };
        }
      }
    }
    return null;
  }

  /**
   * Check if a connection is valid
   */
  isValidConnection(source, target) {
    // Can't connect to same node
    if (source.nodeId === target.nodeId) return false;

    // Can't connect same handle types (source to source, target to target)
    if (source.handleType === target.handleType) return false;

    return true;
  }

  /**
   * Check for and highlight valid target handles
   */
  checkHandleHover(event) {
    const target = this.findTargetHandle(event);

    // Clear previous highlights
    this.clearHandleHighlights();

    if (target && this.isValidConnection(this.connecting, target)) {
      const handleEl = this.hook.container.querySelector(
        `[data-node-id="${target.nodeId}"] [data-handle-id="${target.handleId}"]`
      );
      if (handleEl) {
        handleEl.dataset.connecting = 'true';
      }
    }
  }

  /**
   * Clear all handle highlights
   */
  clearHandleHighlights() {
    this.hook.container.querySelectorAll('[data-connecting="true"]').forEach(el => {
      el.dataset.connecting = 'false';
    });
  }

  destroy() {
    this.connecting = null;
    this.clearHandleHighlights();
  }
}
