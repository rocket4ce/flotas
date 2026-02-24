defmodule FlotasWeb.Docs.BasicUsage do
  @moduledoc false

  use Phoenix.Component

  import FlotasWeb.DocsComponents

  @minimal_example ~S"""
  defmodule MyAppWeb.MyFlowLive do
    use MyAppWeb, :live_view

    alias LiveFlow.{State, Node, Edge, Handle}

    def mount(_params, _session, socket) do
      node_a = Node.new("a", 100, 100,
        data: %{label: "Node A"},
        handles: [Handle.new("a-src", :source, :bottom)]
      )

      node_b = Node.new("b", 100, 300,
        data: %{label: "Node B"},
        handles: [Handle.new("b-tgt", :target, :top)]
      )

      edge = Edge.new("e1", "a", "b",
        source_handle: "a-src",
        target_handle: "b-tgt"
      )

      flow = State.new()
             |> State.add_node(node_a)
             |> State.add_node(node_b)
             |> State.add_edge(edge)

      {:ok, assign(socket, flow: flow)}
    end

    def render(assigns) do
      ~H\"\"\"
      <div style="width: 100%; height: 600px;">
        <.live_component
          module={LiveFlow.Components.Flow}
          id="my-flow"
          flow={@flow}
        />
      </div>
      \"\"\"
    end
  end
  """

  @event_handlers ~S"""
  def handle_event("lf:node_change", params, socket) do
    flow = State.apply_node_changes(socket.assigns.flow, params)
    {:noreply, assign(socket, flow: flow)}
  end

  def handle_event("lf:edge_change", params, socket) do
    flow = State.apply_edge_changes(socket.assigns.flow, params)
    {:noreply, assign(socket, flow: flow)}
  end

  def handle_event("lf:viewport_change", params, socket) do
    flow = State.apply_viewport_change(socket.assigns.flow, params)
    {:noreply, assign(socket, flow: flow)}
  end
  """

  attr :id, :string, default: "basic-usage"

  def render(assigns) do
    assigns =
      assign(assigns,
        minimal_example: @minimal_example,
        event_handlers: @event_handlers
      )

    ~H"""
    <div class="prose prose-sm sm:prose max-w-none">
      <.section_header
        icon="hero-code-bracket"
        title="Basic Usage"
        subtitle="Create your first flow diagram"
      />

      <h2>Minimal Example</h2>
      <p>Here's the simplest possible LiveFlow setup — a LiveView with two connected nodes:</p>

      <.code_block language="elixir" code={@minimal_example} />

      <h2>Handling Events</h2>
      <p>
        LiveFlow sends events to the parent LiveView via <code>pushEvent</code>. You need to handle
        these events to update the flow state:
      </p>

      <.code_block language="elixir" code={@event_handlers} />

      <.callout type={:warning}>
        The parent LiveView <strong>must</strong> be the single source of truth.
        Never store flow state in the LiveComponent — it will be overwritten on every update.
      </.callout>
    </div>
    """
  end
end
