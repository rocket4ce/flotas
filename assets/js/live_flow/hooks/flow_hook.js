/**
 * LiveFlow - Main Phoenix LiveView Hook
 *
 * This hook handles all client-side interactions for the flow diagram,
 * including pan/zoom, node dragging, connection creation, and selection.
 */

import { CoordinateUtils } from '../utils/coordinates.js';
import { PanZoomManager } from '../interaction/pan_zoom.js';
import { NodeDragManager } from '../interaction/node_drag.js';
import { ConnectionManager } from '../interaction/connection.js';
import { SelectionManager } from '../interaction/selection.js';
import { CursorManager } from '../interaction/cursor.js';

export const LiveFlowHook = {
  mounted() {
    // Parse configuration from data attributes
    this.config = {
      minZoom: parseFloat(this.el.dataset.minZoom) || 0.1,
      maxZoom: parseFloat(this.el.dataset.maxZoom) || 4.0,
      panOnDrag: this.el.dataset.panOnDrag !== 'false',
      zoomOnScroll: this.el.dataset.zoomOnScroll !== 'false',
      snapToGrid: this.el.hasAttribute('data-snap-to-grid'),
      snapGridX: parseFloat(this.el.dataset.snapGridX) || 15,
      snapGridY: parseFloat(this.el.dataset.snapGridY) || 15,
      nodesDraggable: this.el.dataset.nodesDraggable !== 'false',
      nodesConnectable: this.el.dataset.nodesConnectable !== 'false',
      elementsSelectable: this.el.dataset.elementsSelectable !== 'false',
      fitViewOnInit: this.el.hasAttribute('data-fit-view-on-init'),
      cursors: this.el.hasAttribute('data-cursors')
    };

    // State
    this.viewport = { x: 0, y: 0, zoom: 1 };
    this.selectedNodes = new Set();
    this.selectedEdges = new Set();
    this.interactionMode = null; // 'pan' | 'drag' | 'connect' | 'select'

    // DOM references
    this.container = this.el;
    this.viewportEl = this.el.querySelector('.lf-viewport');
    this.nodeLayer = this.el.querySelector('[data-node-layer]');
    this.edgeLayer = this.el.querySelector('[data-edge-layer]');

    // Initialize managers
    this.coords = new CoordinateUtils(this);
    this.panZoom = new PanZoomManager(this);
    this.nodeDrag = new NodeDragManager(this);
    this.connection = new ConnectionManager(this);
    this.selection = new SelectionManager(this);

    // Initialize cursor manager if collaboration cursors are enabled
    if (this.config.cursors) {
      this.cursor = new CursorManager(this);
    }

    // Initialize
    this.measureContainer();
    this.setupEventListeners();
    this.setupResizeObserver();
    this.setupNodeObserver();

    // Register server-pushed event handlers
    this.handleEvent('lf:fit_view', (payload) => {
      this.panZoom.fitView(payload.padding, payload.duration);
    });
    this.handleEvent('lf:zoom_to', (payload) => {
      this.panZoom.zoomTo(payload.zoom, payload.duration);
    });
    this.handleEvent('lf:pan_to', (payload) => {
      this.panZoom.animateViewport(this.viewport, {
        x: payload.x,
        y: payload.y,
        zoom: this.viewport.zoom
      }, payload.duration || 200);
    });
    this.handleEvent('lf:set_viewport', (payload) => {
      this.viewport = { x: payload.x, y: payload.y, zoom: payload.zoom };
      this.applyViewportTransform();
    });

    // Cursor collaboration events
    this.handleEvent('lf:remote_cursor', (data) => {
      if (this.cursor) {
        this.cursor.updateCursor(data.user_id, data.x, data.y, data.color, data.name);
      }
    });
    this.handleEvent('lf:cursor_leave', (data) => {
      if (this.cursor) {
        this.cursor.removeCursor(data.user_id);
      }
    });

    // Measure initial nodes after first render
    requestAnimationFrame(() => {
      this.measureNodes();
      // Fit view on init if configured
      if (this.config.fitViewOnInit) {
        requestAnimationFrame(() => this.panZoom.fitView());
      }
    });
  },

  destroyed() {
    this.panZoom.destroy();
    this.nodeDrag.destroy();
    this.connection.destroy();
    this.selection.destroy();
    this.cursor?.destroy();
    this.resizeObserver?.disconnect();
    this.nodeObserver?.disconnect();
    this.nodeResizeObserver?.disconnect();
    this.removeEventListeners();
  },

  updated() {
    // Re-measure container on updates
    this.measureContainer();
    // Measure any new or changed nodes
    requestAnimationFrame(() => this.measureNodes());
  },

  // ===== Event Listeners Setup =====

  setupEventListeners() {
    // Bind event handlers
    this.onWheel = this.onWheel.bind(this);
    this.onMouseDown = this.onMouseDown.bind(this);
    this.onMouseMove = this.onMouseMove.bind(this);
    this.onMouseUp = this.onMouseUp.bind(this);
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);

    // Container events
    this.container.addEventListener('wheel', this.onWheel, { passive: false });
    this.container.addEventListener('mousedown', this.onMouseDown);
    this.container.addEventListener('mousemove', this.onMouseMove);
    this.container.addEventListener('mouseup', this.onMouseUp);
    this.container.addEventListener('mouseleave', this.onMouseUp);

    // Touch support
    this.container.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: false });
    this.container.addEventListener('touchmove', this.onTouchMove.bind(this), { passive: false });
    this.container.addEventListener('touchend', this.onTouchEnd.bind(this));

    // Keyboard
    document.addEventListener('keydown', this.onKeyDown);
    document.addEventListener('keyup', this.onKeyUp);
  },

  removeEventListeners() {
    this.container.removeEventListener('wheel', this.onWheel);
    this.container.removeEventListener('mousedown', this.onMouseDown);
    this.container.removeEventListener('mousemove', this.onMouseMove);
    this.container.removeEventListener('mouseup', this.onMouseUp);
    this.container.removeEventListener('mouseleave', this.onMouseUp);
    document.removeEventListener('keydown', this.onKeyDown);
    document.removeEventListener('keyup', this.onKeyUp);
  },

  setupResizeObserver() {
    this.resizeObserver = new ResizeObserver(() => {
      this.measureContainer();
    });
    this.resizeObserver.observe(this.container);
  },

  // ===== Measurement =====

  measureContainer() {
    const rect = this.container.getBoundingClientRect();
    this.containerRect = {
      width: rect.width,
      height: rect.height,
      left: rect.left,
      top: rect.top
    };
  },

  /**
   * Measure all node dimensions and send changes to server.
   * Only measures .lf-node elements (not handles or other children).
   */
  measureNodes() {
    const nodeEls = this.nodeLayer?.querySelectorAll('.lf-node[data-node-id]');
    if (!nodeEls) return;

    const changes = [];
    if (!this._measuredNodes) this._measuredNodes = new Map();

    nodeEls.forEach(el => {
      const nodeId = el.dataset.nodeId;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (w === 0 && h === 0) return;

      const prev = this._measuredNodes.get(nodeId);
      if (!prev || prev.w !== w || prev.h !== h) {
        this._measuredNodes.set(nodeId, { w, h });
        changes.push({ type: 'dimensions', id: nodeId, width: w, height: h });
      }
    });

    if (changes.length > 0) {
      this.pushNodeChange(changes);
    }

    // Observe new nodes for resize
    if (this.nodeResizeObserver) {
      nodeEls.forEach(el => {
        if (!el._lfObserved) {
          this.nodeResizeObserver.observe(el);
          el._lfObserved = true;
        }
      });
    }
  },

  /**
   * Set up observers to detect new/resized nodes
   */
  setupNodeObserver() {
    this._measuredNodes = new Map();

    // ResizeObserver for individual node elements
    this.nodeResizeObserver = new ResizeObserver(entries => {
      const changes = [];
      for (const entry of entries) {
        const el = entry.target;
        if (!el.classList.contains('lf-node')) continue;
        const nodeId = el.dataset?.nodeId;
        if (!nodeId) continue;

        const w = el.offsetWidth;
        const h = el.offsetHeight;
        if (w === 0 && h === 0) continue;

        const prev = this._measuredNodes.get(nodeId);
        if (!prev || prev.w !== w || prev.h !== h) {
          this._measuredNodes.set(nodeId, { w, h });
          changes.push({ type: 'dimensions', id: nodeId, width: w, height: h });
        }
      }
      if (changes.length > 0) {
        this.pushNodeChange(changes);
      }
    });

    // MutationObserver to detect new nodes added to the DOM (debounced)
    this._measureTimer = null;
    this.nodeObserver = new MutationObserver(() => {
      if (this._measureTimer) return;
      this._measureTimer = requestAnimationFrame(() => {
        this._measureTimer = null;
        this.measureNodes();
      });
    });

    if (this.nodeLayer) {
      this.nodeObserver.observe(this.nodeLayer, { childList: true });
    }
  },

  // ===== Event Handlers =====

  onWheel(event) {
    event.preventDefault();
    const rect = this.container.getBoundingClientRect();
    const centerX = event.clientX - rect.left;
    const centerY = event.clientY - rect.top;
    this.panZoom.zoom(event.deltaY, centerX, centerY);
  },

  onMouseDown(event) {
    // Check what was clicked
    const target = event.target;
    const nodeEl = target.closest('[data-node-id]');
    const handleEl = target.closest('[data-handle-id]');

    // Handle click
    if (handleEl && nodeEl) {
      // Start connection from handle
      event.preventDefault();
      this.interactionMode = 'connect';
      this.connection.startConnection(
        nodeEl.dataset.nodeId,
        handleEl.dataset.handleId,
        handleEl.dataset.handleType,
        handleEl.dataset.handlePosition,
        event
      );
      return;
    }

    // Node delete button click
    const nodeDeleteBtn = target.closest('.lf-node-delete-btn');
    if (nodeDeleteBtn) {
      event.preventDefault();
      event.stopPropagation();
      const nodeId = nodeDeleteBtn.dataset.nodeId;
      if (nodeId) {
        this.pushNodeChange([{ type: 'remove', id: nodeId }]);
      }
      return;
    }

    // Node click
    if (nodeEl) {
      // Allow interaction with form elements inside nodes (no drag, no preventDefault)
      const isInteractive = target.closest('input, select, textarea, button:not(.lf-node-delete-btn), [contenteditable], .nodrag');
      if (isInteractive) {
        const multi = event.shiftKey || event.ctrlKey || event.metaKey;
        this.selection.selectNode(nodeEl.dataset.nodeId, { multi, toggle: multi });
        return;
      }

      event.preventDefault();

      // Select node
      const multi = event.shiftKey || event.ctrlKey || event.metaKey;
      this.selection.selectNode(nodeEl.dataset.nodeId, { multi, toggle: multi });

      // Start drag
      if (this.nodeDrag.startDrag(nodeEl.dataset.nodeId, event)) {
        this.interactionMode = 'drag';
      }
      return;
    }

    // Edge delete button click
    const deleteBtn = target.closest('.lf-edge-delete-btn');
    if (deleteBtn) {
      event.preventDefault();
      event.stopPropagation();
      const edgeId = deleteBtn.dataset.edgeId;
      if (edgeId) {
        this.pushEdgeChange([{ type: 'remove', id: edgeId }]);
      }
      return;
    }

    // Edge click
    const edgeEl = target.closest('[data-edge-id]');
    if (edgeEl && (target.classList.contains('lf-edge-interaction') || target.classList.contains('lf-edge'))) {
      event.preventDefault();
      const multi = event.shiftKey || event.ctrlKey || event.metaKey;
      this.selection.selectEdge(edgeEl.dataset.edgeId, { multi, toggle: multi });
      return;
    }

    // Background click
    if (event.button === 0) {
      // Left click - start pan or selection
      if (event.shiftKey) {
        // Shift + click = box selection
        this.interactionMode = 'select';
        this.selection.startSelection(event);
      } else {
        // Regular click - clear selection and start pan
        this.selection.clearSelection();
        this.interactionMode = 'pan';
        this.panZoom.startPan(event);
      }
    }
  },

  onMouseMove(event) {
    // Broadcast cursor position for collaboration (runs regardless of interaction mode)
    this.cursor?.handleMouseMove(event);

    switch (this.interactionMode) {
      case 'pan':
        this.panZoom.movePan(event);
        break;
      case 'drag':
        this.nodeDrag.moveDrag(event);
        break;
      case 'connect':
        this.connection.moveConnection(event);
        break;
      case 'select':
        this.selection.moveSelection(event);
        break;
    }
  },

  onMouseUp(event) {
    switch (this.interactionMode) {
      case 'pan':
        this.panZoom.endPan();
        break;
      case 'drag':
        this.nodeDrag.endDrag();
        break;
      case 'connect':
        this.connection.endConnection(event);
        break;
      case 'select':
        this.selection.endSelection();
        break;
    }
    this.interactionMode = null;
  },

  onTouchStart(event) {
    if (event.touches.length === 1) {
      event.preventDefault();
      this.onMouseDown(this.touchToMouse(event));
    }
  },

  onTouchMove(event) {
    if (event.touches.length === 1) {
      event.preventDefault();
      this.onMouseMove(this.touchToMouse(event));
    }
  },

  onTouchEnd(event) {
    this.onMouseUp(event);
  },

  touchToMouse(event) {
    const touch = event.touches[0] || event.changedTouches[0];
    return {
      clientX: touch.clientX,
      clientY: touch.clientY,
      target: event.target,
      button: 0,
      shiftKey: false,
      ctrlKey: false,
      metaKey: false
    };
  },

  onKeyDown(event) {
    // Only handle if this flow is focused
    if (!this.container.contains(document.activeElement) && document.activeElement !== document.body) {
      return;
    }

    const key = event.key;
    const ctrl = event.ctrlKey || event.metaKey;

    // Delete selected
    if (key === 'Backspace' || key === 'Delete') {
      if (this.selectedNodes.size > 0 || this.selectedEdges.size > 0) {
        event.preventDefault();
        this.pushEvent('lf:delete_selected', {});
      }
    }

    // Select all
    if (ctrl && key === 'a') {
      event.preventDefault();
      this.selection.selectAll();
    }

    // Undo (Ctrl+Z / Cmd+Z)
    if (ctrl && key === 'z' && !event.shiftKey) {
      event.preventDefault();
      this.pushEvent('lf:undo', {});
    }

    // Redo (Ctrl+Shift+Z / Cmd+Shift+Z or Ctrl+Y / Cmd+Y)
    if ((ctrl && key === 'z' && event.shiftKey) || (ctrl && key === 'y')) {
      event.preventDefault();
      this.pushEvent('lf:redo', {});
    }

    // Copy (Ctrl+C / Cmd+C)
    if (ctrl && key === 'c') {
      if (this.selectedNodes.size > 0 || this.selectedEdges.size > 0) {
        event.preventDefault();
        this.pushEvent('lf:copy', {});
      }
    }

    // Cut (Ctrl+X / Cmd+X)
    if (ctrl && key === 'x') {
      if (this.selectedNodes.size > 0 || this.selectedEdges.size > 0) {
        event.preventDefault();
        this.pushEvent('lf:cut', {});
      }
    }

    // Paste (Ctrl+V / Cmd+V)
    if (ctrl && key === 'v') {
      event.preventDefault();
      this.pushEvent('lf:paste', {});
    }

    // Duplicate (Ctrl+D / Cmd+D)
    if (ctrl && key === 'd') {
      if (this.selectedNodes.size > 0 || this.selectedEdges.size > 0) {
        event.preventDefault();
        this.pushEvent('lf:duplicate', {});
      }
    }

    // Escape - clear selection
    if (key === 'Escape') {
      this.selection.clearSelection();
      if (this.connection.isConnecting()) {
        this.connection.endConnection({ clientX: 0, clientY: 0 });
      }
    }
  },

  onKeyUp(event) {
    // Handle key up events if needed
  },

  // ===== Viewport Operations =====

  applyViewportTransform() {
    const { x, y, zoom } = this.viewport;
    this.viewportEl.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
    this.cursor?.repositionAll();
  },

  // ===== Server Communication =====

  pushNodeChange(changes) {
    if (changes.length === 0) return;
    this.pushEvent('lf:node_change', { changes });
  },

  pushEdgeChange(changes) {
    if (changes.length === 0) return;
    this.pushEvent('lf:edge_change', { changes });
  },

  pushViewportChange() {
    this.pushEvent('lf:viewport_change', this.viewport);
  },
};
