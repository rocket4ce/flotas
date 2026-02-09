defmodule LiveFlow.Layout do
  @moduledoc """
  Helpers for preparing flow data for client-side auto-layout (ELK).
  """

  alias LiveFlow.State

  @default_width 150
  @default_height 50

  @doc """
  Prepares serializable layout data from the current flow state.

  Returns a map with `nodes` (list of id/width/height maps) and
  `edges` (list of id/source/target maps) suitable for sending
  to the client-side ELK layout engine via `push_event`.
  """
  @spec prepare_layout_data(State.t(), map()) :: map()
  def prepare_layout_data(%State{} = flow, opts \\ %{}) do
    nodes =
      flow.nodes
      |> Map.values()
      |> Enum.map(fn node ->
        %{
          id: node.id,
          width: node.width || @default_width,
          height: node.height || @default_height
        }
      end)

    edges =
      flow.edges
      |> Map.values()
      |> Enum.map(fn edge ->
        %{
          id: edge.id,
          source: edge.source,
          target: edge.target
        }
      end)

    %{
      nodes: nodes,
      edges: edges,
      direction: Map.get(opts, "direction", "DOWN")
    }
  end
end
