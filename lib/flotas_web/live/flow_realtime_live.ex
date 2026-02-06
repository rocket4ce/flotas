defmodule FlotasWeb.FlowRealtimeLive do
  @moduledoc """
  Real-time collaborative flow editor demo.
  All connected users share and edit the same flow, with live cursor tracking.
  """

  use FlotasWeb, :live_view

  alias LiveFlow.{State, Edge}
  alias Flotas.FlowRealtimeStore
  alias FlotasWeb.Presence

  @flow_topic "flow:realtime"
  @cursor_topic "flow:realtime:cursors"
  @presence_topic "flow:realtime:presence"

  @colors [
    "#ef4444",
    "#f97316",
    "#f59e0b",
    "#22c55e",
    "#14b8a6",
    "#3b82f6",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
    "#84cc16"
  ]

  @impl true
  def mount(_params, _session, socket) do
    user_id = "user_#{System.unique_integer([:positive])}"
    user_color = Enum.at(@colors, :erlang.phash2(user_id, length(@colors)))
    user_name = "User #{:erlang.phash2(user_id, 99) + 1}"

    if connected?(socket) do
      Phoenix.PubSub.subscribe(Flotas.PubSub, @flow_topic)
      Phoenix.PubSub.subscribe(Flotas.PubSub, @cursor_topic)
      Phoenix.PubSub.subscribe(Flotas.PubSub, @presence_topic)

      Presence.track(self(), @presence_topic, user_id, %{
        name: user_name,
        color: user_color,
        joined_at: System.system_time(:second)
      })
    end

    flow = FlowRealtimeStore.get_flow()
    presences = if connected?(socket), do: Presence.list(@presence_topic), else: %{}

    {:ok,
     assign(socket,
       page_title: "Realtime Flow",
       flow: flow,
       node_types: %{},
       user_id: user_id,
       user_name: user_name,
       user_color: user_color,
       presences: presences
     )}
  end

  @impl true
  def render(assigns) do
    ~H"""
    <Layouts.app flash={@flash}>
      <div class="h-screen flex flex-col">
        <div class="p-4 bg-base-200 border-b border-base-300">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-2xl font-bold">Realtime Collaborative Flow</h1>
              <p class="text-sm text-base-content/70">
                Open this page in multiple tabs to collaborate
              </p>
            </div>
            <div class="flex items-center gap-3">
              <button class="btn btn-sm btn-secondary" phx-click="reset_flow">
                Reset
              </button>
              <button class="btn btn-sm" phx-click="fit_view">
                Fit View
              </button>
            </div>
          </div>

          <div class="flex items-center gap-3 mt-3">
            <div class="flex items-center gap-2 text-sm font-medium">
              <div class="w-3 h-3 rounded-full" style={"background: #{@user_color}"}></div>
              <span>{@user_name} (you)</span>
            </div>
            <div class="text-base-content/30">|</div>
            <div class="flex items-center gap-2">
              <.presence_badge
                :for={{id, meta} <- @presences}
                :if={id != @user_id}
                meta={meta}
              />
            </div>
            <span class="text-xs text-base-content/50">
              {map_size(@presences)} online
            </span>
          </div>
        </div>

        <div class="flex-1 relative" id="flow-realtime-wrapper">
          <.live_component
            module={LiveFlow.Components.Flow}
            id="realtime-flow"
            flow={@flow}
            opts={
              %{
                controls: true,
                minimap: true,
                background: :dots,
                fit_view_on_init: true,
                snap_to_grid: true,
                snap_grid: {20, 20}
              }
            }
            node_types={@node_types}
          />
          <div
            id="cursor-overlay"
            phx-hook="CursorOverlay"
            phx-update="ignore"
            data-user-id={@user_id}
            style="position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:50;overflow:hidden;"
          >
          </div>
        </div>

        <div class="p-4 bg-base-200 border-t border-base-300">
          <div class="text-sm">
            <span class="font-medium">Nodes:</span> {map_size(@flow.nodes)} |
            <span class="font-medium">Edges:</span> {map_size(@flow.edges)} |
            <span class="font-medium">Selected:</span> {MapSet.size(@flow.selected_nodes)}
          </div>
          <div class="text-xs text-base-content/60 mt-1">
            Drag nodes to move | Scroll to zoom | Changes sync in real-time across all tabs
          </div>
        </div>
      </div>
    </Layouts.app>
    """
  end

  attr :meta, :map, required: true

  defp presence_badge(assigns) do
    first_meta = hd(Map.get(assigns.meta, :metas, [%{}]))

    assigns =
      assigns
      |> assign(:name, Map.get(first_meta, :name, "?"))
      |> assign(:color, Map.get(first_meta, :color, "#888"))

    ~H"""
    <span class="flex items-center gap-1 text-xs">
      <div class="w-2 h-2 rounded-full" style={"background: #{@color}"}></div>
      <span>{@name}</span>
    </span>
    """
  end

  # Event handlers

  @impl true
  def handle_event("reset_flow", _params, socket) do
    flow = FlowRealtimeStore.reset_flow()

    Phoenix.PubSub.broadcast(Flotas.PubSub, @flow_topic, {
      :flow_reset,
      socket.assigns.user_id
    })

    {:noreply, assign(socket, flow: flow)}
  end

  @impl true
  def handle_event("fit_view", _params, socket) do
    send_update(LiveFlow.Components.Flow, id: "realtime-flow", fit_view: true)
    {:noreply, socket}
  end

  @impl true
  def handle_event("lf:node_change", %{"changes" => changes}, socket) do
    flow =
      Enum.reduce(changes, socket.assigns.flow, fn change, acc ->
        apply_and_broadcast_node_change(acc, change, socket.assigns.user_id)
      end)

    {:noreply, assign(socket, flow: flow)}
  end

  @impl true
  def handle_event("lf:edge_change", %{"changes" => changes}, socket) do
    flow =
      Enum.reduce(changes, socket.assigns.flow, fn
        %{"type" => "remove", "id" => id}, acc ->
          FlowRealtimeStore.apply_change({:edge_remove, id})

          Phoenix.PubSub.broadcast(Flotas.PubSub, @flow_topic, {
            :flow_change,
            socket.assigns.user_id,
            {:edge_remove, id}
          })

          State.remove_edge(acc, id)

        _change, acc ->
          acc
      end)

    {:noreply, assign(socket, flow: flow)}
  end

  @impl true
  def handle_event("lf:connect_end", params, socket) do
    source = params["source"]
    target = params["target"]

    if source && target && source != target do
      edge_id = "e-#{System.unique_integer([:positive])}"

      edge =
        Edge.new(edge_id, source, target,
          source_handle: params["source_handle"],
          target_handle: params["target_handle"]
        )

      FlowRealtimeStore.apply_change({:edge_add, edge})

      Phoenix.PubSub.broadcast(Flotas.PubSub, @flow_topic, {
        :flow_change,
        socket.assigns.user_id,
        {:edge_add, edge}
      })

      flow = State.add_edge(socket.assigns.flow, edge)
      {:noreply, assign(socket, flow: flow)}
    else
      {:noreply, socket}
    end
  end

  @impl true
  def handle_event("lf:selection_change", %{"nodes" => node_ids, "edges" => edge_ids}, socket) do
    flow =
      socket.assigns.flow
      |> Map.put(:selected_nodes, MapSet.new(node_ids))
      |> Map.put(:selected_edges, MapSet.new(edge_ids))

    nodes =
      Enum.reduce(flow.nodes, %{}, fn {id, node}, acc ->
        Map.put(acc, id, %{node | selected: id in node_ids})
      end)

    edges =
      Enum.reduce(flow.edges, %{}, fn {id, edge}, acc ->
        Map.put(acc, id, %{edge | selected: id in edge_ids})
      end)

    flow = %{flow | nodes: nodes, edges: edges}
    {:noreply, assign(socket, flow: flow)}
  end

  @impl true
  def handle_event("lf:delete_selected", _params, socket) do
    node_ids = MapSet.to_list(socket.assigns.flow.selected_nodes)
    edge_ids = MapSet.to_list(socket.assigns.flow.selected_edges)

    if node_ids != [] or edge_ids != [] do
      FlowRealtimeStore.apply_change({:delete_selected, node_ids, edge_ids})

      Phoenix.PubSub.broadcast(Flotas.PubSub, @flow_topic, {
        :flow_change,
        socket.assigns.user_id,
        {:delete_selected, node_ids, edge_ids}
      })
    end

    flow = State.delete_selected(socket.assigns.flow)
    {:noreply, assign(socket, flow: flow)}
  end

  @impl true
  def handle_event("lf:cursor_move", %{"x" => x, "y" => y}, socket) do
    Phoenix.PubSub.broadcast(Flotas.PubSub, @cursor_topic, {
      :cursor_move,
      socket.assigns.user_id,
      %{x: x, y: y, name: socket.assigns.user_name, color: socket.assigns.user_color}
    })

    {:noreply, socket}
  end

  @impl true
  def handle_event("lf:viewport_change", params, socket) do
    # Viewport is per-user, not broadcast
    flow = State.update_viewport(socket.assigns.flow, params)
    {:noreply, assign(socket, flow: flow)}
  end

  # Catch-all for other lf: events
  @impl true
  def handle_event("lf:" <> _event, _params, socket) do
    {:noreply, socket}
  end

  # PubSub handlers

  @impl true
  def handle_info({:flow_change, sender_id, _change}, socket)
      when sender_id == socket.assigns.user_id do
    {:noreply, socket}
  end

  @impl true
  def handle_info({:flow_change, _sender_id, change}, socket) do
    flow = apply_remote_change(socket.assigns.flow, change)
    {:noreply, assign(socket, flow: flow)}
  end

  @impl true
  def handle_info({:flow_reset, sender_id}, socket)
      when sender_id == socket.assigns.user_id do
    {:noreply, socket}
  end

  @impl true
  def handle_info({:flow_reset, _sender_id}, socket) do
    flow = FlowRealtimeStore.get_flow()
    {:noreply, assign(socket, flow: flow)}
  end

  @impl true
  def handle_info({:cursor_move, sender_id, _cursor}, socket)
      when sender_id == socket.assigns.user_id do
    {:noreply, socket}
  end

  @impl true
  def handle_info({:cursor_move, sender_id, cursor}, socket) do
    socket =
      push_event(socket, "remote_cursor", %{
        user_id: sender_id,
        x: cursor.x,
        y: cursor.y,
        name: cursor.name,
        color: cursor.color
      })

    {:noreply, socket}
  end

  # Presence diff
  @impl true
  def handle_info(%Phoenix.Socket.Broadcast{event: "presence_diff", payload: diff}, socket) do
    presences = Presence.list(@presence_topic)

    left_ids = Map.keys(diff.leaves)

    socket =
      Enum.reduce(left_ids, socket, fn id, acc ->
        push_event(acc, "cursor_leave", %{user_id: id})
      end)

    {:noreply, assign(socket, presences: presences)}
  end

  @impl true
  def handle_info({:lf_node_click, _node_id}, socket) do
    {:noreply, socket}
  end

  # Node change helpers

  defp apply_and_broadcast_node_change(
         flow,
         %{"type" => "position", "id" => id, "position" => pos} = change,
         user_id
       ) do
    dragging = Map.get(change, "dragging", false)

    FlowRealtimeStore.apply_change({:node_position, id, pos, dragging})

    Phoenix.PubSub.broadcast(Flotas.PubSub, @flow_topic, {
      :flow_change,
      user_id,
      {:node_position, id, pos, dragging}
    })

    apply_node_change(flow, change)
  end

  defp apply_and_broadcast_node_change(
         flow,
         %{"type" => "dimensions", "id" => id} = change,
         _user_id
       ) do
    width = Map.get(change, "width")
    height = Map.get(change, "height")

    # Update GenServer but don't broadcast (each client measures their own)
    FlowRealtimeStore.apply_change({:node_dimensions, id, width, height})

    apply_node_change(flow, change)
  end

  defp apply_and_broadcast_node_change(flow, %{"type" => "remove", "id" => id}, user_id) do
    FlowRealtimeStore.apply_change({:node_remove, id})

    Phoenix.PubSub.broadcast(Flotas.PubSub, @flow_topic, {
      :flow_change,
      user_id,
      {:node_remove, id}
    })

    State.remove_node(flow, id)
  end

  defp apply_and_broadcast_node_change(flow, change, _user_id) do
    apply_node_change(flow, change)
  end

  defp apply_node_change(flow, %{"type" => "position", "id" => id, "position" => pos} = change) do
    case Map.get(flow.nodes, id) do
      nil ->
        flow

      node ->
        updated = %{
          node
          | position: %{x: pos["x"] / 1, y: pos["y"] / 1},
            dragging: Map.get(change, "dragging", false)
        }

        %{flow | nodes: Map.put(flow.nodes, id, updated)}
    end
  end

  defp apply_node_change(flow, %{"type" => "dimensions", "id" => id} = change) do
    case Map.get(flow.nodes, id) do
      nil ->
        flow

      node ->
        updated = %{
          node
          | width: Map.get(change, "width"),
            height: Map.get(change, "height"),
            measured: true
        }

        %{flow | nodes: Map.put(flow.nodes, id, updated)}
    end
  end

  defp apply_node_change(flow, _change), do: flow

  # Remote change application

  defp apply_remote_change(flow, {:node_position, id, pos, dragging}) do
    case Map.get(flow.nodes, id) do
      nil ->
        flow

      node ->
        updated = %{node | position: %{x: pos["x"] / 1, y: pos["y"] / 1}, dragging: dragging}
        %{flow | nodes: Map.put(flow.nodes, id, updated)}
    end
  end

  defp apply_remote_change(flow, {:node_remove, id}) do
    State.remove_node(flow, id)
  end

  defp apply_remote_change(flow, {:edge_add, edge}) do
    State.add_edge(flow, edge)
  end

  defp apply_remote_change(flow, {:edge_remove, id}) do
    State.remove_edge(flow, id)
  end

  defp apply_remote_change(flow, {:delete_selected, node_ids, edge_ids}) do
    flow
    |> State.remove_nodes(node_ids)
    |> State.remove_edges(edge_ids)
  end

  defp apply_remote_change(flow, _unknown), do: flow
end
