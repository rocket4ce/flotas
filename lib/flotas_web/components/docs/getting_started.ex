defmodule FlotasWeb.Docs.GettingStarted do
  @moduledoc false

  use Phoenix.Component

  import FlotasWeb.DocsComponents

  @architecture_tree """
  Parent LiveView (owns state)
    ├── Flow LiveComponent (renders UI)
    │   ├── NodeWrapper (per node)
    │   ├── Edge (per edge)
    │   └── Handle (per connection point)
    └── JS Hook (user interactions)
  """

  attr :id, :string, default: "getting-started"

  def render(assigns) do
    assigns = assign(assigns, :architecture_tree, @architecture_tree)

    ~H"""
    <div class="prose prose-sm sm:prose max-w-none">
      <.section_header
        icon="hero-rocket-launch"
        title="Getting Started"
        subtitle="Build interactive flow diagrams with Phoenix LiveView"
      />

      <.callout type={:info}>
        LiveFlow is a flow diagram library built entirely with Phoenix LiveView and JavaScript hooks.
        No React or npm dependencies required.
      </.callout>

      <h2>What is LiveFlow?</h2>
      <p>
        LiveFlow is a library for building interactive node-based flow diagrams in Phoenix LiveView applications.
        It provides a set of components and JavaScript hooks that work together to create a smooth,
        real-time editing experience.
      </p>

      <h3>Key Features</h3>
      <ul>
        <li><strong>Pure LiveView</strong> — No React, no npm, just Phoenix LiveView + JS hooks</li>
        <li><strong>Drag &amp; Drop</strong> — Smooth node dragging with grid snap and alignment guides</li>
        <li><strong>Connections</strong> — Visual edge creation between node handles with validation</li>
        <li><strong>Pan &amp; Zoom</strong> — Navigate large diagrams with mouse/touch gestures</li>
        <li><strong>Real-time Collaboration</strong> — Multi-user editing via PubSub</li>
        <li><strong>Theming</strong> — 36 built-in themes with Tailwind CSS plugin</li>
        <li><strong>Undo/Redo</strong> — Full history stack with keyboard shortcuts</li>
        <li><strong>Copy/Paste</strong> — Clipboard operations for nodes and edges</li>
        <li><strong>Auto Layout</strong> — ELK and tree-based automatic layout algorithms</li>
        <li><strong>Import/Export</strong> — JSON serialization and SVG/PNG export</li>
        <li><strong>Custom Nodes</strong> — Function components or LiveComponents as node renderers</li>
        <li><strong>Touch Support</strong> — Pinch-to-zoom, two-finger pan, long-press selection</li>
      </ul>

      <h3>Architecture Overview</h3>
      <p>
        LiveFlow follows Phoenix LiveView conventions. The parent LiveView owns the flow state and passes
        it to a <code>Flow</code> LiveComponent. All state-modifying events go from JS hooks to the parent
        LiveView via <code>pushEvent</code>, keeping a single source of truth.
      </p>

      <.code_block language="plaintext" code={@architecture_tree} />

      <h3>Quick Start</h3>
      <p>
        Continue to <strong>Installation</strong> to add LiveFlow to your project, or jump to
        <strong>Basic Usage</strong> to see a minimal working example.
      </p>
    </div>
    """
  end
end
