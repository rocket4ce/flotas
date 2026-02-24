defmodule FlotasWeb.DocsLive do
  @moduledoc """
  Documentation page for the LiveFlow library.
  Thin shell that handles navigation and dispatches to topic content modules.
  """

  use FlotasWeb, :live_view

  import FlotasWeb.DocsComponents, only: [coming_soon: 1, section_header: 1]

  alias FlotasWeb.Docs.{GettingStarted, Installation, BasicUsage}

  @topics [
    %{id: "getting-started", title: "Getting Started", icon: "hero-rocket-launch"},
    %{id: "installation", title: "Installation", icon: "hero-arrow-down-tray"},
    %{id: "basic-usage", title: "Basic Usage", icon: "hero-code-bracket"},
    %{id: "nodes", title: "Nodes", icon: "hero-cube"},
    %{id: "edges", title: "Edges", icon: "hero-arrows-right-left"},
    %{id: "handles", title: "Handles", icon: "hero-link"},
    %{id: "events", title: "Events", icon: "hero-bolt"},
    %{id: "viewport", title: "Viewport & Navigation", icon: "hero-arrows-pointing-out"},
    %{id: "theming", title: "Theming", icon: "hero-swatch"},
    %{id: "custom-nodes", title: "Custom Nodes", icon: "hero-puzzle-piece"},
    %{id: "validation", title: "Validation", icon: "hero-shield-check"},
    %{id: "history", title: "Undo / Redo", icon: "hero-arrow-uturn-left"},
    %{id: "clipboard", title: "Copy / Paste", icon: "hero-clipboard-document"},
    %{id: "collaboration", title: "Collaboration", icon: "hero-user-group"},
    %{id: "layout", title: "Auto Layout", icon: "hero-squares-2x2"},
    %{id: "serialization", title: "Import / Export", icon: "hero-arrow-down-on-square"},
    %{id: "examples", title: "Examples", icon: "hero-beaker"}
  ]

  @topic_ids Enum.map(@topics, & &1.id) |> MapSet.new()

  # --- Lifecycle ---

  @impl true
  def mount(_params, _session, socket) do
    {:ok,
     assign(socket,
       page_title: "LiveFlow Docs",
       topics: @topics,
       active_topic: "getting-started",
       sidebar_open: false
     )}
  end

  @impl true
  def handle_params(%{"topic" => topic}, _uri, socket) do
    if topic in @topic_ids do
      {:noreply, assign(socket, active_topic: topic, sidebar_open: false)}
    else
      {:noreply, assign(socket, active_topic: "getting-started", sidebar_open: false)}
    end
  end

  def handle_params(_params, _uri, socket), do: {:noreply, socket}

  @impl true
  def handle_event("toggle_sidebar", _, socket) do
    {:noreply, assign(socket, sidebar_open: !socket.assigns.sidebar_open)}
  end

  # --- Render ---

  @impl true
  def render(assigns) do
    ~H"""
    <div class="min-h-screen bg-base-100">
      <.docs_navbar />

      <div class="flex">
        <.sidebar_overlay open={@sidebar_open} />
        <.sidebar topics={@topics} active_topic={@active_topic} open={@sidebar_open} />

        <main class="flex-1 min-w-0">
          <div class="max-w-4xl mx-auto px-6 py-10">
            <.topic_content topic={@active_topic} />
          </div>
        </main>
      </div>
    </div>
    """
  end

  # --- Layout Components ---

  defp docs_navbar(assigns) do
    ~H"""
    <div class="navbar bg-base-200/50 backdrop-blur-sm border-b border-base-300 sticky top-0 z-30">
      <div class="flex-none lg:hidden">
        <button class="btn btn-square btn-ghost" phx-click="toggle_sidebar">
          <.icon name="hero-bars-3" class="size-5" />
        </button>
      </div>
      <div class="flex-1 px-2">
        <a href="/" class="flex items-center gap-2 text-base-content/80 hover:text-base-content transition-colors">
          <.icon name="hero-arrow-left-mini" class="size-4" />
          <span class="text-sm">Back</span>
        </a>
        <div class="divider divider-horizontal mx-2"></div>
        <span class="font-bold text-lg tracking-tight">LiveFlow</span>
        <span class="badge badge-sm badge-ghost ml-2 font-mono">docs</span>
      </div>
      <div class="flex-none">
        <a href="https://github.com" target="_blank" class="btn btn-ghost btn-sm gap-1">
          <.icon name="hero-code-bracket" class="size-4" />
          <span class="hidden sm:inline">Source</span>
        </a>
      </div>
    </div>
    """
  end

  attr :open, :boolean, required: true

  defp sidebar_overlay(assigns) do
    ~H"""
    <div
      :if={@open}
      class="fixed inset-0 bg-black/50 z-40 lg:hidden"
      phx-click="toggle_sidebar"
    >
    </div>
    """
  end

  attr :topics, :list, required: true
  attr :active_topic, :string, required: true
  attr :open, :boolean, required: true

  defp sidebar(assigns) do
    ~H"""
    <aside class={[
      "fixed lg:sticky top-0 lg:top-16 left-0 z-50 lg:z-10",
      "w-72 h-screen lg:h-[calc(100vh-4rem)]",
      "bg-base-200/50 border-r border-base-300",
      "overflow-y-auto overscroll-contain",
      "transition-transform duration-200 lg:translate-x-0",
      if(@open, do: "translate-x-0", else: "-translate-x-full")
    ]}>
      <div class="lg:hidden flex items-center justify-between p-4 border-b border-base-300">
        <span class="font-bold">Navigation</span>
        <button class="btn btn-ghost btn-sm btn-square" phx-click="toggle_sidebar">
          <.icon name="hero-x-mark" class="size-4" />
        </button>
      </div>

      <div class="p-4">
        <label class="input input-bordered input-sm flex items-center gap-2 bg-base-100">
          <.icon name="hero-magnifying-glass-micro" class="size-4 opacity-50" />
          <input type="text" class="grow" placeholder="Search docs..." />
        </label>
      </div>

      <nav class="px-2 pb-8">
        <ul class="menu menu-sm gap-0.5">
          <li :for={topic <- @topics}>
            <.link
              patch={~p"/docs?topic=#{topic.id}"}
              class={if(@active_topic == topic.id, do: "active font-medium", else: "")}
            >
              <.icon name={topic.icon} class="size-4" />
              {topic.title}
            </.link>
          </li>
        </ul>
      </nav>
    </aside>
    """
  end

  # --- Topic Content Dispatch ---

  attr :topic, :string, required: true

  defp topic_content(%{topic: "getting-started"} = assigns), do: ~H|<GettingStarted.render />|
  defp topic_content(%{topic: "installation"} = assigns), do: ~H|<Installation.render />|
  defp topic_content(%{topic: "basic-usage"} = assigns), do: ~H|<BasicUsage.render />|

  defp topic_content(assigns) do
    topic_title =
      Enum.find(@topics, fn t -> t.id == assigns.topic end)
      |> case do
        %{title: title} -> title
        nil -> String.replace(assigns.topic, "-", " ") |> String.capitalize()
      end

    assigns = assign(assigns, :topic_title, topic_title)

    ~H"""
    <div class="prose prose-sm sm:prose max-w-none">
      <.section_header
        icon="hero-document-text"
        title={@topic_title}
        subtitle="This section is coming soon"
      />
      <.coming_soon title={@topic_title} />
    </div>
    """
  end
end
