import {mountSurfaceScatterS1} from "./surface-scatter-inspector-s1.mjs";
import {mountMaterialInspectorM2} from "./material-inspector-m2.mjs";
import { mountMobileWorkspaceUi4, CommandPalette, FloatingPanelManager, SelectionMarquee, UiActionRegistry, UiRefreshCoordinator, WorkspaceShell, attachFormFieldHints, attachScrubbableFields, composeToolbar, createCommandPaletteEntries, createResourcePaletteEntries, formatConsoleEntry, formatRuntimeCommandForConsole } from "../../../packages/ui-widgets/src/index.js?build=20260818-0054mx";
import {
  BrowserAssetFileGateway,
  BrowserProjectFileGateway
} from "../../../packages/platform-web/src/index.js?build=20261203-p1c2-storage-r1";
import {
  normalizeGameDirectionalInput
} from "../../../packages/game-runtime/src/index.js?build=20260818-0054my";

export function bindWebInterface({
  runtime,
  web,
  buildInfo,
  uiConfiguration,
  pwaInstallController = null,
  documentRoot = document
}) {
  const $ = id => documentRoot.getElementById(id);
  const {
    region,
    sandbox,
    editor,
    renderer,
    outline,
    modules,
    devConsole,
    procedureCatalog,
    procedureCatalogEditor,
    objectInspector,
    meshEditPanel,
    editHud,
    experimentPanel,
    experimentRegistry,
    viewerRenderPanel,
    sandboxRecovery,
    viewerCoordinator,
    viewerDirectory,
    projectLaunch,
    connectUiDiagnostics
  } = web;

  const diagnostics = {
    build: buildInfo.build,
    version: buildInfo.version,
    channel: buildInfo.channel,
    location: location.href,
    userAgent: navigator.userAgent
  };
  const browserWindow = documentRoot.defaultView ?? window;
  const runtimeProfile = new URL(browserWindow.location.href).searchParams.get("profile") === "runtime";
  const projectFiles = new BrowserProjectFileGateway({
    windowRef: browserWindow,
    documentRef: documentRoot
  });
  const projectWindowFiles = new BrowserProjectFileGateway({
    windowRef: browserWindow,
    documentRef: documentRoot
  });
  const procedureFiles = new BrowserProjectFileGateway({
    windowRef: browserWindow,
    documentRef: documentRoot,
    fileType: {
      description: "Biblioteca de procedimentos Spatial Seed",
      accept: {
        "application/json": [".ssproc.json", ".json"]
      }
    }
  });
  const stlFiles = new BrowserAssetFileGateway({
    windowRef: browserWindow,
    documentRef: documentRoot,
    fileType: {
      description: "Malha STL",
      accept: {
        "model/stl": [".stl"]
      }
    }
  });
  const characterFiles = new BrowserAssetFileGateway({
    windowRef: browserWindow,
    documentRef: documentRoot,
    fileType: {
      description: "Personagem animado GLB/glTF",
      accept: {
        "model/gltf-binary": [".glb"],
        "model/gltf+json": [".gltf"]
      }
    }
  });
  const refreshProjectFileCapabilities = () => {
    browserWindow.__SPATIAL_SEED_FILE_INTEROP__ =
      projectFiles.capabilities();
  };
  refreshProjectFileCapabilities();
  const recoveryDialog = $("recovery-dialog");
  const viewerSessionDialog = $("viewer-session-dialog");
  let resolveRecoveryReady = null;
  const recoveryDecision = new Promise(resolve => {
    resolveRecoveryReady = resolve;
  });

  const consoleLines = [];
  const consoleInputHistory = [];
  let consoleHistoryIndex = 0;
  let lastConsoleText = "";
  let statusTimer = null;
  let workspaceShell = null;
  let lastViewerOutcome = null;
  let latestSelection = runtime.query("selection.snapshot");
  let latestEditor = runtime.query("editor.snapshot");
  let latestMeshEdit = runtime.query("mesh.edit.status");
  let latestGame = runtime.query("game.status");
  let latestGamePresentation = runtime.query("game.presentation.status");
  let latestViewerInstances = runtime.query(
    "viewer.instances.status"
  );
  let latestViewerRole = latestViewerInstances.role;
  let latestSandboxId = latestViewerInstances.sandboxId;
  let pendingProjectWindowLaunch = null;
  if (browserWindow.location) {
    const cleanLaunchUrl = new URL(browserWindow.location.href);
    if (cleanLaunchUrl.searchParams.has("project")) {
      cleanLaunchUrl.searchParams.delete("project");
      cleanLaunchUrl.searchParams.delete("launch");
      if (latestViewerRole === "authority") {
        cleanLaunchUrl.searchParams.delete("viewer");
      }
      browserWindow.history.replaceState(
        browserWindow.history.state,
        "",
        cleanLaunchUrl
      );
    }
  }
  const toolbarBinding = composeToolbar({
    root: documentRoot,
    configuration: uiConfiguration?.toolbar
  });
  const installButton = $("pwa-install");
  const installLabels = {
    available: "Instalar aplicativo",
    installing: "Finalizando instalação…",
    installed: "Aplicativo instalado",
    manual: "Como instalar"
  };
  const refreshInstallButton = state => {
    const mode = state?.mode ?? "manual";
    installButton.textContent = installLabels[mode] ?? installLabels.manual;
    installButton.disabled = mode === "installing" || mode === "installed";
    installButton.dataset.installMode = mode;
  };
  const unsubscribeInstall = pwaInstallController?.subscribe(
    refreshInstallButton
  ) ?? (() => {});
  refreshInstallButton(pwaInstallController?.snapshot());
  const sceneExit = uiConfiguration?.presentation?.sceneExit ?? {
    corner: "top-left",
    size: 64
  };
  $("scene-exit-hotspot").dataset.corner = sceneExit.corner;
  $("scene-exit-hotspot").style.setProperty(
    "--ss-scene-exit-size",
    `${sceneExit.size}px`
  );
  const sceneHelpDialog = $("scene-help-dialog");
  const sceneHelpSuppress = $("scene-help-suppress");
  const sceneHelpStorageKey = sceneExit.helpStorageKey;
  const cornerLabels = {
    "top-left":"superior esquerdo",
    "top-right":"superior direito",
    "bottom-left":"inferior esquerdo",
    "bottom-right":"inferior direito"
  };
  $("scene-help-message").textContent =
    `Para restaurar a interface, toque no canto ${
      cornerLabels[sceneExit.corner]
    } da cena.`;
  const isSceneHelpSuppressed = () => {
    try {
      return localStorage.getItem(sceneHelpStorageKey) === "suppressed";
    } catch {
      return false;
    }
  };
  const showSceneHelp = ({ manual = false } = {}) => {
    const suppressed = isSceneHelpSuppressed();
    if (suppressed && !manual) return false;
    sceneHelpSuppress.checked = suppressed;
    if (typeof sceneHelpDialog.showModal === "function") {
      if (!sceneHelpDialog.open) sceneHelpDialog.showModal();
    } else {
      sceneHelpDialog.setAttribute("open", "");
    }
    return true;
  };
  sceneHelpDialog.addEventListener("close", () => {
    try {
      if (sceneHelpSuppress.checked) {
        localStorage.setItem(sceneHelpStorageKey, "suppressed");
      } else {
        localStorage.removeItem(sceneHelpStorageKey);
      }
    } catch {}
  });
  sceneHelpDialog.addEventListener("cancel", event => {
    event.preventDefault();
    sceneHelpDialog.close();
    if (sceneOnly) setSceneOnly(false);
  });
  const panelManager = new FloatingPanelManager({
    root: documentRoot,
    storageKey: uiConfiguration?.panels?.storageKey
  });
  for (const selector of [
    "#selection-panel",
    "#outline",
    "#review-panel",
    "#diagnostic-panel",
    "#camera-panel",
    "#viewer-render-panel",
    "#developer-panel",
    "#console-panel",
    "#procedure-editor-panel",
    "#inspector-panel",
    "#mesh-edit-panel",
    "#geometry-create-panel",
    "#experiment-panel",
    "#animation-panel"
  ]) {
    panelManager.register(selector, {
      defaultLayout: uiConfiguration?.panels?.items?.[
        selector.replace(/^#/, "")
      ]
    });
  }
  const uiActions = new UiActionRegistry({
    root: documentRoot,
    configuration: uiConfiguration?.shortcuts
  });
  attachScrubbableFields(documentRoot);
  const disposeFormFieldHints = attachFormFieldHints(documentRoot);
  const marquee = new SelectionMarquee({
    canvas: $("world"),
    element: $("selection-marquee"),
    navigation: renderer,
    onComplete: gesture => execute("selection.gesture.apply", {
      ...gesture,
      operation: latestEditor.selectionOperation
    })
  });

  function showError(error, { fatal = false } = {}) {
    console.error(error);
    const persistent = fatal || error?.fatal === true ||
      error?.severity === "fatal";
    if (persistent) {
      $("error-box").hidden = false;
      $("error-box").textContent = error?.stack || String(error);
      $("status").textContent = "Falha fatal";
      return;
    }
    $("error-box").hidden = true;
    $("error-box").textContent = "";
    showNotice(error?.message || String(error), 5000);
  }

  function refreshUiNow() {
    const status = runtime.query("runtime.status");

    if (!$("outline").hidden) {
      const state = runtime.query("world.snapshot");
      outline.update(region, sandbox, modules.describe(), state);
    }

    $("undo").disabled = latestMeshEdit.active || !status.canUndo;
    $("redo").disabled = latestMeshEdit.active || !status.canRedo;
    $("review").disabled = !status.dirty;
    const replica = latestViewerInstances.role === "replica";
    $("project-open").disabled = replica;
    $("project-new").disabled = replica;
    $("confirm-proposal").disabled = replica;
    $("viewer-new").disabled = !latestViewerInstances.available;
    const selectionActions=runtime.query("selection.actions.describe");
    $("group-selection").disabled=latestMeshEdit.active||!selectionActions.canGroup;
    $("ungroup-selection").disabled=latestMeshEdit.active||!selectionActions.canUngroup;
    $("duplicate-selection").disabled=latestMeshEdit.active||latestSelection.members.length===0;
    $("repeat-duplicate").disabled=latestMeshEdit.active;
    $("delete-selection").disabled=latestMeshEdit.active||latestSelection.members.length===0;
    $("inspector").disabled=latestMeshEdit.active||latestSelection.members.length===0;
    $("geometry-create").disabled=latestMeshEdit.active;
    $("game-mode").disabled = latestGame.state !== "running" &&
      latestSelection.members.length === 0;
    $("game-mode").dataset.active =
      latestGame.state === "running" ? "true" : "false";
    $("game-mode").textContent = latestGame.state === "running"
      ? "■ Sair do jogo"
      : "▶ Jogar";
    $("pivot-policy").disabled=latestMeshEdit.active;
    $("edit-pivot").disabled=latestMeshEdit.active||latestSelection.members.length===0;
    const count=latestSelection?.members?.length??0,active=latestSelection?.activeMember?.objectId??"∅",mode=latestEditor?.tool?.mode??"select",operation=latestEditor?.selectionOperation??"replace";
    const viewerRole = replica ? "viewer réplica" : "viewer autoritativo";
    $("status").textContent = `${count} selecionado${count === 1 ? "" : "s"} · ${status.dirty ? "Alterações locais" : "Sem alterações locais"}`;
    $("status").title = `${active} · ${mode} · ${operation} · ${viewerRole}`;
    workspaceShell?.update({ selection: latestSelection, editor: latestEditor,
      mesh: latestMeshEdit, frame: renderer.transform.space, dirty: status.dirty });
  }

  const scheduleUiFrame = callback =>
    typeof browserWindow.requestAnimationFrame === "function"
      ? browserWindow.requestAnimationFrame(callback)
      : browserWindow.setTimeout(callback, 0);
  const cancelUiFrame = handle =>
    typeof browserWindow.cancelAnimationFrame === "function"
      ? browserWindow.cancelAnimationFrame(handle)
      : browserWindow.clearTimeout(handle);
  const uiRefresh = new UiRefreshCoordinator({
    refresh: refreshUiNow,
    schedule: scheduleUiFrame,
    cancel: cancelUiFrame
  });
  const disconnectUiDiagnostics = connectUiDiagnostics(() => ({
    connected: true,
    profile: runtime.query("runtime.profile").id,
    refresh: uiRefresh.snapshot(),
    inspector: objectInspector.diagnostics(),
    actions: uiActions.describe(),
    outlineVisible: !$("outline").hidden
  }));

  function showNotice(message, duration = 2200) {
    clearTimeout(statusTimer);
    $("status").textContent = message;
    statusTimer = setTimeout(
      () => uiRefresh.request("notice-expired"),
      duration
    );
  }

  function execute(id, args = {}) {
    try {
      const result = runtime.execute(id, args);
      $("error-box").hidden = true;
      $("error-box").textContent = "";

      const notices = {
        "selection-empty": "Selecione ao menos um objeto.",
        "no-repeat-history":
          "Ainda não há uma duplicação transformada para repetir.",
        "stale-repeat-history":
          "O histórico de repetição ficou inválido e foi limpo."
      };

      if (result?.reason && notices[result.reason]) {
        showNotice(notices[result.reason]);
      }

      return result;
    } catch (error) {
      if (/seleção está vazia/i.test(error?.message ?? "")) {
        showNotice("Selecione ao menos um objeto.");
        return { changed: false, reason: "selection-empty" };
      }

      showError(error);
      return { changed: false, reason: "recoverable-error" };
    }
  }

  const registerRuntimeAction = (id, command = id, args = value => value) => {
    uiActions.register(id, value => execute(command, args(value)), {
      metadata: { command }
    });
  };
  for (const mode of ["navigate", "select", "translate", "rotate", "scale"]) {
    registerRuntimeAction(
      `tool.${mode}`,
      "tool.set",
      () => ({ mode })
    );
  }
  registerRuntimeAction("history.undo");
  registerRuntimeAction("history.redo");
  registerRuntimeAction("selection.multi.toggle");
  registerRuntimeAction("selection.clear");
  registerRuntimeAction("selection.area.toggle");
  for (const mode of ["rectangle", "brush", "lasso", "eraser"]) {
    registerRuntimeAction(
      `selection.gesture.${mode}`,
      "selection.gesture.set",
      () => ({ mode, toggle: true })
    );
  }
  registerRuntimeAction("selection.duplicate");
  registerRuntimeAction("selection.group");
  registerRuntimeAction("selection.ungroup");
  registerRuntimeAction("selection.instances.fuse");
  registerRuntimeAction("selection.strokes.fuse");
  registerRuntimeAction("selection.repeat");
  registerRuntimeAction("selection.delete");
  registerRuntimeAction("pivot.edit.toggle");
  uiActions.register("space.toggle", () => {
    const result = execute("space.toggle");
    if (result?.space) {
      $("space").textContent = result.space === "world" ? "Mundo" : "Local";
    }
    return result;
  }, { metadata: { command: "space.toggle" } });
  for (const operation of ["replace", "add", "remove", "toggle"]) {
    registerRuntimeAction(
      `selection.operation.${operation}`,
      "selection.operation.set",
      () => ({ operation })
    );
  }
  uiActions
    .register("game.toggle", () => {
      if (latestGame.state === "running") {
        return execute("game.stop", { reason: "user" });
      }
      if (sceneOnly) setSceneOnly(false);
      return execute("game.start");
    })
    .register("scene.toggle", () => setSceneOnly(!sceneOnly))
    .register("viewport.fullscreen", () => toggleViewportFullscreen())
    .register("viewer.instance.open", ({ sandboxId } = {}) => {
      const result = execute("viewer.instance.open", {
        href: browserWindow.location.href,
        sandboxId: sandboxId ?? latestSandboxId
      });
      if (!result?.url) return result;
      browserWindow.open(result.url, "_blank", "noopener");
      showNotice("Novo viewer solicitado para o projeto escolhido.");
      return result;
    })
    .register("viewer.instance.choose", () => {
      const directory = runtime.query("viewer.sessions.status");
      const sessions = directory.sessions ?? [];
      renderViewerSessions(sessions);
      if (typeof viewerSessionDialog.showModal === "function") {
        viewerSessionDialog.showModal();
      } else {
        viewerSessionDialog.setAttribute("open", "");
      }
      return directory;
    })
    .register("panel.animation.toggle", () => {
      const panel = $("animation-panel");
      return panel.hidden
        ? panelManager.show(panel)
        : panelManager.hide(panel);
    });

  let commandPalette = null;
  let resourcePalette = null;
  uiActions.register(
    "command.palette.toggle",
    () => commandPalette?.toggle(),
    {
      label: "Buscar comandos",
      metadata: {
        category: "interface",
        allowInTextEditing: true
      }
    }
  );
  uiActions.register(
    "resource.palette.toggle",
    () => resourcePalette?.toggle(),
    {
      label: "Buscar recursos",
      metadata: {
        category: "interface",
        allowInTextEditing: true
      }
    }
  );
  commandPalette = new CommandPalette({
    dialog: $("command-palette-dialog"),
    input: $("command-palette-input"),
    list: $("command-palette-list"),
    empty: $("command-palette-empty"),
    entries: () => createCommandPaletteEntries({
      uiActions: uiActions.describe(),
      runtimeCommands: runtime.capabilities().commands
    }).filter(entry => entry.id !== "command.palette.toggle"),
    onSelect: entry => {
      if (entry.kind === "action") {
        return uiActions.execute(entry.id, {}, "palette");
      }
      const input = $("console-input");
      input.value = formatRuntimeCommandForConsole(entry.command);
      panelManager.show("#console-panel");
      input.focus();
      input.setSelectionRange?.(input.value.length, input.value.length);
      showNotice(`Comando ${entry.command} aberto no console.`);
      return input.value;
    },
    onError: showError
  });
  resourcePalette = new CommandPalette({
    dialog: $("resource-palette-dialog"),
    input: $("resource-palette-input"),
    list: $("resource-palette-list"),
    empty: $("resource-palette-empty"),
    entries: query => createResourcePaletteEntries(
      runtime.query("resource.search", { query, limit: 80 })
    ),
    rankEntries: entries => entries,
    onSelect: entry => {
      const resource = entry.metadata;
      if (resource.ownerObjectId) {
        const result = execute("selection.select-object", {
          id: resource.ownerObjectId
        });
        showNotice(`Selecionado: ${resource.label}.`);
        return result;
      }
      const input = $("console-input");
      input.value = `resource search id:${resource.id}`;
      panelManager.show("#console-panel");
      input.focus();
      input.setSelectionRange?.(input.value.length, input.value.length);
      showNotice(`Recurso ${resource.id} aberto no console.`);
      return input.value;
    },
    onError: showError
  });

  function appendConsole(entry) {
    const line = {
      time: new Date().toLocaleTimeString(),
      ...entry
    };

    consoleLines.push(line);

    if (consoleLines.length > 100) {
      consoleLines.splice(0, consoleLines.length - 100);
    }

    const output = $("console-output");
    const compactOutput = $("status-console-output");

    if (compactOutput) {
      compactOutput.textContent = formatConsoleEntry(entry);
      compactOutput.dataset.error = entry.error == null ? "false" : "true";
      compactOutput.title = entry.input ?? entry.type ?? "Resultado";
    }

    if (!output) return;

    output.value = consoleLines
      .map(item =>
        `[${item.time}] ${item.input ?? item.type}\n` +
        `${JSON.stringify(item.result ?? item.error, null, 2)}`
      )
      .join("\n\n");

    lastConsoleText = consoleLines.length
      ? `[${consoleLines.at(-1).time}] ` +
        `${consoleLines.at(-1).input ?? consoleLines.at(-1).type}\n` +
        `${JSON.stringify(
          consoleLines.at(-1).result ??
          consoleLines.at(-1).error,
          null,
          2
        )}`
      : "";

    output.scrollTop = output.scrollHeight;
  }

  devConsole.onOutput = appendConsole;

  function refreshDeveloperPanel() {
    if ($("developer-panel").hidden) return;

    const state = runtime.query("developer.state");

    $("developer-live").innerHTML = Object.entries(state)
      .map(([name, value]) =>
        `<div class="dev-card"><strong>${name}</strong>\n` +
        `${escapeHtml(JSON.stringify(value, null, 2))}</div>`
      )
      .join("");
  }

  const developerTimer = setInterval(
    refreshDeveloperPanel,
    400
  );

  const unsubscribeWorld = runtime.subscribe(
    "world.changed",
    payload => {
      uiRefresh.request("world.changed");
      const cameraAffected = (payload?.changes ?? []).some(change =>
        change?.object?.kind === "camera" ||
        change?.previousObject?.kind === "camera" ||
        ["sandbox-discard", "sandbox-rebased", "sandbox-replaced"]
          .includes(change?.type)
      );
      if (
        cameraAffected &&
        !$("camera-panel").hidden &&
        !$("camera-panel").contains(documentRoot.activeElement)
      ) {
        refreshCameraPanel();
      }
    }
  );

  const unsubscribeSelection = runtime.subscribe(
    "selection.changed",
    snapshot => {
      latestSelection=snapshot;
      const active = snapshot.activeMember?.objectId;
      $("selection-summary").textContent=`${snapshot.members.length} selecionado${snapshot.members.length===1?"":"s"}`;

      $("selection-content").textContent =
        snapshot.members.length
          ? snapshot.members.length <= 20
            ? snapshot.members
                .map(member =>
                  member.objectId === active
                    ? `${member.objectId} (ativo)`
                    : member.objectId
                )
                .join(", ")
            : `${snapshot.members.length} objetos · ativo ${active}`
          : "∅";

      const empty = snapshot.members.length === 0;

      $("clear-selection").disabled = empty;
      $("edit-pivot").disabled = empty;
      $("duplicate-selection").disabled = latestMeshEdit.active || empty;
      $("delete-selection").disabled = latestMeshEdit.active || empty;
      $("inspector").disabled = latestMeshEdit.active || empty;
      if (
        !$("camera-panel").hidden &&
        !$("camera-panel").contains(documentRoot.activeElement)
      ) {
        refreshCameraObjects();
      }
      if (!$("mesh-edit-panel").hidden) meshEditPanel.refresh();
      uiRefresh.request("selection.changed");
    }
  );

  const unsubscribeGame = runtime.subscribe(
    "game.changed",
    ({ snapshot } = {}) => {
      if (!snapshot) return;
      latestGame = snapshot;
      try {
        latestGamePresentation = runtime.query("game.presentation.status");
      } catch {}
      setGamePresentation(snapshot);
      renderGamePlayerPresentation(latestGamePresentation);
      uiRefresh.request("game.changed");
    }
  );

  const unsubscribeGamePresentation = runtime.subscribe(
    "game.presentation.changed",
    ({ snapshot } = {}) => {
      if (!snapshot) return;
      latestGamePresentation = snapshot;
      renderGamePlayerPresentation(snapshot);
    }
  );

  const unsubscribeMeshEdit = runtime.subscribe(
    "mesh.edit.changed",
    snapshot => {
      latestMeshEdit = snapshot;
      $("space").textContent = snapshot.active
        ? snapshot.frameMode === "viewer"
          ? "Viewer"
          : snapshot.frameMode === "local"
            ? "Objeto"
            : "Mundo"
        : renderer.transform.space === "local" ? "Local" : "Mundo";
      marquee.setEnabled(
        latestEditor.tool.mode === "select" && latestEditor.areaSelection
      );
      uiRefresh.request("mesh.edit.changed");
    }
  );
  const renderMeasurement = snapshot => {
    const output = $("measurement-readout");
    const active = Boolean(snapshot?.active);
    output.hidden = !active;
    if (!active) {
      output.textContent = "";
      return;
    }
    const label = snapshot.mode === "protractor"
      ? "Transferidor"
      : "Régua";
    const instruction = snapshot.mode === "protractor"
      ? "marque centro e dois raios"
      : "arraste entre dois pontos";
    output.textContent = snapshot.readout
      ? `${label}: ${snapshot.readout}`
      : `${label}: ${instruction}`;
  };
  const unsubscribeMeasurement = runtime.subscribe(
    "measurement.changed",
    renderMeasurement
  );
  renderMeasurement(runtime.query("measurement.status"));

  const unsubscribeEditor = runtime.subscribe(
    "editor.changed",
    snapshot => {
      latestEditor=snapshot;
      $("multi-select").textContent = snapshot.multiSelect
        ? "Seleção: múltipla"
        : "Seleção: única";

      $("edit-pivot").textContent = snapshot.pivot.editing
        ? "Concluir pivô"
        : "Editar pivô";

      $("pivot-policy").value = snapshot.pivot.policy;

      documentRoot.querySelectorAll("[data-tool-mode]").forEach(button=>{button.dataset.active=button.dataset.toolMode===snapshot.tool.mode?"true":"false"});
      documentRoot.querySelectorAll("[data-selection-op]").forEach(button=>{button.dataset.active=button.dataset.selectionOp===snapshot.selectionOperation?"true":"false"});
      $("area-selection").dataset.active=snapshot.areaSelection?"true":"false";
      documentRoot.querySelectorAll("[data-selection-gesture]").forEach(
        button => {
          button.dataset.active =
            snapshot.areaSelection &&
            button.dataset.selectionGesture === snapshot.selectionGestureMode
              ? "true"
              : "false";
        }
      );
      marquee.setMode(snapshot.selectionGestureMode, {
        radiusPixels: snapshot.selectionBrushRadius
      });
      marquee.setEnabled(snapshot.tool.mode==="select"&&snapshot.areaSelection);
      uiRefresh.request("editor.changed");

      $("pivot-content").textContent =
        snapshot.pivot.policy === "custom"
          ? `Pivô personalizado: ${
              snapshot.pivot.customPosition
                .map(value => value.toFixed(2))
                .join(", ")
            }`
          : `Pivô: ${snapshot.pivot.policy}`;
    }
  );

  documentRoot.querySelectorAll("[data-tool-mode]").forEach(button =>
    uiActions.bindControl(button, `tool.${button.dataset.toolMode}`)
  );
  uiActions.bindControl($("command-palette"), "command.palette.toggle");
  uiActions.bindControl($("resource-search"), "resource.palette.toggle");
  documentRoot.querySelectorAll("[data-selection-op]").forEach(button =>
    uiActions.bindControl(
      button,
      `selection.operation.${button.dataset.selectionOp}`
    )
  );
  documentRoot.querySelectorAll("[data-selection-gesture]").forEach(button =>
    uiActions.bindControl(
      button,
      `selection.gesture.${button.dataset.selectionGesture}`
    )
  );
  uiActions.bindControl($("space"), "space.toggle");
  uiActions.bindControl($("multi-select"), "selection.multi.toggle");
  uiActions.bindControl($("clear-selection"), "selection.clear");

  $("pivot-policy").addEventListener("change", event =>
    execute("pivot.policy", { policy: event.target.value })
  );

  uiActions.bindControl($("edit-pivot"), "pivot.edit.toggle");

  $("add-box").addEventListener(
    "click",
    () => execute("object.create.box")
  );

  uiActions.bindControl($("undo"), "history.undo");
  uiActions.bindControl($("redo"), "history.redo");

  $("structure").addEventListener("click", () => {
    if ($("outline").hidden) {
      panelManager.show("#outline");
      uiRefresh.request("outline.opened");
    } else {
      panelManager.hide("#outline");
    }
  });

  $("close-outline").addEventListener(
    "click",
    () => panelManager.hide("#outline")
  );

  const cameraVector = (prefix, values) => {
    ["x", "y", "z"].forEach((axis, index) => {
      $(`camera-${prefix}-${axis}`).value = String(values[index]);
    });
  };
  const readCameraVector = prefix =>
    ["x", "y", "z"].map(axis =>
      $(`camera-${prefix}-${axis}`).value
    );
  const refreshCameraPanel = () => {
    const camera = runtime.query("viewer.camera.snapshot");
    cameraVector("position", camera.position);
    cameraVector("target", camera.target);
    $("camera-fov").value = String(camera.fov);
    $("camera-near").value = String(camera.near);
    $("camera-far").value = String(camera.far);
    $("camera-orbit-distance").placeholder =
      String(Number(camera.focusDistance.toFixed(6)));
    $("camera-summary").textContent =
      `quaternion [${camera.quaternion
        .map(value => Number(value.toFixed(6)))
        .join(", ")}] · foco ${Number(camera.focusDistance.toFixed(6))}`;
    refreshCameraObjects();
    return camera;
  };
  const selectedCameraObjectId = () =>
    $("camera-object-select").value || null;
  const refreshCameraObjects = () => {
    const snapshot = runtime.query("camera.objects.list");
    const selection = runtime.query("selection.snapshot");
    const selectedObjectId =
      selection.activeMember?.objectId ?? null;
    const select = $("camera-object-select");
    const previous = select.value;
    select.replaceChildren();
    for (const camera of snapshot.cameras) {
      const option = documentRoot.createElement("option");
      option.value = camera.id;
      option.textContent = [
        camera.name,
        camera.id === selectedObjectId ? "selecionada" : null,
        camera.active ? "ativa" : null,
        camera.default ? "padrão" : null
      ].filter(Boolean).join(" · ");
      select.append(option);
    }
    if (snapshot.cameras.some(camera => camera.id === previous)) {
      select.value = previous;
    } else if (snapshot.activeCameraId) {
      select.value = snapshot.activeCameraId;
    } else if (snapshot.defaultCameraId) {
      select.value = snapshot.defaultCameraId;
    }
    const selected = snapshot.cameras.find(
      camera => camera.id === select.value
    );
    $("camera-object-summary").textContent = selected
      ? `${snapshot.cameras.length} câmera(s) · id ${selected.id} · ` +
        `${selected.camera.fov}° · ${selected.camera.near}–${selected.camera.far}`
      : "Nenhuma câmera persistente.";
    for (const id of [
      "camera-object-activate",
      "camera-object-select-button",
      "camera-object-capture",
      "camera-object-default"
    ]) {
      $(id).disabled = !selected;
    }
    $("camera-object-default-clear").disabled =
      !snapshot.defaultCameraId;
    $("camera-object-deactivate").disabled =
      !snapshot.activeCameraId;
    const helperState = runtime.query("viewer.camera.helpers");
    $("camera-helper-policy").value = helperState.helperPolicy;
    const active = snapshot.cameras.find(
      camera => camera.id === snapshot.activeCameraId
    );
    $("active-camera-indicator").textContent = active
      ? `Vista: ${active.name} · ${active.id}`
      : "Vista: navegação livre";
    $("active-camera-indicator").dataset.cameraActive =
      active ? "true" : "false";
    return snapshot;
  };

  $("camera-settings").addEventListener("click", () => {
    refreshCameraPanel();
    panelManager.show("#camera-panel");
  });

  $("close-camera").addEventListener(
    "click",
    () => panelManager.hide("#camera-panel")
  );

  $("viewer-render-settings").addEventListener("click", () => {
    viewerRenderPanel.refresh();
    panelManager.show("#viewer-render-panel");
  });

  $("close-viewer-render").addEventListener(
    "click",
    () => panelManager.hide("#viewer-render-panel")
  );

  $("camera-projection-apply").addEventListener("click", () => {
    const result = execute("viewer.camera.projection.set", {
      fov: $("camera-fov").value,
      near: $("camera-near").value,
      far: $("camera-far").value
    });
    if (!result || result.reason) return;
    refreshCameraPanel();
    showNotice(
      `Projeção: ${result.fov}° · ${result.near} – ${result.far}`
    );
  });

  $("camera-view-apply").addEventListener("click", () => {
    const result = execute("viewer.camera.look-at", {
      position: readCameraVector("position"),
      target: readCameraVector("target"),
      fov: $("camera-fov").value,
      near: $("camera-near").value,
      far: $("camera-far").value
    });
    if (!result || result.reason) return;
    refreshCameraPanel();
    showNotice("Vista da câmera aplicada.");
  });

  $("camera-orbit-apply").addEventListener("click", () => {
    const distance = $("camera-orbit-distance").value.trim();
    const result = execute("viewer.camera.orbit", {
      yawDegrees: $("camera-orbit-yaw").value,
      pitchDegrees: $("camera-orbit-pitch").value,
      ...(distance ? { distance } : {})
    });
    if (!result || result.reason) return;
    refreshCameraPanel();
    showNotice("Órbita da câmera aplicada.");
  });

  $("camera-frame-selection").addEventListener("click", () => {
    const result = execute("viewer.camera.frame-selection");
    if (!result || result.reason) return;
    refreshCameraPanel();
    showNotice("Seleção enquadrada.");
  });

  $("camera-reset").addEventListener("click", () => {
    const result = execute("viewer.camera.reset");
    if (!result || result.reason) return;
    refreshCameraPanel();
    showNotice("Vista inicial restaurada.");
  });

  $("camera-object-create").addEventListener("click", () => {
    const snapshot = runtime.query("camera.objects.list");
    const name = browserWindow.prompt(
      "Nome da câmera persistente:",
      `Câmera ${snapshot.cameras.length + 1}`
    );
    if (name === null) return;
    const result = execute("camera.object.create", {
      name: name.trim() || null,
      camera: runtime.query("viewer.camera.snapshot"),
      activate: true
    });
    if (!result?.changed) return;
    refreshCameraPanel();
    $("camera-object-select").value = result.id;
    showNotice(result.activationPending
      ? "Câmera enviada à autoridade; ativação aguardando confirmação."
      : "Câmera persistente criada e ativada.");
  });

  $("camera-object-activate").addEventListener("click", () => {
    const id = selectedCameraObjectId();
    if (!id) return;
    execute("viewer.camera.object.activate", { id });
    refreshCameraPanel();
    showNotice("Câmera ativada somente neste viewer.");
  });

  $("camera-object-select-button").addEventListener("click", () => {
    const id = selectedCameraObjectId();
    if (!id) return;
    execute("selection.select-object", { id });
    refreshCameraObjects();
    showNotice("Objeto câmera selecionado no editor.");
  });

  $("camera-object-capture").addEventListener("click", () => {
    const id = selectedCameraObjectId();
    if (!id) return;
    const result = execute("camera.object.capture-viewer", { id });
    if (!result?.changed) return;
    refreshCameraPanel();
    showNotice("Câmera persistente atualizada pela vista atual.");
  });

  $("camera-object-default").addEventListener("click", () => {
    const id = selectedCameraObjectId();
    if (!id) return;
    execute("camera.object.default.set", { id });
    refreshCameraObjects();
    showNotice("Câmera padrão do documento atualizada.");
  });

  $("camera-object-default-clear").addEventListener("click", () => {
    execute("camera.object.default.set", { id: null });
    refreshCameraObjects();
    showNotice("O documento não possui câmera padrão.");
  });

  $("camera-object-deactivate").addEventListener("click", () => {
    execute("viewer.camera.object.deactivate");
    refreshCameraObjects();
    showNotice("Navegação livre neste viewer.");
  });

  $("camera-helper-policy").addEventListener("change", event => {
    execute("viewer.camera.helpers.set", {
      helperPolicy: event.currentTarget.value
    });
    refreshCameraObjects();
  });

  const unsubscribeViewer = runtime.subscribe(
    "viewer.changed",
    () => {
      if (
        $("camera-panel").hidden ||
        $("camera-panel").contains(documentRoot.activeElement)
      ) {
        return;
      }
      refreshCameraPanel();
    }
  );
  const unsubscribeCameraObjects = runtime.subscribe(
    "camera.objects.changed",
    () => {
      if (
        !$("camera-panel").hidden &&
        !$("camera-panel").contains(documentRoot.activeElement)
      ) {
        refreshCameraObjects();
        return;
      }
      const snapshot = runtime.query("camera.objects.list");
      const active = snapshot.cameras.find(
        camera => camera.id === snapshot.activeCameraId
      );
      $("active-camera-indicator").textContent = active
        ? `Vista: ${active.name} · ${active.id}`
        : "Vista: navegação livre";
      $("active-camera-indicator").dataset.cameraActive =
        active ? "true" : "false";
    }
  );
  const unsubscribeViewerInstances = runtime.subscribe(
    "viewer.instances.changed",
    snapshot => {
      latestViewerInstances = snapshot;
      if (
        latestViewerRole === "replica" &&
        snapshot.role === "authority"
      ) {
        if (!runtimeProfile) sandboxRecovery.adoptCurrentSession(snapshot.sandboxId);
        showNotice(
          "Este viewer assumiu a autoridade do projeto ativo."
        );
      }
      latestViewerRole = snapshot.role;
      if (snapshot.sandboxId !== latestSandboxId) {
        const url = new URL(browserWindow.location.href);
        url.searchParams.set("sandbox", snapshot.sandboxId);
        if (snapshot.role === "replica") {
          url.searchParams.set("viewer", "join");
        } else {
          url.searchParams.delete("viewer");
        }
        browserWindow.history.replaceState(
          browserWindow.history.state,
          "",
          url
        );
      }
      latestSandboxId = snapshot.sandboxId;
      const outcome = snapshot.lastOutcome;
      if (
        outcome?.requestId &&
        outcome.requestId !== lastViewerOutcome
      ) {
        lastViewerOutcome = outcome.requestId;
        if (outcome.status === "accepted") {
          showNotice(
            `Edição aceita na revisão ${outcome.revision}.`
          );
        } else if (outcome.status === "rejected-stale") {
          showNotice(
            "A edição estava obsoleta e não foi aplicada; " +
            "o viewer foi sincronizado."
          );
        } else if (
          outcome.status === "rejected-error" ||
          outcome.status === "rejected-no-change"
        ) {
          showNotice(
            `Edição rejeitada: ${outcome.error ?? outcome.status}.`
          );
        } else if (
          outcome.status === "rejected-sandbox-replaced"
        ) {
          showNotice(
            "A edição pendente foi cancelada porque o projeto mudou."
          );
        }
      }
      uiRefresh.request("viewer.instances.changed");
    }
  );

  async function saveProjectPayload(project) {
    if (!project?.prepared) return null;
    try {
      // On mobile, choose the download path before invoking any native picker.
      // A rejected picker can consume the user gesture needed by a fallback.
      const nav = browserWindow.navigator;
      const compatibleMobile = nav?.userAgentData?.mobile === true ||
        /Android|iPhone|iPad|iPod/i.test(`${nav?.userAgent ?? ""} ${nav?.userAgentData?.platform ?? ""}`);
      let result = compatibleMobile
        ? { saved: false, fallbackRequired: true, fallbackReason: "mobile-compatible" }
        : await projectFiles.save(project, { saveAs: true });
      if (result.fallbackRequired) {
        if (!["native-unavailable", "mobile-compatible"].includes(result.fallbackReason)) {
          const approved = browserWindow.confirm(
            "O Chrome deste aparelho oferece um seletor nativo, " +
            "mas não permite usá-lo neste contexto. " +
            "Deseja salvar por download compatível?"
          );
          if (!approved) return;
        }
        const requestedName = browserWindow.prompt(
          "Nome do arquivo para salvar:",
          project.filename
        );
        if (requestedName === null) return;
        const trimmedName = requestedName.trim();
        const filename = /\.(?:json|spatialseed)$/i.test(trimmedName)
          ? trimmedName
          : `${trimmedName || project.filename}.spatialseed`;
        result = projectFiles.saveFallback({
          ...project,
          filename
        }, {
          fallbackReason: result.fallbackReason
        });
      }
      if (result.saved) {
        const mode = result.fallbackReason
          ? " · download compatível"
          : "";
        showNotice(`Projeto salvo: ${result.filename}${mode}`);
      }
      return result;
    } catch (error) {
      showError(error);
      return null;
    } finally {
      refreshProjectFileCapabilities();
    }
  }

  $("project-save").addEventListener("click", async () => {
    await saveProjectPayload(execute("project.save"));
  });
  $("project-save-compact").addEventListener("click", async () => {
    try {
      const payload = execute("project.save");
      if (!payload?.prepared) return;
      const result = await projectFiles.saveCompact(payload);
      if (result.saved) showNotice(`Projeto compacto salvo: ${result.filename} · ${result.bytes} bytes`);
    } catch (error) { showError(error); }
  });
  async function importStlFile(file) {
    const opened = await stlFiles.readFile(file);
    const result = execute("mesh.import.stl", {
      data: opened.data,
      filename: opened.filename,
      mergeVertices: true
    });
    if (result?.imported) {
      showNotice(
        `STL importado: ${opened.filename} · ` +
        `${result.triangleCount} triângulos · ${result.vertexCount} vértices`
      );
    }
    return result;
  }

  $("mesh-import-stl").addEventListener("click", async () => {
    if (!stlFiles.capabilities().nativeOpen) {
      $("mesh-stl-file-input").click();
      return;
    }
    try {
      const opened = await stlFiles.open();
      if (opened.opened) {
        const result = execute("mesh.import.stl", {
          data: opened.data,
          filename: opened.filename,
          mergeVertices: true
        });
        if (result?.imported) {
          showNotice(
            `STL importado: ${opened.filename} · ` +
            `${result.triangleCount} triângulos · ${result.vertexCount} vértices`
          );
        }
      } else if (opened.fallbackRequired) {
        $("mesh-stl-file-input").click();
      }
    } catch (error) {
      showError(error);
    }
  });

  $("mesh-stl-file-input").addEventListener("change", async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await importStlFile(file);
    } catch (error) {
      showError(error);
    } finally {
      event.target.value = "";
    }
  });

  $("mesh-export-stl").addEventListener("click", async () => {
    try {
      const payload = execute("mesh.export.stl", { binary: true });
      let result = await stlFiles.save(payload, { saveAs: true });
      if (result.fallbackRequired) {
        result = stlFiles.saveFallback(payload, {
          fallbackReason: result.fallbackReason
        });
      }
      if (result.saved) {
        showNotice(
          `STL exportado: ${result.filename} · ` +
          `${payload.triangleCount} triângulos`
        );
      }
    } catch (error) {
      showError(error);
    }
  });

  const characterVisualPanel = documentRoot.querySelector("[data-character-visual-panel]");
  const characterVisualHome = characterVisualPanel
    ? Object.freeze({
        parent: characterVisualPanel.parentNode,
        nextSibling: characterVisualPanel.nextSibling
      })
    : null;
  const characterVisualControls = {
    source: documentRoot.querySelector("[data-character-visual-source]"),
    preview: documentRoot.querySelector("[data-character-visual-preview]"),
    fit: documentRoot.querySelector("[data-character-visual-fit]"),
    scale: documentRoot.querySelector("[data-character-visual-scale]"),
    up: documentRoot.querySelector("[data-character-visual-up]"),
    forward: documentRoot.querySelector("[data-character-visual-forward]"),
    anchor: documentRoot.querySelector("[data-character-visual-anchor]"),
    hover: documentRoot.querySelector("[data-character-visual-hover]"),
    rx: documentRoot.querySelector("[data-character-visual-rx]"),
    ry: documentRoot.querySelector("[data-character-visual-ry]"),
    rz: documentRoot.querySelector("[data-character-visual-rz]"),
    apply: documentRoot.querySelector("[data-character-visual-apply]"),
    gltf: documentRoot.querySelector("[data-character-visual-gltf]"),
    status: documentRoot.querySelector("[data-character-visual-status]")
  };

  const characterVisualDetails = $("game-character-visual-details");

  function placeCharacterVisualPanel(inGame) {
    if (!characterVisualPanel || !characterVisualHome?.parent) return false;
    if (inGame) {
      if (characterVisualDetails &&
          characterVisualPanel.parentNode !== characterVisualDetails) {
        characterVisualDetails.append(characterVisualPanel);
      }
      if (characterVisualDetails) characterVisualDetails.open = false;
      characterVisualPanel.hidden = false;
      characterVisualPanel.dataset.presentation = "game";
      return true;
    }
    if (characterVisualPanel.parentNode !== characterVisualHome.parent) {
      const next = characterVisualHome.nextSibling;
      if (next?.parentNode === characterVisualHome.parent) {
        characterVisualHome.parent.insertBefore(characterVisualPanel, next);
      } else {
        characterVisualHome.parent.append(characterVisualPanel);
      }
    }
    if (characterVisualDetails) characterVisualDetails.open = false;
    characterVisualPanel.hidden = false;
    delete characterVisualPanel.dataset.presentation;
    return true;
  }

  function characterVisualRequest() {
    return {
      previewInEditor: characterVisualControls.preview?.checked !== false,
      fit: characterVisualControls.fit?.value ?? "none",
      scale: Number(characterVisualControls.scale?.value ?? 1),
      sourceUp: characterVisualControls.up?.value ?? "+Y",
      sourceForward: characterVisualControls.forward?.value ?? "+Z",
      anchor: characterVisualControls.anchor?.value ?? "feet",
      hover: Number(characterVisualControls.hover?.value ?? 0),
      rotationDegrees: [
        Number(characterVisualControls.rx?.value ?? 0),
        Number(characterVisualControls.ry?.value ?? 0),
        Number(characterVisualControls.rz?.value ?? 0)
      ]
    };
  }

  function syncCharacterVisualSource(sourceStatus) {
    if (!characterVisualControls.source || !sourceStatus?.mode) return sourceStatus;
    if (documentRoot.activeElement !== characterVisualControls.source) {
      characterVisualControls.source.value = sourceStatus.mode;
    }
    return sourceStatus;
  }

  function syncCharacterVisualForm(status) {
    const visual = status?.visual?.options ?? status?.backend?.visual?.options ?? null;
    const alignment = status?.visual?.alignment ?? status?.backend?.visual?.alignment ?? null;
    if (visual) {
      if (characterVisualControls.preview) {
        characterVisualControls.preview.checked = visual.previewInEditor !== false;
      }
      if (characterVisualControls.fit) characterVisualControls.fit.value = visual.fit ?? "none";
      if (characterVisualControls.scale && !Array.isArray(visual.scale)) {
        characterVisualControls.scale.value = String(visual.scale ?? 1);
      }
      if (characterVisualControls.up) characterVisualControls.up.value = visual.sourceUp ?? "+Y";
      if (characterVisualControls.forward) characterVisualControls.forward.value = visual.sourceForward ?? "+Z";
      if (characterVisualControls.anchor) characterVisualControls.anchor.value = visual.anchor ?? "feet";
      if (characterVisualControls.hover) characterVisualControls.hover.value = String(visual.hover ?? 0);
      const rotation = visual.rotationDegrees ?? [0, 0, 0];
      if (characterVisualControls.rx) characterVisualControls.rx.value = String(rotation[0] ?? 0);
      if (characterVisualControls.ry) characterVisualControls.ry.value = String(rotation[1] ?? 0);
      if (characterVisualControls.rz) characterVisualControls.rz.value = String(rotation[2] ?? 0);
    }
    if (characterVisualControls.status) {
      characterVisualControls.status.textContent = alignment
        ? `auto-fit ${Number(alignment.fitScale ?? 1).toFixed(4)} · posição ${
            (alignment.position ?? []).map(value => Number(value).toFixed(3)).join(", ")
          }`
        : "Carregue um personagem GLB para ajustar o visual.";
    }
    return status;
  }

  const unsubscribeCharacterAnimation = runtime.subscribe(
    "character.animation.changed",
    ({ status, sourceStatus } = {}) => {
      if (status) syncCharacterVisualForm(status);
      if (sourceStatus) syncCharacterVisualSource(sourceStatus);
    }
  );

  characterVisualControls.source?.addEventListener("change", async event => {
    try {
      const result = await execute("character.animation.source.set", {
        mode: String(event.currentTarget?.value ?? "default")
      });
      syncCharacterVisualSource(result);
      const status = execute("character.animation.status");
      if (status?.characterId) syncCharacterVisualForm(status);
    } catch (error) {
      showError(error);
    }
  });

  characterVisualControls.apply?.addEventListener("click", () => {
    try {
      syncCharacterVisualForm(execute(
        "character.animation.visual.configure",
        characterVisualRequest()
      ));
    } catch (error) {
      showError(error);
    }
  });

  characterVisualControls.gltf?.addEventListener("click", () => {
    if (characterVisualControls.preview) characterVisualControls.preview.checked = true;
    if (characterVisualControls.fit) characterVisualControls.fit.value = "none";
    if (characterVisualControls.scale) characterVisualControls.scale.value = "1";
    if (characterVisualControls.up) characterVisualControls.up.value = "+Y";
    if (characterVisualControls.forward) characterVisualControls.forward.value = "+Z";
    if (characterVisualControls.anchor) characterVisualControls.anchor.value = "feet";
    if (characterVisualControls.hover) characterVisualControls.hover.value = "0";
    if (characterVisualControls.rx) characterVisualControls.rx.value = "0";
    if (characterVisualControls.ry) characterVisualControls.ry.value = "0";
    if (characterVisualControls.rz) characterVisualControls.rz.value = "0";
    characterVisualControls.apply?.click();
  });

  async function loadCharacterFile(file) {
    const opened = await characterFiles.readFile(file);
    const result = await execute("character.animation.asset.load", {
      data: opened.data,
      filename: opened.filename,
      rootMotion: "in-place-horizontal"
    });
    syncCharacterVisualForm(result);
    syncCharacterVisualSource(result?.sourceStatus);
    if (result?.loaded) {
      const names = (result.clips ?? []).map(clip => clip.name).join(", ");
      showNotice(`Personagem animado carregado: ${opened.filename}${names ? ` · ${names}` : ""}`, 4200);
    }
    return result;
  }

  $("character-import-glb").addEventListener("click", async () => {
    if (!characterFiles.capabilities().nativeOpen) {
      $("character-glb-file-input").click();
      return;
    }
    try {
      const opened = await characterFiles.open();
      if (opened.opened) {
        const loaded = await execute("character.animation.asset.load", {
          data: opened.data,
          filename: opened.filename,
          rootMotion: "in-place-horizontal"
        });
        syncCharacterVisualForm(loaded);
        syncCharacterVisualSource(loaded?.sourceStatus);
        const status = execute("character.animation.status");
        const names = (status?.clips ?? []).map(clip => clip.name).join(", ");
        showNotice(`Personagem animado carregado: ${opened.filename}${names ? ` · ${names}` : ""}`, 4200);
      } else if (opened.fallbackRequired) {
        $("character-glb-file-input").click();
      }
    } catch (error) {
      showError(error);
    }
  });

  $("character-glb-file-input").addEventListener("change", async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      await loadCharacterFile(file);
    } catch (error) {
      showError(error);
    } finally {
      event.target.value = "";
    }
  });
  uiActions.bindControl(
    $("viewer-new"),
    "viewer.instance.choose"
  );
  $("viewer-session-open").addEventListener("click", () => {
    const selected = documentRoot.querySelector(
      'input[name="viewer-session"]:checked'
    );
    if (!selected) {
      showNotice("Escolha um projeto ativo.");
      return;
    }
    viewerSessionDialog.close();
    uiActions.execute("viewer.instance.open", {
      sandboxId: selected.value
    });
  });

  $("project-new-window").addEventListener("click", () => {
    const plan = execute("viewer.project.new-window", {
      href: browserWindow.location.href
    });
    if (!plan?.url) return;
    const opened = browserWindow.open(plan.url, "_blank");
    if (!opened) {
      showNotice("O navegador bloqueou a nova aba.");
      return;
    }
    opened.opener = null;
    viewerSessionDialog.close();
    showNotice("Novo projeto solicitado em outra aba.");
  });

  async function finishProjectWindowLaunch(text) {
    const pending = pendingProjectWindowLaunch;
    if (!pending) return;
    pendingProjectWindowLaunch = null;
    try {
      const accepted = await pending.sender.sendProject(text);
      showNotice(
        `Projeto aberto em nova aba: ${accepted.projectName ?? "Spatial Seed"}.`
      );
    } catch (error) {
      showError(error);
    } finally {
      pending.sender.dispose();
    }
  }

  $("project-open-window").addEventListener("click", async () => {
    const plan = execute("viewer.project.open-window.prepare", {
      href: browserWindow.location.href
    });
    if (!plan?.url) return;
    const sender = projectLaunch.createSender(plan.launchId);
    pendingProjectWindowLaunch = { plan, sender };
    const openedWindow = browserWindow.open(plan.url, "_blank");
    if (!openedWindow) {
      sender.dispose();
      pendingProjectWindowLaunch = null;
      showNotice("O navegador bloqueou a nova aba.");
      return;
    }
    openedWindow.opener = null;
    viewerSessionDialog.close();

    if (!projectWindowFiles.capabilities().nativeOpen) {
      $("project-file-input-new-window").click();
      return;
    }
    try {
      const opened = await projectWindowFiles.open();
      if (opened.opened) {
        await finishProjectWindowLaunch(opened.text);
      } else if (opened.fallbackRequired) {
        $("project-file-input-new-window").click();
      } else {
        sender.cancel("file-selection-cancelled");
        sender.dispose();
        pendingProjectWindowLaunch = null;
      }
    } catch (error) {
      sender.cancel(error?.message ?? "file-open-failed");
      sender.dispose();
      pendingProjectWindowLaunch = null;
      showError(error);
    }
  });

  $("project-file-input-new-window").addEventListener(
    "change",
    async event => {
      const file = event.target.files?.[0];
      if (!file) {
        pendingProjectWindowLaunch?.sender.cancel(
          "file-selection-cancelled"
        );
        pendingProjectWindowLaunch?.sender.dispose();
        pendingProjectWindowLaunch = null;
        return;
      }
      try {
        const opened = await projectWindowFiles.readFile(file);
        await finishProjectWindowLaunch(opened.text);
      } catch (error) {
        pendingProjectWindowLaunch?.sender.cancel(
          error?.message ?? "file-open-failed"
        );
        pendingProjectWindowLaunch?.sender.dispose();
        pendingProjectWindowLaunch = null;
        showError(error);
      } finally {
        event.target.value = "";
      }
    }
  );

  // Invoke the compatible chooser synchronously, during the original gesture.
  // The same gateway decodes legacy JSON and SSLAB2 by file signature.
  $("project-open").addEventListener("click", () => {
    const input = $("project-file-input");
    input.value = "";
    input.click();
  });

  $("project-file-input").addEventListener(
    "change",
    async event => {
      const file = event.target.files?.[0];
      if (!file) return;

      try {
        const opened = await projectFiles.readFile(file);
        projectFiles.reset();
        await loadProjectText(opened.text);
      } catch (error) {
        showError(error);
      } finally {
        event.target.value = "";
      }
    }
  );

  $("procedure-library-save").addEventListener("click", async () => {
    const text = procedureCatalog.exportText();
    const payload = {
      prepared: true,
      filename: "spatialseed-procedures.json",
      mediaType: "application/json;charset=utf-8",
      text,
      bytes: new TextEncoder().encode(text).byteLength
    };

    try {
      let result = await procedureFiles.save(payload, { saveAs: true });
      if (result.fallbackRequired) {
        const approved = browserWindow.confirm(
          "O seletor nativo não está disponível neste contexto. " +
          "Deseja exportar a biblioteca por download compatível?"
        );
        if (!approved) return;
        result = procedureFiles.saveFallback(payload, {
          fallbackReason: result.fallbackReason
        });
      }
      if (result.saved) {
        showNotice(
          `Procedimentos exportados: ${result.filename}`
        );
      }
    } catch (error) {
      showError(error);
    }
  });

  $("procedure-library-open").addEventListener("click", async () => {
    if (!procedureFiles.capabilities().nativeOpen) {
      $("procedure-library-file-input").click();
      return;
    }

    try {
      const opened = await procedureFiles.open();
      if (opened.opened) {
        loadProcedureLibraryText(opened.text);
      } else if (opened.fallbackRequired) {
        $("procedure-library-file-input").click();
      }
    } catch (error) {
      showError(error);
    }
  });

  $("procedure-library-file-input").addEventListener(
    "change",
    async event => {
      const file = event.target.files?.[0];
      if (!file) return;

      try {
        procedureFiles.reset();
        const opened = await procedureFiles.readFile(file);
        loadProcedureLibraryText(opened.text);
      } catch (error) {
        showError(error);
      } finally {
        event.target.value = "";
      }
    }
  );

  $("project-new").addEventListener("click", async () => {
    if (!confirm(
      "Criar um projeto vazio? Alterações não salvas serão descartadas."
    )) return;

    const result = execute("project.new");
    if (result?.created) {
      projectFiles.reset();
      showNotice("Novo projeto criado.");
    }
  });

  installButton.addEventListener("click", async () => {
    try {
      const result = await pwaInstallController?.requestInstall() ?? {
        outcome: "manual"
      };
      if (result.outcome === "manual") {
        browserWindow.alert(
          "Abra o menu do navegador e escolha “Instalar aplicativo” ou " +
          "“Adicionar à tela inicial”. No Safari, use o menu Compartilhar."
        );
      } else if (result.outcome === "accepted") {
        showNotice("Instalação autorizada pelo usuário.");
      } else if (result.outcome === "dismissed") {
        showNotice("Instalação cancelada.");
      }
    } catch (error) {
      showError(error);
    }
  });

  async function loadProjectText(text) {
    const result = execute("project.open", { text });
    if (result?.loaded) {
      showNotice(
        `Projeto aberto: ${result.name} ` +
        `(${result.objectCount} objetos)`
      );
    } else {
      projectFiles.reset();
    }
    return result;
  }

  function closeRecoveryDialog() {
    if (typeof recoveryDialog.close === "function") {
      recoveryDialog.close();
    } else {
      recoveryDialog.removeAttribute("open");
    }
  }

  function finishRecoveryDecision(result) {
    closeRecoveryDialog();
    resolveRecoveryReady?.(result);
    resolveRecoveryReady = null;
  }

  recoveryDialog.addEventListener("cancel", event => {
    event.preventDefault();
  });

  $("recovery-continue").addEventListener("click", async () => {
    try {
      const result = await sandboxRecovery.continueRecovery();
      showNotice(
        `Rascunho recuperado: ${result.result?.commandCount ?? 0} comandos.`
      );
      finishRecoveryDecision(result);
    } catch (error) {
      showError(error);
    }
  });

  $("recovery-export").addEventListener("click", async () => {
    try {
      await saveProjectPayload(sandboxRecovery.prepareExport());
    } catch (error) {
      showError(error);
    }
  });

  $("recovery-discard").addEventListener("click", async () => {
    if (!browserWindow.confirm(
      "Descartar definitivamente este rascunho recuperável?"
    )) return;
    try {
      const result = await sandboxRecovery.discardRecovery();
      showNotice("Rascunho local descartado.");
      finishRecoveryDecision(result);
    } catch (error) {
      showError(error);
    }
  });

  const recoveryReady = (async () => {
    if (runtimeProfile) {
      const status = Object.freeze({ mode: "runtime-disabled", pending: null });
      resolveRecoveryReady?.(status);
      resolveRecoveryReady = null;
      return status;
    }
    if (!viewerCoordinator.isAuthority) {
      const status = runtime.query("recovery.status");
      resolveRecoveryReady?.(status);
      resolveRecoveryReady = null;
      return status;
    }
    const status = await sandboxRecovery.initialize();
    if (status.mode === "draft") {
      const pending = status.pending;
      $("recovery-project-name").textContent = pending.projectName;
      $("recovery-details").textContent =
        `${pending.commandCount} comandos confirmados · ` +
        `revisão ${pending.revision} · ` +
        `última recuperação ${new Date(
          pending.updatedAt
        ).toLocaleString()}`;
      if (typeof recoveryDialog.showModal === "function") {
        recoveryDialog.showModal();
      } else {
        recoveryDialog.setAttribute("open", "");
      }
      return recoveryDecision;
    }
    if (status.mode === "restored-clean") {
      showNotice("Sandbox local reaberto.");
    } else if (status.mode === "unavailable") {
      showNotice("Recuperação automática indisponível neste navegador.");
    } else if (status.mode === "error") {
      showNotice(
        `A recuperação local falhou: ${status.lastError}`
      );
    }
    resolveRecoveryReady?.(status);
    resolveRecoveryReady = null;
    return status;
  })();
  const flushRecovery = () => {
    if (!runtimeProfile && viewerCoordinator.isAuthority) {
      void sandboxRecovery.flush();
    }
  };
  const flushHiddenRecovery = () => {
    if (documentRoot.visibilityState === "hidden") {
      flushRecovery();
    }
  };
  const prepareGamePageExit = () => {
    if (latestGame.state === "running") {
      try {
        execute("game.stop", { reason: "pagehide" });
        latestGame = runtime.query("game.status");
      } catch (error) {
        console.error("Failed to close game session before page exit.", error);
      }
    }
    flushRecovery();
  };
  browserWindow.addEventListener("pagehide", prepareGamePageExit);
  const releaseViewerSession = event => {
    if (event.persisted) return;
    viewerDirectory.dispose();
    viewerCoordinator.dispose();
  };
  browserWindow.addEventListener("pagehide", releaseViewerSession);
  documentRoot.addEventListener(
    "visibilitychange",
    flushHiddenRecovery
  );

  function loadProcedureLibraryText(text) {
    if (
      procedureCatalogEditor.snapshot().dirty &&
      !browserWindow.confirm(
        "O editor contém alterações não salvas. Descartá-las e importar?"
      )
    ) {
      return { changed: false, cancelled: true };
    }

    let result;
    try {
      result = procedureCatalog.importText(text, { mode: "merge" });
    } catch (error) {
      if (!/conflita/i.test(error?.message ?? "")) throw error;

      const replace = browserWindow.confirm(
        "A biblioteca contém nomes com fontes diferentes. " +
        "Deseja substituir o catálogo local inteiro?"
      );
      if (!replace) return { changed: false, cancelled: true };
      result = procedureCatalog.importText(text, { mode: "replace" });
    }

    showNotice(
      `Biblioteca importada: ${result.count} procedimentos.`
    );
    procedureCatalogEditor.refresh({ preserveSelection: false });
    return result;
  }

  $("diagnostics").addEventListener("click", () => {
    Object.assign(
      diagnostics,
      runtime.query("developer.state")
    );

    $("diagnostic-content").value =
      JSON.stringify(diagnostics, null, 2);

    panelManager.show("#diagnostic-panel");
  });

  $("close-diagnostics").addEventListener(
    "click",
    () => panelManager.hide("#diagnostic-panel")
  );

  uiActions.bindControl($("duplicate-selection"), "selection.duplicate");
  uiActions.bindControl($("group-selection"), "selection.group");
  uiActions.bindControl($("ungroup-selection"), "selection.ungroup");
  uiActions.bindControl(
    $("edit-hud-fuse-families"),
    "selection.instances.fuse"
  );
  uiActions.bindControl(
    $("edit-hud-fuse-strokes"),
    "selection.strokes.fuse"
  );
  uiActions.bindControl($("repeat-duplicate"), "selection.repeat");
  uiActions.bindControl($("delete-selection"), "selection.delete");

  const openEditWorkspace = () => {
    panelManager.show("#mesh-edit-panel");
    meshEditPanel.refresh();
  };
  $("mesh-editor").addEventListener("click", openEditWorkspace);
  editHud.openWorkspace = openEditWorkspace;

  $("close-mesh-edit").addEventListener(
    "click",
    () => panelManager.hide("#mesh-edit-panel")
  );

  $("geometry-create").addEventListener("click", () => {
    panelManager.show("#geometry-create-panel");
  });
  $("edit-hud-create").addEventListener("click", () => {
    panelManager.show("#geometry-create-panel");
  });
  $("mesh-edit-panel").addEventListener(
    "spatialseed:open-geometry-create",
    () => panelManager.show("#geometry-create-panel")
  );

  $("close-geometry-create").addEventListener(
    "click",
    () => panelManager.hide("#geometry-create-panel")
  );

  // Laboratory shortcuts reuse existing panels and the native script loader.
  $("historical-experiments").addEventListener("click", () => {
    browserWindow.open(new URL("./experiments/", browserWindow.location.href), "_blank", "noopener");
  });
  $("laboratory-script").addEventListener("click", () => {
    $("console").click();
    $("console-load-script").click();
  });
  $("reference-grid").addEventListener("click", () => {
    const button = $("reference-grid");
    const enabled = renderer.setReferenceGridVisible(button.getAttribute("aria-pressed") !== "true");
    button.setAttribute("aria-pressed", String(enabled));
    button.textContent = enabled ? "Grid: on" : "Grid: off";
  });
  $("experiment-catalog-file").addEventListener("change", async () => {
    const input = $("experiment-catalog-file");
    const output = $("experiment-import-status");
    try {
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > 1000000) throw Error("Catálogo excede 1 MB.");
      const data = JSON.parse(await file.text());
      const definitions = Array.isArray(data) ? data : [data];
      if (!definitions.length || definitions.length > 200) throw Error("Catálogo vazio ou excede 200 definições.");
      experimentRegistry.registerCatalog(definitions);
      experimentPanel.refresh();
      output.textContent = `${definitions.length} definição(ões) importada(s). Nenhum código executado.`;
    } catch (error) { output.textContent = `Importação recusada: ${error.message}`; }
    finally { input.value = ""; }
  });
  $("experiment-lab").addEventListener("click", () => {
    panelManager.show("#experiment-panel");
    experimentPanel.refresh();
  });

  $("close-experiment-panel").addEventListener(
    "click",
    () => panelManager.hide("#experiment-panel")
  );

  uiActions.bindControl($("animation"), "panel.animation.toggle");
  uiActions.bindControl($("game-mode"), "game.toggle");
  $("close-animation-panel").addEventListener(
    "click",
    () => panelManager.hide("#animation-panel")
  );

  $("inspector").addEventListener("click", () => {
    panelManager.show("#inspector-panel");
    objectInspector.setActive(true);
  });

  $("close-inspector").addEventListener(
    "click",
    () => {
      panelManager.hide("#inspector-panel");
      objectInspector.setActive(false);
    }
  );

  $("developer").addEventListener("click", () => {
    panelManager.show("#developer-panel");
    refreshDeveloperPanel();
  });

  $("console").addEventListener("click", () => {
    panelManager.show("#console-panel");
    $("console-input").focus();
  });

  $("status-open-console").addEventListener("click", () => {
    panelManager.show("#console-panel");
    $("console-input").focus();
  });

  $("procedure-editor").addEventListener("click", () => {
    panelManager.show("#procedure-editor-panel");
    procedureCatalogEditor.refresh();
  });

  $("close-developer").addEventListener(
    "click",
    () => panelManager.hide("#developer-panel")
  );

  $("close-console").addEventListener(
    "click",
    () => panelManager.hide("#console-panel")
  );

  $("close-procedure-editor").addEventListener(
    "click",
    () => panelManager.hide("#procedure-editor-panel")
  );

  const runConsoleInput = inputValue => {
    const input = String(inputValue ?? "").trim();
    if (!input) return;

    if (consoleInputHistory.at(-1) !== input) {
      consoleInputHistory.push(input);
    }

    consoleHistoryIndex = consoleInputHistory.length;
    Promise.resolve(devConsole.execute(input))
      .finally(refreshDeveloperPanel);
  };

  $("console-run").addEventListener("click", () => {
    runConsoleInput($("console-input").value);
  });
  // Files and clipboard populate the existing native console, never auto-execute.
  $("console-load-script").addEventListener("click", () => $("console-script-file").click());
  $("console-script-file").addEventListener("change", async () => {
    const input=$("console-script-file");
    try {const file=input.files?.[0];if(!file)return;if(file.size>100000)throw Error("Script excede 100 KB.");
      const text=await file.text();$("console-input").value=/\.js$/i.test(file.name)?"program "+text:text;$("console-input").focus();
    }catch(error){$("console-output").value+=`\n${error.message}\n`;}finally{input.value="";}
  });
  $("console-paste-script").addEventListener("click",async()=>{
    try{const text=await navigator.clipboard.readText();if(text.length>100000)throw Error("Texto excede 100 mil caracteres.");$("console-input").value=text;$("console-input").focus();}
    catch(error){$("console-input").focus();$("console-output").value+="\nUse a opção Colar do teclado; o navegador bloqueou a leitura automática.\n";}
  });
  $("console-context-command").addEventListener("click",()=>{
    $("console-input").value='runtime query scene.context.inspect {"scope":"selection","expandDescendants":true,"fields":["identity","transform","hierarchy","geometry","appearance"],"limit":30}';$("console-input").focus();
  });
  $("console-copy-context").addEventListener("click",async()=>{
    try{const context=runtime.query("scene.context.inspect",{scope:"selection",expandDescendants:true,fields:["identity","transform","hierarchy","geometry","appearance"],limit:30});const text=JSON.stringify(context,null,2);$("console-output").value=text;await copyText(text,$("console-copy-context"));}
    catch(error){$("console-output").value+=`\n${error.message}\n`;}
  });


  $("status-console-form").addEventListener("submit", event => {
    event.preventDefault();
    const input = $("status-console-input");
    runConsoleInput(input.value);
    input.value = "";
  });

  $("console-help").addEventListener("click", () => {
    $("console-input").value = "help";
    $("console-run").click();
  });

  $("console-clear").addEventListener("click", () => {
    consoleLines.length = 0;
    lastConsoleText = "";
    $("console-output").value = "";
  });

  $("console-clear-input").addEventListener("click", () => {
    $("console-input").value = "";
    $("console-input").focus();
  });

  $("console-copy-all").addEventListener(
    "click",
    async () => copyText(
      $("console-output").value,
      $("console-copy-all")
    )
  );

  $("console-copy-last").addEventListener(
    "click",
    async () => copyText(
      lastConsoleText,
      $("console-copy-last")
    )
  );

  $("copy-diagnostics").addEventListener(
    "click",
    async () => copyText(
      $("diagnostic-content").value,
      $("copy-diagnostics")
    )
  );

  $("console-input").addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      $("console-run").click();
      return;
    }

    if (event.key === "ArrowUp" && consoleInputHistory.length) {
      event.preventDefault();
      consoleHistoryIndex = Math.max(0, consoleHistoryIndex - 1);
      $("console-input").value =
        consoleInputHistory[consoleHistoryIndex] ?? "";
      return;
    }

    if (event.key === "ArrowDown" && consoleInputHistory.length) {
      event.preventDefault();
      consoleHistoryIndex = Math.min(
        consoleInputHistory.length,
        consoleHistoryIndex + 1
      );
      $("console-input").value =
        consoleInputHistory[consoleHistoryIndex] ?? "";
    }
  });

  const gameKeyboardCodes = new Set();
  const gamePointerControls = new Map();
  const gameControlListeners = [];
  const gameDirectionalControl = $("game-direction-control");
  const gameDirectionalThumb = $("game-direction-thumb");
  let gameDirectionalPointerId = null;
  let gameDirectionalInput = Object.freeze({ forward: 0, strafe: 0 });
  const initialShortcutContext =
    documentRoot.body.dataset.shortcutContext ?? null;
  let gameLookPointer = null;
  let gamePresentationActive = false;
  let gameDialogPresentationOpen = false;
  let gameAudioUnlocked = false;
  let gameAudioUnlockPending = false;

  function unlockGameAudioFromGesture() {
    if (latestGame.state !== "running" ||
        gameAudioUnlocked || gameAudioUnlockPending) return false;
    gameAudioUnlockPending = true;
    try {
      const pending = execute("game.audio.music.play", {});
      Promise.resolve(pending)
        .then(result => {
          if (result !== false) gameAudioUnlocked = true;
        })
        .catch(() => {
          // Browser autoplay policy may still reject a gesture; a later gesture retries.
          gameAudioUnlocked = false;
        })
        .finally(() => { gameAudioUnlockPending = false; });
      return true;
    } catch {
      gameAudioUnlockPending = false;
      return false;
    }
  }

  const gameControlForCode = code => ({
    KeyW: "forward",
    ArrowUp: "forward",
    KeyS: "back",
    ArrowDown: "back",
    KeyA: "left",
    ArrowLeft: "left",
    KeyD: "right",
    ArrowRight: "right",
    ShiftLeft: "sprint",
    ShiftRight: "sprint",
    Space: "jump"
  })[code] ?? null;

  const gameControlActive = control =>
    [...gameKeyboardCodes].some(code => gameControlForCode(code) === control) ||
    [...gamePointerControls.values()].includes(control);

  const refreshGameControlButton = control => {
    const active = gameControlActive(control);
    documentRoot.querySelectorAll(
      `[data-game-control="${control}"]`
    ).forEach(button => { button.dataset.active = active ? "true" : "false"; });
  };

  function gameInputSnapshot(extra = {}) {
    const keyboardForward = (gameControlActive("forward") ? 1 : 0) -
      (gameControlActive("back") ? 1 : 0);
    const keyboardStrafe = (gameControlActive("right") ? 1 : 0) -
      (gameControlActive("left") ? 1 : 0);
    return {
      forward: Math.max(-1, Math.min(
        1,
        keyboardForward + gameDirectionalInput.forward
      )),
      strafe: Math.max(-1, Math.min(
        1,
        keyboardStrafe + gameDirectionalInput.strafe
      )),
      sprint: gameControlActive("sprint"),
      jump: gameControlActive("jump"),
      ...extra
    };
  }

  function gameDialogOpen() {
    return Boolean($("game-dialog") && !$("game-dialog").hidden);
  }

  function publishGameInput(extra = {}) {
    if (latestGame.state !== "running" || gameDialogOpen()) return false;
    execute("game.input.set", gameInputSnapshot(extra));
    return true;
  }

  function clearGameControls() {
    gameKeyboardCodes.clear();
    gamePointerControls.clear();
    gameLookPointer = null;
    gameDirectionalPointerId = null;
    gameDirectionalInput = Object.freeze({ forward: 0, strafe: 0 });
    gameDirectionalControl?.removeAttribute("data-active");
    if (gameDirectionalThumb) gameDirectionalThumb.style.transform = "";
    documentRoot.querySelectorAll("[data-game-control]").forEach(button => {
      button.dataset.active = "false";
    });
  }

  function setGamePresentation(snapshot) {
    const active = snapshot?.state === "running";
    objectInspector.setActive(!active && !sceneOnly && !$("inspector-panel").hidden);
    const hud = $("game-hud");
    const presentationChanged = active !== gamePresentationActive;
    if (presentationChanged) {
      gamePresentationActive = active;
      documentRoot.body.classList.toggle("ss-game-mode", active);
      hud.hidden = !active;
      placeCharacterVisualPanel(active);
      if (active) {
        gameAudioUnlocked = false;
        documentRoot.body.dataset.shortcutContext = "game";
        documentRoot.activeElement?.blur?.();
      } else {
        gameAudioUnlocked = false;
        if (initialShortcutContext === null) {
          delete documentRoot.body.dataset.shortcutContext;
        } else {
          documentRoot.body.dataset.shortcutContext = initialShortcutContext;
        }
        clearGameControls();
      }
    }
    if (!active) return;
    const labels = {
      idle: "parado",
      walk: "andando",
      jump: "pulando",
      fall: "caindo"
    };
    const position = snapshot.position
      .map(value => Number(value).toFixed(2))
      .join(", ");
    const trigger = snapshot.triggers?.lastEvent;
    let sessionLabel = "";
    try {
      sessionLabel = formatGameSessionState(runtime.query("game.state.status"));
    } catch {}
    $("game-status").textContent =
      `${labels[snapshot.animationState] ?? snapshot.animationState} · ` +
      `${snapshot.grounded ? "no chão" : "no ar"} · ${position}` +
      ` · build ${buildInfo.build}` +
      (buildInfo.revision ? ` · rev ${buildInfo.revision}` : "") +
      (trigger ? ` · ${trigger.type}: ${trigger.objectId}` : "") +
      (sessionLabel ? ` · ${sessionLabel}` : "") +
      (snapshot.debug?.collision
        ? ` · contatos ${snapshot.debug.contacts?.length ?? 0}`
        : "");
    const collisionDebug = $("game-collision-debug");
    if (collisionDebug) {
      const enabled = Boolean(snapshot.debug?.collision);
      collisionDebug.dataset.active = enabled ? "true" : "false";
      collisionDebug.setAttribute("aria-pressed", enabled ? "true" : "false");
    }
    const invertYaw = $("game-invert-yaw");
    if (invertYaw && documentRoot.activeElement !== invertYaw) {
      invertYaw.checked = Boolean(snapshot.camera?.invertYaw);
    }
    const movementReference = $("game-movement-reference");
    if (movementReference && documentRoot.activeElement !== movementReference) {
      movementReference.value = snapshot.controls?.movementReference ?? "camera";
    }
  }

  function formatGameSessionState(snapshot) {
    if (!snapshot?.active || !Array.isArray(snapshot.items) || !snapshot.items.length) {
      return "";
    }
    return snapshot.items.slice(0, 2).map(item => {
      const value = item?.value;
      if (!value || typeof value !== "object" || Array.isArray(value)) {
        return `${item.id}=${String(value)}`;
      }
      const entries = Object.entries(value).slice(0, 4).map(([key, entry]) => {
        if (entry === null || ["string", "number", "boolean"].includes(typeof entry)) {
          return `${key}=${String(entry)}`;
        }
        return `${key}=…`;
      });
      return `${item.id}{${entries.join(",")}}`;
    }).join(" ");
  }

  function renderGamePlayerPresentation(snapshot) {
    const active = Boolean(snapshot?.active && latestGame.state === "running");
    const hudRoot = $("game-player-hud");
    const worldRoot = $("game-world-text-layer");
    const dialog = $("game-dialog");
    if (!hudRoot || !worldRoot || !dialog) return;

    syncPresentationItems(hudRoot, active ? snapshot.hud : [], {
      key: "gameHudId",
      className: "game-player-hud-item",
      update: (node, item) => {
        node.textContent = item.text;
        node.dataset.anchor = item.anchor;
      }
    });

    syncPresentationItems(worldRoot, active ? snapshot.worldText : [], {
      key: "gameWorldTextId",
      className: "game-world-text-item",
      update: (node, item) => {
        node.textContent = item.text;
        const screen = item.screen;
        const visible = Boolean(screen?.visible);
        node.hidden = !visible;
        if (visible) {
          node.style.transform =
            `translate(${Number(screen.x) + Number(item.offsetX ?? 0)}px,` +
            `${Number(screen.y) + Number(item.offsetY ?? 0)}px) ` +
            "translate(-50%,-100%)";
        }
      }
    });

    const currentDialog = active ? snapshot.dialog : null;
    const dialogOpening = Boolean(currentDialog) && !gameDialogPresentationOpen;
    gameDialogPresentationOpen = Boolean(currentDialog);
    dialog.hidden = !currentDialog;
    if (dialogOpening && latestGame.state === "running") {
      clearGameControls();
      execute("game.input.set", gameInputSnapshot());
    }
    if (currentDialog) {
      $("game-dialog-speaker").textContent = currentDialog.speaker || "";
      $("game-dialog-speaker").hidden = !currentDialog.speaker;
      $("game-dialog-text").textContent = currentDialog.text;
    }
  }

  function syncPresentationItems(root, items, { key, className, update }) {
    const attribute = `data-${key.replace(/[A-Z]/g, match => `-${match.toLowerCase()}`)}`;
    const existing = new Map([...root.children].map(node => [
      node.getAttribute(attribute),
      node
    ]));
    const keep = new Set();
    for (const item of items ?? []) {
      const id = String(item.id);
      keep.add(id);
      let node = existing.get(id);
      if (!node) {
        node = documentRoot.createElement("div");
        node.className = className;
        node.setAttribute(attribute, id);
        root.append(node);
      }
      update(node, item);
    }
    for (const [id, node] of existing) {
      if (!keep.has(id)) node.remove();
    }
  }

  const onGameKeyDown = event => {
    if (latestGame.state !== "running" || documentRoot.body.dataset.gbCamera168 === "nativo" || (event.code === "Escape" && documentRoot.getElementById("gb-menu169")?.hidden === false)) return;
    unlockGameAudioFromGesture();
    if (gameDialogOpen()) {
      if (["Escape", "Enter", "Space"].includes(event.code)) {
        execute("game.dialog.close");
      }
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (event.code === "Escape") {
      event.preventDefault();
      event.stopImmediatePropagation();
      if (!runtimeProfile) execute("game.stop", { reason: "escape" });
      return;
    }
    const control = gameControlForCode(event.code);
    if (!control) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (!gameKeyboardCodes.has(event.code)) {
      gameKeyboardCodes.add(event.code);
      refreshGameControlButton(control);
      publishGameInput();
    }
  };
  const onGameKeyUp = event => {
    if (latestGame.state !== "running") return;
    if (documentRoot.body.dataset.gbCamera168 === "nativo") { clearGameControls(); publishGameInput(); return; }
    const control = gameControlForCode(event.code);
    if (!control) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    gameKeyboardCodes.delete(event.code);
    refreshGameControlButton(control);
    publishGameInput();
  };
  const onGameContextReset172 = () => {
    if (latestGame.state !== "running") return;
    const directionId = gameDirectionalPointerId;
    const controlIds = [...gamePointerControls.keys()];
    const lookId = gameLookPointer?.id;
    clearGameControls();
    const release = (element, id) => { if (id != null && element?.hasPointerCapture?.(id)) { try { element.releasePointerCapture(id); } catch {} } };
    release(gameDirectionalControl, directionId);
    release($("world"), lookId);
    for (const element of documentRoot.querySelectorAll("[data-game-control]")) for (const id of controlIds) release(element,id);
    execute("game.input.reset.s172", {});
  };
  documentRoot.addEventListener("gb-reset-input172", onGameContextReset172);
  const onGameBlur = () => {
    if (latestGame.state !== "running") return;
    clearGameControls();
    execute("game.input.reset.s172", {});
    publishGameInput();
  };
  browserWindow.addEventListener("keydown", onGameKeyDown, true);
  browserWindow.addEventListener("keyup", onGameKeyUp, true);
  browserWindow.addEventListener("blur", onGameBlur);
  $("game-hud")?.addEventListener("pointerdown", unlockGameAudioFromGesture, true);

  const updateGameDirectionalControl = event => {
    if (!gameDirectionalControl || !gameDirectionalThumb) return false;
    const bounds = gameDirectionalControl.getBoundingClientRect();
    const radius = Math.max(
      1,
      Math.min(bounds.width, bounds.height) * 0.5 -
        gameDirectionalThumb.offsetWidth * 0.5
    );
    const direction = normalizeGameDirectionalInput({
      offsetX: event.clientX - (bounds.left + bounds.width * 0.5),
      offsetY: event.clientY - (bounds.top + bounds.height * 0.5),
      radius,
      deadZone: 0.12
    });
    gameDirectionalInput = Object.freeze({
      forward: direction.forward,
      strafe: direction.strafe
    });
    gameDirectionalThumb.style.transform =
      `translate(${direction.x * radius}px, ${direction.y * radius}px)`;
    gameDirectionalControl.dataset.active =
      direction.magnitude > 0 ? "true" : "false";
    publishGameInput();
    return true;
  };
  const onGameDirectionStart = event => {
    if (latestGame.state !== "running" || gameDirectionalPointerId !== null ||
        (event.pointerType === "mouse" && event.button !== 0)) return;
    unlockGameAudioFromGesture();
    event.preventDefault();
    gameDirectionalPointerId = event.pointerId;
    gameDirectionalControl?.setPointerCapture?.(event.pointerId);
    updateGameDirectionalControl(event);
  };
  const onGameDirectionMove = event => {
    if (gameDirectionalPointerId !== event.pointerId) return;
    event.preventDefault();
    updateGameDirectionalControl(event);
  };
  const onGameDirectionEnd = event => {
    if (gameDirectionalPointerId !== event.pointerId) return;
    event.preventDefault();
    gameDirectionalPointerId = null;
    gameDirectionalInput = Object.freeze({ forward: 0, strafe: 0 });
    gameDirectionalControl?.removeAttribute("data-active");
    if (gameDirectionalThumb) gameDirectionalThumb.style.transform = "";
    publishGameInput();
  };
  for (const [name, listener] of [
    ["pointerdown", onGameDirectionStart],
    ["pointermove", onGameDirectionMove],
    ["pointerup", onGameDirectionEnd],
    ["pointercancel", onGameDirectionEnd],
    ["lostpointercapture", onGameDirectionEnd]
  ]) {
    gameDirectionalControl?.addEventListener(name, listener);
    if (gameDirectionalControl) {
      gameControlListeners.push([gameDirectionalControl, name, listener]);
    }
  }

  for (const button of documentRoot.querySelectorAll("[data-game-control]")) {
    const control = button.dataset.gameControl;
    const press = event => {
      if (latestGame.state !== "running") return;
      unlockGameAudioFromGesture();
      event.preventDefault();
      gamePointerControls.set(event.pointerId, control);
      button.setPointerCapture?.(event.pointerId);
      refreshGameControlButton(control);
      publishGameInput();
    };
    const release = event => {
      if (latestGame.state !== "running") return;
      event.preventDefault();
      const releasedControl = gamePointerControls.get(event.pointerId);
      if (releasedControl !== control) return;
      gamePointerControls.delete(event.pointerId);
      refreshGameControlButton(control);
      publishGameInput();
    };
    for (const [name, listener] of [
      ["pointerdown", press],
      ["pointerup", release],
      ["pointercancel", release],
      ["lostpointercapture", release]
    ]) {
      button.addEventListener(name, listener);
      gameControlListeners.push([button, name, listener]);
    }
  }

  const gameCanvas = $("world");
  const suppressViewportContextMenu = event => {
    event.preventDefault();
    event.stopPropagation();
  };
  gameCanvas.addEventListener("contextmenu", suppressViewportContextMenu, true);
  const onGameLookStart = event => {
    if (latestGame.controlMode === "direct" || documentRoot.body.dataset.gbCamera168 === "nativo" || latestGame.state !== "running" ||
        (event.pointerType === "mouse" && event.button !== 0)) return;
    unlockGameAudioFromGesture();
    event.preventDefault();
    gameLookPointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY
    };
    gameCanvas.setPointerCapture?.(event.pointerId);
  };
  const onGameLookMove = event => {
    if (documentRoot.body.dataset.gbCamera168 === "nativo" || latestGame.state !== "running" ||
        gameLookPointer?.id !== event.pointerId) return;
    event.preventDefault();
    const dx = event.clientX - gameLookPointer.x;
    const dy = event.clientY - gameLookPointer.y;
    gameLookPointer.x = event.clientX;
    gameLookPointer.y = event.clientY;
    const sensitivity = Number(
      latestGame.camera?.lookSensitivity ?? 0.004
    );
    const yawSign = latestGame.camera?.invertYaw ? 1 : -1;
    publishGameInput({
      lookYawDelta: yawSign * dx * sensitivity,
      lookPitchDelta: -dy * sensitivity
    });
  };
  const onGameLookEnd = event => {
    if (gameLookPointer?.id === event.pointerId) gameLookPointer = null;
  };
  gameCanvas.addEventListener("pointerdown", onGameLookStart);
  gameCanvas.addEventListener("pointermove", onGameLookMove);
  gameCanvas.addEventListener("pointerup", onGameLookEnd);
  gameCanvas.addEventListener("pointercancel", onGameLookEnd);
  $("game-invert-yaw")?.addEventListener("change", event => {
    execute("game.config.set", {
      camera: { invertYaw: Boolean(event.currentTarget?.checked) }
    });
  });
  $("game-movement-reference")?.addEventListener("change", event => {
    execute("game.config.set", {
      controls: { movementReference: String(event.currentTarget?.value ?? "camera") }
    });
  });
  $("game-dialog-close")?.addEventListener("click", () => {
    execute("game.dialog.close");
  });

  $("game-exit").addEventListener("click", () => {
    execute("game.stop", { reason: "hud-exit" });
  });
  $("game-collision-debug")?.addEventListener("click", () => {
    execute("game.collision.debug.set", {
      enabled: !Boolean(latestGame.debug?.collision)
    });
  });

  let sceneOnly = false;

  function setSceneOnly(enabled) {
    const entering = Boolean(enabled) && !sceneOnly;
    sceneOnly = Boolean(enabled);
    documentRoot.body.classList.toggle("ss-scene-only", sceneOnly);
    objectInspector.setActive(!sceneOnly && latestGame.state !== "running" && !$("inspector-panel").hidden);
    $("scene-only").dataset.active = sceneOnly ? "true" : "false";
    $("scene-only").setAttribute(
      "aria-pressed",
      sceneOnly ? "true" : "false"
    );
    if (entering) showSceneHelp();
    return sceneOnly;
  }

  async function toggleViewportFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await documentRoot.documentElement.requestFullscreen({
          navigationUI: "hide"
        });
      }
    } catch (error) {
      showNotice(
        `Tela cheia indisponível: ${error?.message ?? error}`
      );
    }
  }

  function refreshFullscreenButton() {
    const active = Boolean(document.fullscreenElement);
    $("viewport-fullscreen").dataset.active =
      active ? "true" : "false";
    $("viewport-fullscreen").setAttribute(
      "aria-pressed",
      active ? "true" : "false"
    );
    $("viewport-fullscreen").title = active
      ? "Sair da tela cheia (F)"
      : "Alternar tela cheia do viewport (F)";
  }

  uiActions.bindControl($("scene-only"), "scene.toggle");
  $("scene-exit-hotspot").addEventListener(
    "click",
    () => setSceneOnly(false)
  );
  $("scene-help").addEventListener(
    "click",
    () => showSceneHelp({ manual:true })
  );
  uiActions.bindControl($("viewport-fullscreen"), "viewport.fullscreen");
  document.addEventListener(
    "fullscreenchange",
    refreshFullscreenButton
  );

  documentRoot.addEventListener("keydown", event => {
    if (sceneHelpDialog.open) return;

    if (event.key === "Escape" && sceneOnly) {
      event.preventDefault();
      setSceneOnly(false);
    }
  });

  refreshFullscreenButton();

  $("review").addEventListener("click", () => {
    $("review-content").textContent =
      JSON.stringify(sandbox.createProposal(), null, 2);
    panelManager.show("#review-panel");
  });

  $("close-review").addEventListener(
    "click",
    () => panelManager.hide("#review-panel")
  );

  $("cancel-proposal").addEventListener(
    "click",
    () => panelManager.hide("#review-panel")
  );

  $("confirm-proposal").addEventListener("click", () => {
    try {
      viewerCoordinator.requireAuthority(
        "publicar uma proposta"
      );
    } catch (error) {
      showError(error);
      return;
    }
    const proposal = sandbox.createProposal();
    const result = region.acceptProposal(proposal);

    $("review-content").textContent =
      JSON.stringify({ proposal, result }, null, 2);

    if (result.accepted) {
      sandbox.rebaseFromRegion();
      panelManager.hide("#review-panel");
    }
  });

  function renderViewerSessions(sessions) {
    const root = $("viewer-session-list");
    root.replaceChildren();
    for (const session of sessions) {
      const label = documentRoot.createElement("label");
      label.className = "viewer-session-choice";
      const input = documentRoot.createElement("input");
      input.type = "radio";
      input.name = "viewer-session";
      input.value = session.sandboxId;
      input.checked = Boolean(session.current);
      const name = documentRoot.createElement("strong");
      name.textContent =
        `${session.projectName}${session.current ? " · atual" : ""}`;
      const details = documentRoot.createElement("small");
      const authority = session.authorityAvailable
        ? "autoridade ativa"
        : "assumindo autoridade";
      details.textContent =
        `${session.viewerCount} viewer(s) · ${session.objectCount} objeto(s) · ` +
        `revisão ${session.revision} · ${authority} · ` +
        session.sandboxId;
      label.append(input, name, details);
      root.append(label);
    }
    if (!root.querySelector("input:checked")) {
      root.querySelector("input")?.click();
    }
  }

  workspaceShell = new WorkspaceShell({
    root: documentRoot,
    configuration: uiConfiguration,
    panelManager,
    storage: (() => { try { return browserWindow.localStorage; } catch { return null; } })(),
    onPanelVisibility: (panelId, visible) => {
      if (panelId === "inspector-panel") objectInspector.setActive(visible && !sceneOnly && latestGame.state !== "running");
    }
  });
  setGamePresentation(latestGame);
  renderGamePlayerPresentation(latestGamePresentation);
  uiRefresh.flushNow("initial");
  refreshCameraObjects();

  const disposeMaterialsM2=mountMaterialInspectorM2({runtime,root:$("inspector-form"),documentRoot});
  const nativeMaterialRoot=documentRoot.querySelector("#mesh-edit-panel .edit-material-settings");
  const disposeNativeMaterialsM3=nativeMaterialRoot ? mountMaterialInspectorM2({runtime,root:nativeMaterialRoot,documentRoot,native:true}) : ()=>{};
  const openConsoleCommandUi4=(id,args,isQuery=false)=>{
    const input=$("console-input");
    const native=isQuery ? `runtime query ${id}` : formatRuntimeCommandForConsole(id);
    // Reuse the native formatter. Replace only a recognized empty JSON argument.
    const hasEmptyArgs=/\{\s*\}\s*$/.test(native);
    input.value=!isQuery&&args&&hasEmptyArgs ? native.replace(/\{\s*\}\s*$/,JSON.stringify(args)) : native;
    panelManager.show("#console-panel");
    input.focus();
    input.setSelectionRange?.(input.value.length,input.value.length);
    if(!isQuery&&args&&!hasEmptyArgs) showNotice("Comando aberto; os argumentos JSON estão no painel de distribuição. Consulte help.");
    return isQuery||hasEmptyArgs;
  };
  const scatterModelMemoryUi4={ids:[]};
  const disposeScatterS1=mountSurfaceScatterS1({runtime,root:$("inspector-form"),documentRoot,openConsoleCommand:openConsoleCommandUi4,modelMemory:scatterModelMemoryUi4});
  const disposeNativeScatterS1=nativeMaterialRoot ? mountSurfaceScatterS1({runtime,root:nativeMaterialRoot,documentRoot,openConsoleCommand:openConsoleCommandUi4,modelMemory:scatterModelMemoryUi4}) : ()=>{};
  const openScatterUi4=()=>{
    const selection=runtime.query("selection.snapshot");
    if(!selection?.members?.length){showNotice("Selecione um objeto ou uma superfície primeiro.");return;}
    const nativeMesh=Boolean(latestMeshEdit.active);
    if(nativeMesh) openEditWorkspace();
    else {panelManager.show("#inspector-panel");objectInspector.setActive(true);}
    const target=(nativeMesh?nativeMaterialRoot:$("inspector-form"))?.querySelector("[data-surface-scatter-ui4]");
    if(!target){showNotice("Distribuição procedural indisponível neste contexto.");return;}
    for(let ancestor=target;ancestor;ancestor=ancestor.parentElement)if(ancestor.tagName==="DETAILS")ancestor.open=true;
    browserWindow.requestAnimationFrame(()=>target.querySelector("summary")?.scrollIntoView({block:"start",inline:"nearest"}));
  };
  uiActions.register("surface.scatter.panel.open",openScatterUi4,{label:"Distribuição procedural de superfície",metadata:{category:"interface"}});
  const disposeMobileWorkspaceUi4=mountMobileWorkspaceUi4({documentRoot,openScatter:openScatterUi4});
  const initialSelection = runtime.query("selection.snapshot");
  runtime.emit("selection.changed", initialSelection);
  runtime.emit("editor.changed", runtime.query("editor.snapshot"));

  return Object.freeze({
    ready: recoveryReady,
    dispose() {
      clearInterval(developerTimer);
      clearTimeout(statusTimer);
      unsubscribeEditor();
      unsubscribeMeshEdit();
      unsubscribeGame();
      unsubscribeGamePresentation();
      unsubscribeCharacterAnimation();
      unsubscribeMeasurement();
      unsubscribeSelection();
      disposeMobileWorkspaceUi4();
      disposeMaterialsM2();
      disposeNativeMaterialsM3();
      disposeScatterS1();
      disposeNativeScatterS1();
      unsubscribeWorld();
      unsubscribeViewer();
      unsubscribeCameraObjects();
      unsubscribeViewerInstances();
      unsubscribeInstall();
      disconnectUiDiagnostics();
      commandPalette.dispose();
      resourcePalette.dispose();
      workspaceShell.dispose();
      uiActions.dispose();
      uiRefresh.dispose();
      pwaInstallController?.dispose();
      marquee.dispose();
      document.removeEventListener(
        "fullscreenchange",
        refreshFullscreenButton
      );
      browserWindow.removeEventListener("keydown", onGameKeyDown, true);
      browserWindow.removeEventListener("keyup", onGameKeyUp, true);
      browserWindow.removeEventListener("blur", onGameBlur);
      documentRoot.removeEventListener("gb-reset-input172", onGameContextReset172);
      gameCanvas.removeEventListener("pointerdown", onGameLookStart);
      gameCanvas.removeEventListener("pointermove", onGameLookMove);
      gameCanvas.removeEventListener("pointerup", onGameLookEnd);
      gameCanvas.removeEventListener("pointercancel", onGameLookEnd);
      for (const [element, name, listener] of gameControlListeners) {
        element.removeEventListener(name, listener);
      }
      gameCanvas.removeEventListener("contextmenu", suppressViewportContextMenu, true);
      disposeFormFieldHints?.();
      toolbarBinding.dispose();
      panelManager.dispose();
      sandboxRecovery.dispose();
      browserWindow.removeEventListener("pagehide", prepareGamePageExit);
      browserWindow.removeEventListener(
        "pagehide",
        releaseViewerSession
      );
      documentRoot.removeEventListener(
        "visibilitychange",
        flushHiddenRecovery
      );
    }
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

async function copyText(text, button) {
  const value = String(text ?? "");
  if (!value) return false;

  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const temporary = document.createElement("textarea");
    temporary.value = value;
    temporary.style.position = "fixed";
    temporary.style.opacity = "0";
    document.body.appendChild(temporary);
    temporary.select();
    document.execCommand("copy");
    temporary.remove();
  }

  const original = button.textContent;
  button.textContent = "Copiado";
  setTimeout(() => { button.textContent = original; }, 900);
  return true;
}
