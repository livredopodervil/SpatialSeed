import {
  shouldStartDefaultDemoAfterRecovery
} from "../../packages/platform-web/src/index.js?build=20261203-p1c2-storage-r1";

const $ = id => document.getElementById(id);

export async function startApplication(
  buildInfo,
  uiConfiguration,
  {
    applicationDefinition,
    runtimeExtensions = [],
    pwaInstallController = null
  } = {}
) {
  const buildKey=encodeURIComponent(buildInfo.build);
  const revisionKey=encodeURIComponent(buildInfo.revision ?? buildInfo.build);
  bootStage("Importação do runtime e interface", 60);
  const [runtimeModule,interfaceModule]=await Promise.all([
    import(`./bootstrap/createWebRuntime.js?build=${buildKey}&revision=${revisionKey}`),
    import(`./bootstrap/bindWebInterface.js?build=${buildKey}&revision=${revisionKey}`)
  ]);

  bootStage("Construção do runtime e WebGL", 70);
  const application = await runtimeModule.createWebRuntime({
    canvas: $("world"),
    outlineRoot: $("outline-content"),
    geometryCreationRoot: $("geometry-create-panel"),
    experimentPanelRoot: $("experiment-panel"),
    animationPanelRoot: $("animation-panel"),
    viewerRenderPanelRoot: $("viewer-render-panel-root"),
    meshEditPanelRoot: $("mesh-edit-panel"),
    editHudRoot: $("edit-hud"),
    procedureEditorRoot: $("procedure-editor-root"),
    procedureCatalogUiRoot: $("procedure-catalog-ui-root"),
    inspectorRoot: $("inspector-panel"),
    buildInfo,
    uiConfiguration,
    runtimeExtensions
  });

  bootStage("Interface e recuperação de sessão", 80);
  const interfaceBinding = interfaceModule.bindWebInterface({
    ...application,
    uiConfiguration,
    pwaInstallController
  });
  const recoveryStatus = await interfaceBinding.ready;
  bootStage("Sessão recuperada", 85);

  try {
    await application.runtime.execute("interaction.event.emit", {
      type: "app.start"
    });
  } catch (error) {
    console.warn("Uma ação de inicialização da aplicação falhou.", error);
    application.runtime.emit("interaction.failed", {
      event: "app.start",
      error: String(error?.message ?? error)
    });
  }

  const defaultDemoLaunch = application.web?.defaultDemoLaunch ?? null;
  if (shouldStartDefaultDemoAfterRecovery(
    defaultDemoLaunch,
    recoveryStatus
  )) {
    try {
      await application.runtime.execute("game.start", {
        characterId: defaultDemoLaunch.characterId,
        config: defaultDemoLaunch.config ?? {},
        camera: defaultDemoLaunch.camera ?? {},
        controls: defaultDemoLaunch.controls ?? {}
      });
      application.runtime.emit("demo.started", {
        project: defaultDemoLaunch.project ?? null,
        characterId: defaultDemoLaunch.characterId
      });
    } catch (error) {
      console.warn("Projeto demo aberto, mas o modo jogo não pôde iniciar.", error);
      application.runtime.emit("demo.start.failed", {
        characterId: defaultDemoLaunch.characterId,
        error: String(error?.message ?? error)
      });
    }
  }

  application.runtime.onDispose(() =>
    interfaceBinding.dispose()
  );

  bootStage("API disponível", 90);
  window.__SPATIAL_SEED__ = Object.freeze({
    build: buildInfo.build,
    version: buildInfo.version,
    channel: buildInfo.channel,
    application: applicationDefinition?.id ?? null,
    applicationRole: applicationDefinition?.role ?? null,
    apiVersion: application.runtime.constructor.apiVersion,
    execute: (id, args) =>
      application.runtime.execute(id, args),
    query: (id, args) =>
      application.runtime.query(id, args),
    subscribe: (type, listener) =>
      application.runtime.subscribe(type, listener),
    capabilities: () =>
      application.runtime.capabilities(),
    metrics: () =>
      application.runtime.metrics(),
    dispose: () =>
      application.runtime.dispose()
  });
  if ($("stage-open")) {
    const {bindStageInterface}=await import("./systems/stage-ui.js");
    application.runtime.onDispose(bindStageInterface(application));
  }
  if (document.documentElement.classList.contains("ss-player-frame")) {
    const { bindPlayerFrame } = await import("./player/frame.mjs");
    application.runtime.onDispose(bindPlayerFrame(application));
  }
  return application;
}

function bootStage(stage, percent) {
  const detail = {stage, percent, ms: Math.round(performance.now()), url: location.href, controller: navigator.serviceWorker?.controller?.scriptURL ?? null};
  window.__SS_BOOT_PROGRESS__ = detail;
  window.__SS_BOOT_AUDIT__?.mark(detail);
  if (parent !== window) parent.postMessage({type:"spatialseed.boot", ...detail}, location.origin);
}
