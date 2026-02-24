defmodule FlotasWeb.Docs.Installation do
  @moduledoc false

  use Phoenix.Component

  import FlotasWeb.DocsComponents

  @deps_code """
  defp deps do
    [
      {:live_flow, "~> 0.2"}
    ]
  end
  """

  @css_import ~S"""
  @import "../../deps/live_flow/assets/css/live_flow.css";
  """

  @js_hook ~S"""
  import { FlowHook } from "../../deps/live_flow/assets/js/live_flow";

  let liveSocket = new LiveSocket("/live", Socket, {
    hooks: { FlowHook }
  })
  """

  @theme_plugin ~S"""
  @plugin "../../deps/live_flow/assets/js/live_flow/liveflow-theme.js";
  """

  attr :id, :string, default: "installation"

  def render(assigns) do
    assigns =
      assign(assigns,
        deps_code: @deps_code,
        css_import: @css_import,
        js_hook: @js_hook,
        theme_plugin: @theme_plugin
      )

    ~H"""
    <div class="prose prose-sm sm:prose max-w-none">
      <.section_header
        icon="hero-arrow-down-tray"
        title="Installation"
        subtitle="Add LiveFlow to your Phoenix project"
      />

      <h2>1. Add the dependency</h2>
      <p>Add <code>live_flow</code> to your list of dependencies in <code>mix.exs</code>:</p>

      <.code_block language="elixir" code={@deps_code} />

      <h2>2. Fetch dependencies</h2>
      <.code_block language="bash" code="mix deps.get" />

      <h2>3. Import CSS</h2>
      <p>Import the LiveFlow styles in your <code>assets/css/app.css</code>:</p>

      <.code_block language="css" code={@css_import} />

      <h2>4. Import JS Hook</h2>
      <p>Add the LiveFlow hook to your LiveSocket configuration in <code>assets/js/app.js</code>:</p>

      <.code_block language="javascript" code={@js_hook} />

      <h2>5. Optional: Theming Plugin</h2>
      <p>If you want to use LiveFlow's built-in themes with Tailwind CSS v4:</p>

      <.code_block language="css" code={@theme_plugin} />

      <.callout type={:success}>
        You're all set! Continue to <strong>Basic Usage</strong> to create your first flow diagram.
      </.callout>
    </div>
    """
  end
end
