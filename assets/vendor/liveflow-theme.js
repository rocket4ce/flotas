/**
 * LiveFlow Theme Plugin for Tailwind CSS v4
 *
 * Allows users to define custom LiveFlow themes using the @plugin directive.
 *
 * Usage:
 *   @plugin "../vendor/liveflow-theme" {
 *     name: "light";
 *     default: true;
 *   }
 *
 *   @plugin "../vendor/liveflow-theme" {
 *     name: "dark";
 *     prefersdark: true;
 *   }
 *
 *   @plugin "../vendor/liveflow-theme" {
 *     name: "ocean";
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
