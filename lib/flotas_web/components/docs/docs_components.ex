defmodule FlotasWeb.DocsComponents do
  @moduledoc """
  Reusable components for the LiveFlow documentation pages.
  """

  use Phoenix.Component

  import FlotasWeb.CoreComponents, only: [icon: 1]

  @doc """
  Renders a syntax-highlighted code block using highlight.js.

  Code is passed as a plain string via the `code` attr, avoiding
  HEEx curly-brace escaping issues.

  ## Examples

      <.code_block language="elixir" code={@snippet} />
  """
  attr :language, :string, default: "elixir"
  attr :code, :string, required: true

  def code_block(assigns) do
    ~H"""
    <div class="not-prose my-6" phx-hook="Highlight" id={System.unique_integer([:positive]) |> to_string()}>
      <pre class="rounded-lg overflow-x-auto"><code class={"language-#{@language}"}>{@code}</code></pre>
    </div>
    """
  end

  @doc """
  Renders a consistent section header with icon, title and subtitle.

  ## Examples

      <.section_header icon="hero-rocket-launch" title="Getting Started" subtitle="Build interactive flows" />
  """
  attr :icon, :string, required: true
  attr :title, :string, required: true
  attr :subtitle, :string, default: nil

  def section_header(assigns) do
    ~H"""
    <div class="not-prose flex items-center gap-3 mb-8">
      <div class="bg-primary/10 rounded-lg p-2">
        <.icon name={@icon} class="size-6 text-primary" />
      </div>
      <div>
        <h1 class="text-3xl font-bold tracking-tight">{@title}</h1>
        <p :if={@subtitle} class="text-base-content/60 mt-1">{@subtitle}</p>
      </div>
    </div>
    """
  end

  @doc """
  Renders an alert/callout box using daisyUI.

  ## Examples

      <.callout type={:info}>LiveFlow requires Phoenix LiveView 1.0+</.callout>
      <.callout type={:warning}>Never store state in the LiveComponent</.callout>
  """
  attr :type, :atom, default: :info, values: [:info, :warning, :success, :error]

  slot :inner_block, required: true

  def callout(assigns) do
    ~H"""
    <div class={["not-prose alert mb-6", alert_class(@type)]}>
      <.icon name={alert_icon(@type)} class="size-5" />
      <span>{render_slot(@inner_block)}</span>
    </div>
    """
  end

  defp alert_class(:info), do: "alert-info"
  defp alert_class(:warning), do: "alert-warning"
  defp alert_class(:success), do: "alert-success"
  defp alert_class(:error), do: "alert-error"

  defp alert_icon(:info), do: "hero-information-circle"
  defp alert_icon(:warning), do: "hero-exclamation-triangle"
  defp alert_icon(:success), do: "hero-check-circle"
  defp alert_icon(:error), do: "hero-x-circle"

  @doc """
  Renders a placeholder card for topics not yet written.

  ## Examples

      <.coming_soon title="Theming" />
  """
  attr :title, :string, required: true

  def coming_soon(assigns) do
    ~H"""
    <div class="not-prose">
      <div class="card bg-base-200/50 border border-base-300">
        <div class="card-body items-center text-center py-16">
          <.icon name="hero-document-plus" class="size-12 text-base-content/30 mb-4" />
          <h2 class="card-title text-base-content/60">Under Construction</h2>
          <p class="text-base-content/40 max-w-md">
            Documentation for <strong>{@title}</strong> is being written.
            Check back soon or explore the other sections.
          </p>
        </div>
      </div>
    </div>
    """
  end
end
