/**
 * LiveFlow Theme Plugin for Tailwind CSS v4
 *
 * Allows users to define custom LiveFlow themes using the @plugin directive.
 *
 * Built-in themes: light, dark, ocean, forest, sunset, synthwave, nord,
 *                  autumn, cyberpunk, pastel, dracula, coffee
 *
 * Usage:
 *   @plugin "../js/live_flow/liveflow-theme" {
 *     name: "light";
 *     default: true;
 *   }
 *
 *   @plugin "../js/live_flow/liveflow-theme" {
 *     name: "dark";
 *     prefersdark: true;
 *   }
 *
 *   @plugin "../js/live_flow/liveflow-theme" {
 *     name: "ocean";
 *   }
 *
 *   // Custom theme with overrides:
 *   @plugin "../js/live_flow/liveflow-theme" {
 *     name: "my-theme";
 *     --lf-background: #0a1929;
 *     --lf-node-bg: #0d2137;
 *     --lf-node-border: #1e4976;
 *     --lf-edge-stroke: #3d7ab8;
 *   }
 */

var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __moduleCache = /* @__PURE__ */ new WeakMap;
var __toCommonJS = (from) => {
  var entry = __moduleCache.get(from), desc;
  if (entry)
    return entry;
  entry = __defProp({}, "__esModule", { value: true });
  if (from && typeof from === "object" || typeof from === "function")
    __getOwnPropNames(from).map((key) => !__hasOwnProp.call(entry, key) && __defProp(entry, key, {
      get: () => from[key],
      enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
    }));
  __moduleCache.set(from, entry);
  return entry;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: (newValue) => all[name] = () => newValue
    });
};

// Plugin infrastructure (same pattern as daisyui-theme.js)
var exports_liveflow_theme = {};
__export(exports_liveflow_theme, {
  default: () => liveflow_theme_default
});
module.exports = __toCommonJS(exports_liveflow_theme);

var plugin = {
  withOptions: (pluginFunction, configFunction = () => ({})) => {
    const optionsFunction = (options) => {
      const handler = pluginFunction(options);
      const config = configFunction(options);
      return { handler, config };
    };
    optionsFunction.__isOptionsFunction = true;
    return optionsFunction;
  }
};

// Built-in theme definitions
var builtinThemes = {
  light: {
    "--lf-background": "#f8f8f8",
    "--lf-background-dots-color": "#ddd",
    "--lf-background-lines-color": "#e5e5e5",
    "--lf-background-cross-color": "#e5e5e5",
    "--lf-node-bg": "white",
    "--lf-node-border": "#e2e2e2",
    "--lf-node-border-radius": "8px",
    "--lf-node-shadow": "0 1px 4px 1px rgba(0, 0, 0, 0.08)",
    "--lf-node-shadow-hover": "0 2px 8px 2px rgba(0, 0, 0, 0.1)",
    "--lf-node-selected-border": "#3b82f6",
    "--lf-node-selected-shadow": "0 0 0 2px rgba(59, 130, 246, 0.3)",
    "--lf-edge-stroke": "#b1b1b7",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#3b82f6",
    "--lf-edge-stroke-animated": "#ff0072",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "white",
    "--lf-handle-border": "#555",
    "--lf-handle-border-width": "1.5px",
    "--lf-handle-hover-bg": "#3b82f6",
    "--lf-selection-bg": "rgba(59, 130, 246, 0.08)",
    "--lf-selection-border": "rgba(59, 130, 246, 0.9)",
    "--lf-minimap-bg": "rgba(255, 255, 255, 0.9)",
    "--lf-minimap-border": "#e2e2e2",
    "--lf-minimap-node-bg": "#e2e2e2",
    "--lf-minimap-viewport-border": "#3b82f6",
    "--lf-controls-bg": "white",
    "--lf-controls-border": "#e2e2e2",
    "--lf-controls-button-hover": "#f5f5f5",
    "--lf-controls-color": "#666",
    "--lf-text-primary": "#333",
    "--lf-text-secondary": "#666",
    "--lf-text-muted": "#888",
    "--lf-surface-secondary": "#f9fafb",
    "--lf-border-secondary": "#ddd",
    "--lf-delete-hover-bg": "#fee2e2",
    "--lf-delete-hover-color": "#dc2626",
    "--lf-delete-hover-border": "#fca5a5"
  },

  dark: {
    "--lf-background": "#1a1a1a",
    "--lf-background-dots-color": "#333",
    "--lf-background-lines-color": "#2a2a2a",
    "--lf-background-cross-color": "#2a2a2a",
    "--lf-node-bg": "#2d2d2d",
    "--lf-node-border": "#404040",
    "--lf-node-border-radius": "8px",
    "--lf-node-shadow": "0 1px 4px 1px rgba(0, 0, 0, 0.3)",
    "--lf-node-shadow-hover": "0 2px 8px 2px rgba(0, 0, 0, 0.4)",
    "--lf-node-selected-border": "#3b82f6",
    "--lf-node-selected-shadow": "0 0 0 2px rgba(59, 130, 246, 0.3)",
    "--lf-edge-stroke": "#707070",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#3b82f6",
    "--lf-edge-stroke-animated": "#ff0072",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "#2d2d2d",
    "--lf-handle-border": "#888",
    "--lf-handle-border-width": "1.5px",
    "--lf-handle-hover-bg": "#3b82f6",
    "--lf-selection-bg": "rgba(59, 130, 246, 0.08)",
    "--lf-selection-border": "rgba(59, 130, 246, 0.9)",
    "--lf-minimap-bg": "rgba(30, 30, 30, 0.95)",
    "--lf-minimap-border": "#404040",
    "--lf-minimap-node-bg": "#404040",
    "--lf-minimap-viewport-border": "#3b82f6",
    "--lf-controls-bg": "#2d2d2d",
    "--lf-controls-border": "#404040",
    "--lf-controls-button-hover": "#383838",
    "--lf-controls-color": "#ccc",
    "--lf-text-primary": "#eee",
    "--lf-text-secondary": "#999",
    "--lf-text-muted": "#888",
    "--lf-surface-secondary": "#1f2937",
    "--lf-border-secondary": "#4b5563",
    "--lf-delete-hover-bg": "#7f1d1d",
    "--lf-delete-hover-color": "#fca5a5",
    "--lf-delete-hover-border": "#dc2626"
  },

  ocean: {
    "--lf-background": "#0c1929",
    "--lf-background-dots-color": "#1a3450",
    "--lf-background-lines-color": "#152d47",
    "--lf-background-cross-color": "#152d47",
    "--lf-node-bg": "#0f2440",
    "--lf-node-border": "#1e4976",
    "--lf-node-border-radius": "10px",
    "--lf-node-shadow": "0 2px 8px rgba(0, 0, 0, 0.4)",
    "--lf-node-shadow-hover": "0 4px 16px rgba(0, 100, 200, 0.2)",
    "--lf-node-selected-border": "#38bdf8",
    "--lf-node-selected-shadow": "0 0 0 2px rgba(56, 189, 248, 0.3)",
    "--lf-edge-stroke": "#3d7ab8",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#38bdf8",
    "--lf-edge-stroke-animated": "#06b6d4",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "#0f2440",
    "--lf-handle-border": "#38bdf8",
    "--lf-handle-border-width": "1.5px",
    "--lf-handle-hover-bg": "#0ea5e9",
    "--lf-selection-bg": "rgba(56, 189, 248, 0.1)",
    "--lf-selection-border": "rgba(56, 189, 248, 0.8)",
    "--lf-minimap-bg": "rgba(12, 25, 41, 0.95)",
    "--lf-minimap-border": "#1e4976",
    "--lf-minimap-node-bg": "#1e4976",
    "--lf-minimap-viewport-border": "#38bdf8",
    "--lf-controls-bg": "#0f2440",
    "--lf-controls-border": "#1e4976",
    "--lf-controls-button-hover": "#163557",
    "--lf-controls-color": "#7cb8e4",
    "--lf-text-primary": "#c8e1f8",
    "--lf-text-secondary": "#6a9ec7",
    "--lf-text-muted": "#4a7ea7",
    "--lf-surface-secondary": "#0a1d33",
    "--lf-border-secondary": "#1e4976",
    "--lf-delete-hover-bg": "#4c1d1d",
    "--lf-delete-hover-color": "#f87171",
    "--lf-delete-hover-border": "#b91c1c"
  },

  forest: {
    "--lf-background": "#0f1f13",
    "--lf-background-dots-color": "#1a3821",
    "--lf-background-lines-color": "#163020",
    "--lf-background-cross-color": "#163020",
    "--lf-node-bg": "#142a18",
    "--lf-node-border": "#2d5a36",
    "--lf-node-border-radius": "10px",
    "--lf-node-shadow": "0 2px 8px rgba(0, 0, 0, 0.35)",
    "--lf-node-shadow-hover": "0 4px 16px rgba(34, 197, 94, 0.15)",
    "--lf-node-selected-border": "#22c55e",
    "--lf-node-selected-shadow": "0 0 0 2px rgba(34, 197, 94, 0.3)",
    "--lf-edge-stroke": "#4a8c5c",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#22c55e",
    "--lf-edge-stroke-animated": "#a3e635",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "#142a18",
    "--lf-handle-border": "#4ade80",
    "--lf-handle-border-width": "1.5px",
    "--lf-handle-hover-bg": "#22c55e",
    "--lf-selection-bg": "rgba(34, 197, 94, 0.1)",
    "--lf-selection-border": "rgba(34, 197, 94, 0.8)",
    "--lf-minimap-bg": "rgba(15, 31, 19, 0.95)",
    "--lf-minimap-border": "#2d5a36",
    "--lf-minimap-node-bg": "#2d5a36",
    "--lf-minimap-viewport-border": "#22c55e",
    "--lf-controls-bg": "#142a18",
    "--lf-controls-border": "#2d5a36",
    "--lf-controls-button-hover": "#1c3d22",
    "--lf-controls-color": "#7cc08d",
    "--lf-text-primary": "#c8e8d0",
    "--lf-text-secondary": "#6aaa7a",
    "--lf-text-muted": "#4a8a5c",
    "--lf-surface-secondary": "#0c1e10",
    "--lf-border-secondary": "#2d5a36",
    "--lf-delete-hover-bg": "#4c1d1d",
    "--lf-delete-hover-color": "#f87171",
    "--lf-delete-hover-border": "#b91c1c"
  },

  sunset: {
    "--lf-background": "#1c1210",
    "--lf-background-dots-color": "#3d2520",
    "--lf-background-lines-color": "#33201b",
    "--lf-background-cross-color": "#33201b",
    "--lf-node-bg": "#2a1a16",
    "--lf-node-border": "#6b3a2a",
    "--lf-node-border-radius": "10px",
    "--lf-node-shadow": "0 2px 8px rgba(0, 0, 0, 0.35)",
    "--lf-node-shadow-hover": "0 4px 16px rgba(249, 115, 22, 0.15)",
    "--lf-node-selected-border": "#f97316",
    "--lf-node-selected-shadow": "0 0 0 2px rgba(249, 115, 22, 0.3)",
    "--lf-edge-stroke": "#a85d3a",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#f97316",
    "--lf-edge-stroke-animated": "#fbbf24",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "#2a1a16",
    "--lf-handle-border": "#fb923c",
    "--lf-handle-border-width": "1.5px",
    "--lf-handle-hover-bg": "#f97316",
    "--lf-selection-bg": "rgba(249, 115, 22, 0.1)",
    "--lf-selection-border": "rgba(249, 115, 22, 0.8)",
    "--lf-minimap-bg": "rgba(28, 18, 16, 0.95)",
    "--lf-minimap-border": "#6b3a2a",
    "--lf-minimap-node-bg": "#6b3a2a",
    "--lf-minimap-viewport-border": "#f97316",
    "--lf-controls-bg": "#2a1a16",
    "--lf-controls-border": "#6b3a2a",
    "--lf-controls-button-hover": "#3d2520",
    "--lf-controls-color": "#e0976a",
    "--lf-text-primary": "#f5d5bf",
    "--lf-text-secondary": "#c08a60",
    "--lf-text-muted": "#9a6a44",
    "--lf-surface-secondary": "#201410",
    "--lf-border-secondary": "#6b3a2a",
    "--lf-delete-hover-bg": "#4c1d1d",
    "--lf-delete-hover-color": "#f87171",
    "--lf-delete-hover-border": "#b91c1c"
  },

  synthwave: {
    "--lf-background": "#1a0a2e",
    "--lf-background-dots-color": "#2d1650",
    "--lf-background-lines-color": "#261245",
    "--lf-background-cross-color": "#261245",
    "--lf-node-bg": "#221040",
    "--lf-node-border": "#6b21a8",
    "--lf-node-border-radius": "8px",
    "--lf-node-shadow": "0 2px 12px rgba(168, 85, 247, 0.15)",
    "--lf-node-shadow-hover": "0 4px 20px rgba(168, 85, 247, 0.25)",
    "--lf-node-selected-border": "#e879f9",
    "--lf-node-selected-shadow": "0 0 0 2px rgba(232, 121, 249, 0.4)",
    "--lf-edge-stroke": "#9333ea",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#e879f9",
    "--lf-edge-stroke-animated": "#f0abfc",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "#221040",
    "--lf-handle-border": "#c084fc",
    "--lf-handle-border-width": "1.5px",
    "--lf-handle-hover-bg": "#a855f7",
    "--lf-selection-bg": "rgba(168, 85, 247, 0.1)",
    "--lf-selection-border": "rgba(232, 121, 249, 0.8)",
    "--lf-minimap-bg": "rgba(26, 10, 46, 0.95)",
    "--lf-minimap-border": "#6b21a8",
    "--lf-minimap-node-bg": "#6b21a8",
    "--lf-minimap-viewport-border": "#e879f9",
    "--lf-controls-bg": "#221040",
    "--lf-controls-border": "#6b21a8",
    "--lf-controls-button-hover": "#2d1650",
    "--lf-controls-color": "#c084fc",
    "--lf-text-primary": "#e8d5f5",
    "--lf-text-secondary": "#a78bca",
    "--lf-text-muted": "#7c5fab",
    "--lf-surface-secondary": "#180930",
    "--lf-border-secondary": "#6b21a8",
    "--lf-delete-hover-bg": "#4c1d3d",
    "--lf-delete-hover-color": "#f472b6",
    "--lf-delete-hover-border": "#be185d"
  },

  nord: {
    "--lf-background": "#2e3440",
    "--lf-background-dots-color": "#3b4252",
    "--lf-background-lines-color": "#373e4d",
    "--lf-background-cross-color": "#373e4d",
    "--lf-node-bg": "#3b4252",
    "--lf-node-border": "#4c566a",
    "--lf-node-border-radius": "6px",
    "--lf-node-shadow": "0 1px 4px rgba(0, 0, 0, 0.2)",
    "--lf-node-shadow-hover": "0 2px 8px rgba(0, 0, 0, 0.3)",
    "--lf-node-selected-border": "#88c0d0",
    "--lf-node-selected-shadow": "0 0 0 2px rgba(136, 192, 208, 0.3)",
    "--lf-edge-stroke": "#616e88",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#88c0d0",
    "--lf-edge-stroke-animated": "#8fbcbb",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "#3b4252",
    "--lf-handle-border": "#88c0d0",
    "--lf-handle-border-width": "1.5px",
    "--lf-handle-hover-bg": "#81a1c1",
    "--lf-selection-bg": "rgba(136, 192, 208, 0.1)",
    "--lf-selection-border": "rgba(136, 192, 208, 0.8)",
    "--lf-minimap-bg": "rgba(46, 52, 64, 0.95)",
    "--lf-minimap-border": "#4c566a",
    "--lf-minimap-node-bg": "#4c566a",
    "--lf-minimap-viewport-border": "#88c0d0",
    "--lf-controls-bg": "#3b4252",
    "--lf-controls-border": "#4c566a",
    "--lf-controls-button-hover": "#434c5e",
    "--lf-controls-color": "#d8dee9",
    "--lf-text-primary": "#eceff4",
    "--lf-text-secondary": "#a3b1c2",
    "--lf-text-muted": "#7b88a0",
    "--lf-surface-secondary": "#2e3440",
    "--lf-border-secondary": "#4c566a",
    "--lf-delete-hover-bg": "#3b1f23",
    "--lf-delete-hover-color": "#bf616a",
    "--lf-delete-hover-border": "#a5333e"
  },

  autumn: {
    "--lf-background": "#faf5f0",
    "--lf-background-dots-color": "#e0d5c8",
    "--lf-background-lines-color": "#e6ddd2",
    "--lf-background-cross-color": "#e6ddd2",
    "--lf-node-bg": "#fff8f0",
    "--lf-node-border": "#d4a574",
    "--lf-node-border-radius": "10px",
    "--lf-node-shadow": "0 2px 6px rgba(139, 90, 43, 0.1)",
    "--lf-node-shadow-hover": "0 4px 12px rgba(139, 90, 43, 0.18)",
    "--lf-node-selected-border": "#c2410c",
    "--lf-node-selected-shadow": "0 0 0 2px rgba(194, 65, 12, 0.25)",
    "--lf-edge-stroke": "#b8956a",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#c2410c",
    "--lf-edge-stroke-animated": "#ea580c",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "#fff8f0",
    "--lf-handle-border": "#b8956a",
    "--lf-handle-border-width": "1.5px",
    "--lf-handle-hover-bg": "#c2410c",
    "--lf-selection-bg": "rgba(194, 65, 12, 0.08)",
    "--lf-selection-border": "rgba(194, 65, 12, 0.7)",
    "--lf-minimap-bg": "rgba(250, 245, 240, 0.95)",
    "--lf-minimap-border": "#d4a574",
    "--lf-minimap-node-bg": "#d4a574",
    "--lf-minimap-viewport-border": "#c2410c",
    "--lf-controls-bg": "#fff8f0",
    "--lf-controls-border": "#d4a574",
    "--lf-controls-button-hover": "#f5ebe0",
    "--lf-controls-color": "#8b5a2b",
    "--lf-text-primary": "#5c3a1e",
    "--lf-text-secondary": "#8b6a4a",
    "--lf-text-muted": "#a68a6a",
    "--lf-surface-secondary": "#f5ebe0",
    "--lf-border-secondary": "#d4a574",
    "--lf-delete-hover-bg": "#fee2e2",
    "--lf-delete-hover-color": "#dc2626",
    "--lf-delete-hover-border": "#fca5a5"
  },

  cyberpunk: {
    "--lf-background": "#0a0a0a",
    "--lf-background-dots-color": "#1a1a2e",
    "--lf-background-lines-color": "#141428",
    "--lf-background-cross-color": "#141428",
    "--lf-node-bg": "#111118",
    "--lf-node-border": "#00ff88",
    "--lf-node-border-radius": "2px",
    "--lf-node-shadow": "0 0 10px rgba(0, 255, 136, 0.15), 0 2px 8px rgba(0, 0, 0, 0.4)",
    "--lf-node-shadow-hover": "0 0 20px rgba(0, 255, 136, 0.25), 0 4px 16px rgba(0, 0, 0, 0.5)",
    "--lf-node-selected-border": "#ff00ff",
    "--lf-node-selected-shadow": "0 0 15px rgba(255, 0, 255, 0.4)",
    "--lf-edge-stroke": "#00ff88",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#ff00ff",
    "--lf-edge-stroke-animated": "#00ffff",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "#111118",
    "--lf-handle-border": "#00ff88",
    "--lf-handle-border-width": "2px",
    "--lf-handle-hover-bg": "#ff00ff",
    "--lf-selection-bg": "rgba(255, 0, 255, 0.08)",
    "--lf-selection-border": "rgba(0, 255, 136, 0.9)",
    "--lf-minimap-bg": "rgba(10, 10, 10, 0.95)",
    "--lf-minimap-border": "#00ff88",
    "--lf-minimap-node-bg": "#00ff88",
    "--lf-minimap-viewport-border": "#ff00ff",
    "--lf-controls-bg": "#111118",
    "--lf-controls-border": "#00ff88",
    "--lf-controls-button-hover": "#1a1a2e",
    "--lf-controls-color": "#00ff88",
    "--lf-text-primary": "#e0ffe8",
    "--lf-text-secondary": "#00cc6a",
    "--lf-text-muted": "#008844",
    "--lf-surface-secondary": "#0a0a14",
    "--lf-border-secondary": "#1a3a2a",
    "--lf-delete-hover-bg": "#330000",
    "--lf-delete-hover-color": "#ff4444",
    "--lf-delete-hover-border": "#cc0000"
  },

  pastel: {
    "--lf-background": "#fef7ff",
    "--lf-background-dots-color": "#f0d8f5",
    "--lf-background-lines-color": "#f2ddf7",
    "--lf-background-cross-color": "#f2ddf7",
    "--lf-node-bg": "#ffffff",
    "--lf-node-border": "#e8c5f0",
    "--lf-node-border-radius": "14px",
    "--lf-node-shadow": "0 2px 8px rgba(180, 130, 200, 0.12)",
    "--lf-node-shadow-hover": "0 4px 16px rgba(180, 130, 200, 0.2)",
    "--lf-node-selected-border": "#c084fc",
    "--lf-node-selected-shadow": "0 0 0 3px rgba(192, 132, 252, 0.2)",
    "--lf-edge-stroke": "#d4a5e0",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#c084fc",
    "--lf-edge-stroke-animated": "#f9a8d4",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "#ffffff",
    "--lf-handle-border": "#d4a5e0",
    "--lf-handle-border-width": "2px",
    "--lf-handle-hover-bg": "#c084fc",
    "--lf-selection-bg": "rgba(192, 132, 252, 0.08)",
    "--lf-selection-border": "rgba(192, 132, 252, 0.6)",
    "--lf-minimap-bg": "rgba(254, 247, 255, 0.95)",
    "--lf-minimap-border": "#e8c5f0",
    "--lf-minimap-node-bg": "#e8c5f0",
    "--lf-minimap-viewport-border": "#c084fc",
    "--lf-controls-bg": "#ffffff",
    "--lf-controls-border": "#e8c5f0",
    "--lf-controls-button-hover": "#faf0fc",
    "--lf-controls-color": "#9b6bb0",
    "--lf-text-primary": "#5b3a6e",
    "--lf-text-secondary": "#8b6a9e",
    "--lf-text-muted": "#b09abf",
    "--lf-surface-secondary": "#faf0fc",
    "--lf-border-secondary": "#e8c5f0",
    "--lf-delete-hover-bg": "#fce7f3",
    "--lf-delete-hover-color": "#db2777",
    "--lf-delete-hover-border": "#f9a8d4"
  },

  dracula: {
    "--lf-background": "#282a36",
    "--lf-background-dots-color": "#3a3c4e",
    "--lf-background-lines-color": "#343646",
    "--lf-background-cross-color": "#343646",
    "--lf-node-bg": "#44475a",
    "--lf-node-border": "#6272a4",
    "--lf-node-border-radius": "8px",
    "--lf-node-shadow": "0 2px 8px rgba(0, 0, 0, 0.3)",
    "--lf-node-shadow-hover": "0 4px 16px rgba(0, 0, 0, 0.4)",
    "--lf-node-selected-border": "#bd93f9",
    "--lf-node-selected-shadow": "0 0 0 2px rgba(189, 147, 249, 0.3)",
    "--lf-edge-stroke": "#6272a4",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#bd93f9",
    "--lf-edge-stroke-animated": "#ff79c6",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "#44475a",
    "--lf-handle-border": "#bd93f9",
    "--lf-handle-border-width": "1.5px",
    "--lf-handle-hover-bg": "#ff79c6",
    "--lf-selection-bg": "rgba(189, 147, 249, 0.1)",
    "--lf-selection-border": "rgba(189, 147, 249, 0.8)",
    "--lf-minimap-bg": "rgba(40, 42, 54, 0.95)",
    "--lf-minimap-border": "#6272a4",
    "--lf-minimap-node-bg": "#6272a4",
    "--lf-minimap-viewport-border": "#bd93f9",
    "--lf-controls-bg": "#44475a",
    "--lf-controls-border": "#6272a4",
    "--lf-controls-button-hover": "#515470",
    "--lf-controls-color": "#f8f8f2",
    "--lf-text-primary": "#f8f8f2",
    "--lf-text-secondary": "#bfbfb0",
    "--lf-text-muted": "#8a8a7a",
    "--lf-surface-secondary": "#2e3042",
    "--lf-border-secondary": "#6272a4",
    "--lf-delete-hover-bg": "#4d1f30",
    "--lf-delete-hover-color": "#ff5555",
    "--lf-delete-hover-border": "#cc3333"
  },

  coffee: {
    "--lf-background": "#1c1410",
    "--lf-background-dots-color": "#332820",
    "--lf-background-lines-color": "#2a201a",
    "--lf-background-cross-color": "#2a201a",
    "--lf-node-bg": "#261c15",
    "--lf-node-border": "#5c4333",
    "--lf-node-border-radius": "10px",
    "--lf-node-shadow": "0 2px 8px rgba(0, 0, 0, 0.3)",
    "--lf-node-shadow-hover": "0 4px 16px rgba(180, 130, 80, 0.15)",
    "--lf-node-selected-border": "#d4a574",
    "--lf-node-selected-shadow": "0 0 0 2px rgba(212, 165, 116, 0.3)",
    "--lf-edge-stroke": "#7a5a3a",
    "--lf-edge-stroke-width": "2",
    "--lf-edge-stroke-selected": "#d4a574",
    "--lf-edge-stroke-animated": "#eab676",
    "--lf-handle-size": "10px",
    "--lf-handle-bg": "#261c15",
    "--lf-handle-border": "#d4a574",
    "--lf-handle-border-width": "1.5px",
    "--lf-handle-hover-bg": "#c2915e",
    "--lf-selection-bg": "rgba(212, 165, 116, 0.1)",
    "--lf-selection-border": "rgba(212, 165, 116, 0.8)",
    "--lf-minimap-bg": "rgba(28, 20, 16, 0.95)",
    "--lf-minimap-border": "#5c4333",
    "--lf-minimap-node-bg": "#5c4333",
    "--lf-minimap-viewport-border": "#d4a574",
    "--lf-controls-bg": "#261c15",
    "--lf-controls-border": "#5c4333",
    "--lf-controls-button-hover": "#332820",
    "--lf-controls-color": "#c0a080",
    "--lf-text-primary": "#e8d5c0",
    "--lf-text-secondary": "#a08060",
    "--lf-text-muted": "#806040",
    "--lf-surface-secondary": "#1a1210",
    "--lf-border-secondary": "#5c4333",
    "--lf-delete-hover-bg": "#4c1d1d",
    "--lf-delete-hover-color": "#f87171",
    "--lf-delete-hover-border": "#b91c1c"
  }
};

// Plugin implementation
var liveflow_theme_default = plugin.withOptions((options = {}) => {
  return ({ addBase }) => {
    const {
      name = "custom-lf-theme",
      default: isDefault = false,
      prefersdark = false,
      ...customThemeTokens
    } = options;

    // LiveFlow themes scope to .lf-container
    let selector = `.lf-container[data-lf-theme="${name}"]`;

    if (isDefault) {
      selector = `:where(.lf-container),${selector}`;
    }

    // Merge built-in theme with custom overrides
    let themeTokens = { ...customThemeTokens };
    if (builtinThemes[name]) {
      themeTokens = {
        ...builtinThemes[name],
        ...customThemeTokens
      };
    }

    const baseStyles = {
      [selector]: { ...themeTokens }
    };

    if (prefersdark) {
      addBase({
        "@media (prefers-color-scheme: dark)": {
          ".lf-container": baseStyles[selector]
        }
      });
    }

    addBase(baseStyles);
  };
});
