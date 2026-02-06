defmodule LiveFlow.Components.NodeWrapper do
  @moduledoc """
  Node wrapper LiveComponent for LiveFlow.

  Wraps node content and handles positioning, selection state,
  and handle rendering.
  """

  use Phoenix.LiveComponent

  alias LiveFlow.{Node, Handle}
  alias LiveFlow.Components.Handle, as: HandleComponent

  @impl true
  def mount(socket) do
    {:ok, socket}
  end

  @impl true
  def update(assigns, socket) do
    socket =
      socket
      |> assign(assigns)
      |> assign_new(:node_types, fn -> %{} end)

    {:ok, socket}
  end

  @impl true
  def render(assigns) do
    node = assigns.node
    node_module = Map.get(assigns.node_types, node.type)

    assigns =
      assigns
      |> assign(:has_custom_renderer, node_module != nil)
      |> assign(:node_module, node_module)
      |> assign(:style, node_style(node))

    ~H"""
    <div
      id={@id}
      class={[
        "lf-node",
        @node.class,
        @node.selected && "lf-node-selected"
      ]}
      data-node-id={@node.id}
      data-node-type={@node.type}
      data-selected={@node.selected}
      data-draggable={@node.draggable}
      data-connectable={@node.connectable}
      data-selectable={@node.selectable}
      data-dragging={@node.dragging}
      style={@style}
      phx-click="lf:node_click"
      phx-value-node-id={@node.id}
      phx-target={@myself}
    >
      <%!-- Render handles --%>
      <HandleComponent.handle
        :for={handle <- @node.handles}
        handle={handle}
        node_id={@node.id}
      />

      <%!-- Default handles if none specified --%>
      <%= if @node.handles == [] and @node.connectable do %>
        <HandleComponent.target position={:left} node_id={@node.id} />
        <HandleComponent.source position={:right} node_id={@node.id} />
      <% end %>

      <%!-- Node content --%>
      <div class="lf-node-content">
        <%= if @has_custom_renderer do %>
          <.live_component module={@node_module} id={"#{@id}-content"} node={@node} />
        <% else %>
          <.default_node node={@node} />
        <% end %>
      </div>
    </div>
    """
  end

  @doc """
  Default node rendering when no custom type is specified.
  """
  attr :node, Node, required: true

  def default_node(assigns) do
    label = Map.get(assigns.node.data, :label) || Map.get(assigns.node.data, "label") || assigns.node.id

    assigns = assign(assigns, :label, label)

    ~H"""
    <div class="lf-default-node">
      <div class="lf-default-node-label">{@label}</div>
    </div>
    """
  end

  @impl true
  def handle_event("lf:node_click", %{"node-id" => node_id}, socket) do
    # Forward to parent
    send(self(), {:lf_node_click, node_id})
    {:noreply, socket}
  end

  defp node_style(%Node{position: pos, z_index: z, style: custom_style, dragging: dragging}) do
    base_style = [
      "left: #{pos.x}px",
      "top: #{pos.y}px",
      "z-index: #{z + if(dragging, do: 1000, else: 0)}"
    ]

    custom =
      custom_style
      |> Enum.map(fn {k, v} -> "#{k}: #{v}" end)

    (base_style ++ custom)
    |> Enum.join("; ")
  end
end
