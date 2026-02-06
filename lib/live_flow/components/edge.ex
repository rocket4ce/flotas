defmodule LiveFlow.Components.Edge do
  @moduledoc """
  Edge function component for LiveFlow.

  Renders edges as SVG paths connecting nodes. Supports multiple
  path types (bezier, straight, step, smoothstep).
  """

  use Phoenix.Component

  alias LiveFlow.{Edge, Node, Handle}
  alias LiveFlow.Paths.Path

  @doc """
  Renders an edge between two nodes.

  ## Attributes

    * `:edge` - The `LiveFlow.Edge` struct (required)
    * `:source_node` - Source `LiveFlow.Node` struct (required)
    * `:target_node` - Target `LiveFlow.Node` struct (required)
    * `:class` - Additional CSS classes

  ## Examples

      <.edge edge={edge} source_node={source} target_node={target} />
  """
  attr :edge, Edge, required: true
  attr :source_node, Node, required: true
  attr :target_node, Node, required: true
  attr :class, :string, default: nil

  def edge(assigns) do
    edge = assigns.edge
    source_node = assigns.source_node
    target_node = assigns.target_node

    # Calculate handle positions
    {source_pos, source_handle_position} =
      get_handle_position(source_node, edge.source_handle, :source)

    {target_pos, target_handle_position} =
      get_handle_position(target_node, edge.target_handle, :target)

    # Calculate path
    path_module = Path.module_for_type(edge.type)

    path_result =
      if source_pos && target_pos do
        Path.calculate(
          path_module,
          %{x: source_pos.x, y: source_pos.y, position: source_handle_position},
          %{x: target_pos.x, y: target_pos.y, position: target_handle_position},
          Map.to_list(edge.path_options)
        )
      else
        %{path: "", label_x: 0, label_y: 0}
      end

    assigns =
      assigns
      |> assign(:path, path_result.path)
      |> assign(:label_x, path_result.label_x)
      |> assign(:label_y, path_result.label_y)
      |> assign(:marker_start_id, marker_id(edge.marker_start))
      |> assign(:marker_end_id, marker_id(edge.marker_end))

    ~H"""
    <g class={["lf-edge-group", @class, @edge.class]} data-edge-id={@edge.id}>
      <%!-- Invisible wider path for easier selection --%>
      <path
        class="lf-edge-interaction"
        d={@path}
        data-edge-id={@edge.id}
      />
      <%!-- Visible edge path --%>
      <path
        class="lf-edge"
        d={@path}
        data-edge-id={@edge.id}
        data-selected={@edge.selected}
        data-animated={@edge.animated}
        marker-start={@marker_start_id}
        marker-end={@marker_end_id}
        style={edge_style(@edge)}
      />
      <%!-- Edge label --%>
      <foreignObject
        :if={@edge.label}
        x={@label_x - 50}
        y={@label_y - 10}
        width="100"
        height="20"
        class="lf-edge-label-wrapper"
      >
        <div class="lf-edge-label" style={label_style(@edge)}>
          {@edge.label}
        </div>
      </foreignObject>
    </g>
    """
  end

  @doc """
  Renders the connection line during edge creation.
  """
  attr :from_x, :float, required: true
  attr :from_y, :float, required: true
  attr :to_x, :float, required: true
  attr :to_y, :float, required: true
  attr :from_position, :atom, default: :right
  attr :type, :atom, default: :bezier

  def connection_line(assigns) do
    path_module = Path.module_for_type(assigns.type)

    path_result =
      Path.calculate(
        path_module,
        %{x: assigns.from_x, y: assigns.from_y, position: assigns.from_position},
        %{x: assigns.to_x, y: assigns.to_y, position: opposite_position(assigns.from_position)},
        []
      )

    IO.inspect({assigns.from_x, assigns.from_y, assigns.to_x, assigns.to_y, path_result.path},
      label: "Connection Line Path"
    )

    assigns = assign(assigns, :path, path_result.path)

    ~H"""
    <g class="lf-connection-line-group">
      <circle cx={@from_x} cy={@from_y} r="8" fill="red" />
      <circle cx={@to_x} cy={@to_y} r="8" fill="blue" />
      <path class="lf-connection-line" d={@path} />
    </g>
    """
  end

  # Get the position of a handle on a node
  defp get_handle_position(%Node{measured: false} = node, _handle_id, type) do
    # Node not measured yet, use position as approximation
    pos = node.position
    default_pos = if type == :source, do: :right, else: :left
    {pos, default_pos}
  end

  defp get_handle_position(%Node{} = node, handle_id, type) do
    # Find the handle
    handle = find_handle(node.handles, handle_id, type)
    handle_position = if handle, do: handle.position, else: default_handle_position(type)

    # Calculate position based on node bounds and handle position
    pos = calculate_handle_coords(node, handle_position)
    {pos, handle_position}
  end

  defp find_handle(handles, nil, type) do
    # No specific handle, find first of matching type
    Enum.find(handles, fn h -> h.type == type end)
  end

  defp find_handle(handles, handle_id, _type) do
    Enum.find(handles, fn h -> Handle.effective_id(h) == handle_id end)
  end

  defp default_handle_position(:source), do: :right
  defp default_handle_position(:target), do: :left

  defp calculate_handle_coords(%Node{position: pos, width: w, height: h}, handle_position) do
    w = w || 100
    h = h || 40

    case handle_position do
      :top -> %{x: pos.x + w / 2, y: pos.y}
      :bottom -> %{x: pos.x + w / 2, y: pos.y + h}
      :left -> %{x: pos.x, y: pos.y + h / 2}
      :right -> %{x: pos.x + w, y: pos.y + h / 2}
    end
  end

  defp opposite_position(:left), do: :right
  defp opposite_position(:right), do: :left
  defp opposite_position(:top), do: :bottom
  defp opposite_position(:bottom), do: :top

  defp marker_id(nil), do: nil
  defp marker_id(%{type: :none}), do: nil
  defp marker_id(%{type: :arrow}), do: "url(#lf-arrow)"
  defp marker_id(%{type: :arrow_closed}), do: "url(#lf-arrow-closed)"
  defp marker_id(_), do: "url(#lf-arrow)"

  defp edge_style(%Edge{style: style}) when map_size(style) == 0, do: nil

  defp edge_style(%Edge{style: style}) do
    style
    |> Enum.map(fn {k, v} -> "#{k}: #{v}" end)
    |> Enum.join("; ")
  end

  defp label_style(%Edge{label_style: style}) when map_size(style) == 0, do: nil

  defp label_style(%Edge{label_style: style}) do
    style
    |> Enum.map(fn {k, v} -> "#{k}: #{v}" end)
    |> Enum.join("; ")
  end
end
