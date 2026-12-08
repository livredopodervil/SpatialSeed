const CREATION_STORAGE_KEY = "spatialseed.edit.creation-material.v1";

export class MeshEditPanel {
  static apiVersion = "mesh-edit-panel-v11";
  #creationReferencesSource = null;
  #referenceOptionsSource = null;
  #referenceById = new Map();

  constructor({
    root,
    query,
    execute,
    subscribe,
    subscribeContext = null,
    subscribeSketch = null,
    subscribePlanarSketch = null,
    subscribeToolParameters = null,
    subscribeToolWorkspace = null
  }) {
    if (!root) throw new TypeError("MeshEditPanel exige root.");
    this.root = root;
    this.query = query;
    this.execute = execute;
    this.latest = null;
    this.creationDefaults = loadCreationDefaults();
    this.geometryCatalog = this.query("geometry.catalog") ?? [];
    this.brushGeometryRenderKey = null;
    this.toolDefinitions = (
      this.query("authoring.tools.list", { includeUnavailable: true }) ?? []
    ).filter(definition => definition.operations?.parameters);
    this.parameterToolId = "draw.tube";
    this.unsubscribeToolParameters = null;
    this.unsubscribeToolWorkspace = null;
    this.unsubscribe = subscribe?.(snapshot => this.refresh(snapshot)) ?? null;
    this.unsubscribeContext = subscribeContext?.(() => this.refresh()) ?? null;
    this.unsubscribeSketch = subscribeSketch?.(snapshot =>
      this.#receiveSketchSnapshot(snapshot)
    ) ?? null;
    this.unsubscribePlanarSketch = subscribePlanarSketch?.(snapshot =>
      this.#receivePlanarSketchSnapshot(snapshot)
    ) ?? null;
    this.onKeyDown = event => this.#handleShortcut(event);
    this.onGeometryDefaultChanged = event => {
      const type = event.detail?.type;
      const catalog = this.query("geometry.catalog") ?? [];
      if (!catalog.some(item => item.type === type)) return;
      this.creationDefaults = { ...this.creationDefaults, geometryType: type };
      localStorage.setItem(
        CREATION_STORAGE_KEY,
        JSON.stringify(this.creationDefaults)
      );
      const select = this.root.querySelector("#edit-create-geometry");
      if (select) select.value = type;
    };
    document.addEventListener("keydown", this.onKeyDown, true);
    globalThis.addEventListener?.(
      "spatialseed:geometry-default-changed",
      this.onGeometryDefaultChanged
    );
    this.#bind();
    this.#bindCreationMaterial();
    this.#bindSectionConfiguration();
    this.#bindToolParameterPanel();
    this.#bindBrushGeometryParameters();
    this.unsubscribeToolParameters = subscribeToolParameters?.(() => {
      this.#refreshToolParameterPanel();
      this.#restoreRememberedToolControls();
      this.#renderBrushGeometryParameters();
    }) ?? null;
    this.unsubscribeToolWorkspace = subscribeToolWorkspace?.(() => {
      this.#refreshToolParameterPanel();
    }) ?? null;
    this.#restoreRememberedToolControls();
    this.#renderBrushGeometryParameters();
    this.refresh();
  }

  refresh(snapshot = null) {
    const state = snapshot ?? this.query("mesh.edit.status");
    const context = this.query("edit.context.status");
    const references = this.query("path.references.list", {
      includeSelection: false
    }) ?? [];
    const selection = this.query("selection.snapshot");
    const activeObjectId = selection.activeMember?.objectId ?? null;
    const selectedReference = activeObjectId
      ? this.query("path.references.list", {
          includeSelection: false,
          ids: [activeObjectId]
        })?.[0] ?? null
      : null;
    const sketch = this.query("path.sketch.status");
    const planar = this.query("planar.sketch.status");
    const placement = this.query("object.placement.status");
    const transform = this.query("viewer.transform.settings");
    this.latest = state;
    this.latestContext = context;
    this.latestReferences = references;
    this.latestSelection = selection;
    this.latestActiveReference = selectedReference;
    this.latestSketch = sketch;
    this.latestPlanarSketch = planar;
    this.#refreshCreationReferences();
    const active = Boolean(state.active);
    this.#refreshReferenceSelects(references, selectedReference);
    this.root.dataset.active = active ? "true" : "false";
    this.root.dataset.subjectLevel = context.subjectLevel;
    for (const button of this.root.querySelectorAll("[data-edit-workspace-subject]")) {
      button.dataset.active = button.dataset.editWorkspaceSubject === context.subjectLevel
        ? "true"
        : "false";
    }
    for (const button of this.root.querySelectorAll("[data-edit-workspace-tool]")) {
      button.dataset.active = button.dataset.editWorkspaceTool === context.tool
        ? "true"
        : "false";
    }
    for (const button of this.root.querySelectorAll("[data-edit-workspace-selection]")) {
      button.dataset.active = button.dataset.editWorkspaceSelection === context.selectionOperation
        ? "true"
        : "false";
    }
    for (const button of this.root.querySelectorAll(
      "[data-edit-workspace-selection-gesture]"
    )) {
      button.dataset.active =
        context.areaSelection &&
        button.dataset.editWorkspaceSelectionGesture ===
          context.selectionGestureMode
          ? "true"
          : "false";
    }
    this.#element("edit-workspace-area").checked = Boolean(context.areaSelection);
    this.#element("edit-workspace-selection-radius").value =
      String(context.selectionBrushRadius ?? 24);
    this.#element("edit-workspace-multi").checked = Boolean(context.multiSelect);
    this.#element("edit-workspace-keep-tool").checked = Boolean(context.keepToolActive);
    this.#element("edit-workspace-object").disabled = active;
    for (const id of [
      "edit-workspace-duplicate",
      "edit-workspace-group", "edit-workspace-ungroup",
      "edit-workspace-pivot", "edit-workspace-undo-global",
      "edit-workspace-redo-global"
    ]) {
      this.#element(id).disabled = active;
    }
    this.#element("edit-workspace-repeat").disabled = !context.canRepeat;
    this.#element("edit-workspace-delete").disabled = false;
    const modeLabels = { vertex: "vértices", edge: "arestas", face: "faces" };
    this.#text("mesh-edit-status", active
      ? `${state.objectName}${state.pathControlMode ? " — caminho gerador" : ""} — ${state.selectedCount}/${
          state.componentMode === "vertex"
            ? state.vertexCount
            : state.componentMode === "edge"
              ? state.edgeCount
              : state.faceCount
        } ${modeLabels[state.componentMode]}`
      : state.reason ?? "Selecione exatamente um objeto para editar.");
    this.#text("mesh-edit-details", active
      ? `Fonte: ${state.sourceType}; vértices: ${state.vertexCount}; únicos: ${state.uniqueVertexCount}; arestas: ${state.edgeCount}; faces: ${state.faceCount}; contorno: ${state.boundaryEdgeCount ?? 0}; soltas: ${state.looseEdgeCount ?? 0}; não manifold: ${state.nonManifoldEdgeCount ?? 0}; frame: ${state.frameMode}; restrição: ${state.constraint}; influência: ${state.affectedCount ?? state.selectedVertexCount} vértices; histórico interno: ${state.undoDepth}/${state.redoDepth}; ${state.dirty ? "modificada" : "sem alterações"}${state.stale ? "; mundo alterado externamente — cancele" : ""}.`
      : "A malha é isolada no viewer e só se torna BufferGeometry persistente quando uma alteração é aplicada.");

    for (const id of this.#activeControlIds()) {
      this.#element(id).disabled = !active;
    }
    for (const id of this.#objectPathControlIds()) {
      this.#element(id).disabled = active || Boolean(sketch.active);
    }
    this.#element("path-from-selection-create").disabled = !active;
    this.#element("path-sketch-begin").disabled = active || Boolean(sketch.active);
    this.#element("path-sketch-cancel").disabled = !sketch.active;
    this.#element("mesh-enter").disabled = active || !state.canEnter;
    this.#element("mesh-commit").disabled = !active || Boolean(state.stale);
    this.#element("mesh-undo").disabled = !active || !state.canUndo;
    this.#element("mesh-redo").disabled = !active || !state.canRedo;

    this.#element("mesh-frame-viewer").dataset.active =
      context.frameMode === "viewer" ? "true" : "false";
    this.#element("mesh-frame-world").dataset.active =
      context.frameMode === "world" ? "true" : "false";
    this.#element("mesh-frame-local").dataset.active =
      context.frameMode === "local" ? "true" : "false";
    this.#element("edit-plane-lock").dataset.active =
      context.planeLock ? "true" : "false";
    this.#element("edit-work-plane-lock").dataset.active =
      context.authoringPlane ? "true" : "false";
    this.#element("drawing-plane-lock").dataset.active =
      context.authoringPlane ? "true" : "false";
    this.#element("edit-point-lock").dataset.active =
      context.pointLock ? "true" : "false";

    for (const button of this.root.querySelectorAll("[data-mesh-constraint]")) {
      button.dataset.active = button.dataset.meshConstraint === state.constraint
        ? "true"
        : "false";
    }

    for (const button of this.root.querySelectorAll("[data-mesh-mode]")) {
      button.dataset.active = button.dataset.meshMode === state.componentMode
        ? "true"
        : "false";
    }
    const display = state.display ?? {};
    this.#element("mesh-show-vertices").checked = display.vertices ?? true;
    this.#element("mesh-show-edges").checked = display.edges ?? true;
    this.#element("mesh-show-faces").checked = display.faces ?? true;
    this.#element("mesh-xray").checked = display.xray ?? true;
    const topologyOptions = state.topologyOptions ?? {};
    this.#element("mesh-topology-manifold").checked = topologyOptions.manifoldOnly ?? true;
    this.#element("mesh-topology-cleanup").checked = topologyOptions.removeUnused ?? true;
    this.#element("mesh-topology-auto-normals").checked = topologyOptions.autoNormals ?? true;
    this.#element("mesh-topology-boundary").checked = topologyOptions.preserveBoundary ?? true;

    this.#element("mesh-weld").checked = state.weldCoincident ?? true;
    this.#element("mesh-occlusion").checked = state.occlusion ?? true;
    const snap = state.snap ?? {};
    this.#element("mesh-snap-enabled").checked = Boolean(snap.enabled);
    this.#value("mesh-snap-mode", snap.mode ?? "auto");
    this.#value("mesh-snap-scope", snap.scope ?? "active");
    this.#value("mesh-snap-anchor", snap.anchor ?? "active");
    this.#value("mesh-snap-tolerance", snap.tolerancePixels ?? 18);
    this.#element("mesh-snap-self").checked = Boolean(snap.self);
    this.#text("mesh-snap-diagnostic", state.snapCandidate
      ? `Alvo: ${state.snapCandidate.type}; objeto: ${state.snapCandidate.objectId}; score: ${Number(state.snapCandidate.score).toFixed(3)}.`
      : "Sem alvo de snap.");
    const deformation = state.deformation ?? {};
    this.#element("mesh-deform-live").checked = deformation.enabled ?? true;
    this.#value("mesh-deform-radius", deformation.radius ?? 5);
    this.#value("mesh-deform-metric", deformation.metric ?? "geodesic");
    this.#value("mesh-deform-axis", deformation.axis ?? "x");
    this.#value("mesh-deform-falloff", deformation.falloff ?? "smooth");
    this.#value(
      "mesh-deform-damping",
      deformation.elastic?.damping ?? 2.5
    );
    this.#value(
      "mesh-deform-frequency",
      deformation.elastic?.frequency ?? 3
    );
    this.#value(
      "mesh-deform-falloff-expression",
      deformation.falloffExpression ?? "1-smoothstep(0,1,q)"
    );
    if (state.active) {
      this.#element("mesh-deform-variables").value = JSON.stringify(
        deformation.variables ?? {}
      );
    }
    this.#refreshTransformSettings(transform);
    this.#refreshSketchStatus(sketch);
    this.#refreshPlanarSketchStatus(planar);
    this.#element("edit-create-object").dataset.active = placement.active ? "true" : "false";
    this.#element("edit-cancel-placement").disabled = !placement.active;
    const selectedPath = selectedReference?.geometryType === "tube";
    this.#element("path-convert-bezier").disabled =
      active || !selectedPath || selectedReference?.curveType === "bezier";
    this.#element("path-edit-controls").disabled = active || !selectedPath || !state.canEnter;
    this.#element("edit-workspace-face").disabled = Boolean(state.pathControlMode);
    this.#applyAdaptiveVisibility(state, context);
    this.#refreshToolParameterPanel();
  }

  #receiveSketchSnapshot(sketch) {
    const activeChanged =
      Boolean(this.latestSketch?.active) !== Boolean(sketch?.active);
    this.latestSketch = sketch;
    this.#refreshSketchStatus(sketch);
    if (activeChanged) this.refresh();
  }

  #receivePlanarSketchSnapshot(planar) {
    const activeChanged =
      Boolean(this.latestPlanarSketch?.active) !== Boolean(planar?.active);
    this.latestPlanarSketch = planar;
    this.#refreshPlanarSketchStatus(planar);
    if (activeChanged) this.refresh();
  }

  #refreshPlanarSketchStatus(planar = {}) {
    for (const button of this.root.querySelectorAll(
      "[data-planar-workspace-tool]"
    )) {
      button.dataset.active =
        planar.active &&
        button.dataset.planarWorkspaceTool === planar.mode
          ? "true"
          : "false";
      button.disabled = Boolean(this.latest?.active || planar.committing);
    }
    this.#element("planar-sketch-finish").disabled =
      !planar.active || !planar.canFinish || planar.committing;
    this.#element("planar-sketch-back").disabled =
      !planar.active || planar.mode !== "polyline" ||
      planar.pointCount < 1 || planar.committing;
    this.#element("planar-sketch-cancel").disabled = !planar.active;
    this.#element("planar-edit-selected").disabled =
      Boolean(planar.active || this.latest?.active);
    this.#text(
      "planar-sketch-status",
      planar.active
        ? `${
            planar.mode === "polyline"
              ? `Polilinha: ${planar.pointCount} ponto(s)`
              : `Ferramenta ${planar.mode}`
          } no plano ${
            planar.frame?.source?.type ??
            planar.frame?.source ??
            "ativo"
          }${planar.committing ? "; publicando…" : ""}${
            planar.error ? `; ${planar.error}` : ""
          }.`
        : "Escolha uma ferramenta e desenhe no plano ativo."
    );
  }

  #refreshSketchStatus(sketch = {}) {
    const source = sketch.sourceName
      ? `; fonte: ${sketch.sourceName}`
      : "";
    const spacing = Number.isFinite(sketch.resolvedSpacing)
      ? `; distância: ${Number(sketch.resolvedSpacing).toFixed(3)}`
      : "";
    const plane = sketch.resolvedPlaneSource ?? sketch.frame?.source ?? null;
    const planeText = plane ? `; plano efetivo: ${drawingPlaneSourceLabel(plane)}` : "";
    this.#text(
      "path-sketch-status",
      sketch.active
        ? `${sketchModeLabel(sketch.mode)}: ${sketch.pointCount} pontos; preview ${
            sketch.previewCount ?? 0
          }${sketch.previewTruncated ? " (limite visual)" : ""}${
            source
          }${spacing}${planeText}; solte para confirmar uma única ação. Esc cancela.`
        : sketch.error
          ? sketch.error
          : "Desenho inativo."
    );
  }

  #bindCreationMaterial() {
    const catalog = this.geometryCatalog;
    const geometrySelect = this.#element("edit-create-geometry");
    geometrySelect.replaceChildren(...catalog.map(description => {
      const option = document.createElement("option");
      option.value = description.type;
      option.textContent = description.label;
      return option;
    }));
    const brushGeometrySelect = this.#element("path-sketch-geometry");
    brushGeometrySelect.replaceChildren(...catalog.map(description => {
      const option = document.createElement("option");
      option.value = description.type;
      option.textContent = description.label;
      return option;
    }));
    if (catalog.some(item => item.type === this.creationDefaults.geometryType)) {
      geometrySelect.value = this.creationDefaults.geometryType;
    }

    const map = {
      color: "edit-material-color-text",
      model: "edit-material-model",
      opacity: "edit-material-opacity",
      roughness: "edit-material-roughness",
      metalness: "edit-material-metalness",
      transmission: "edit-material-transmission",
      ior: "edit-material-ior",
      thickness: "edit-material-thickness",
      dispersion: "edit-material-dispersion",
      clearcoat: "edit-material-clearcoat",
      envMapIntensity: "edit-material-env",
      lightType: "edit-light-type",
      lightIntensity: "edit-light-intensity",
      lightDistance: "edit-light-distance",
      lightDecay: "edit-light-decay",
      lightAngleDeg: "edit-light-angle",
      lightPenumbra: "edit-light-penumbra"
    };
    for (const [key, id] of Object.entries(map)) {
      const value = this.creationDefaults[key];
      if (value !== undefined) this.#element(id).value = String(value);
    }
    this.#element("edit-light-shadow").checked =
      this.creationDefaults.lightCastShadow !== false;
    this.#syncMaterialColor(this.#element("edit-material-color-text").value);
    this.#refreshLightParameterVisibility();

    const save = () => {
      this.creationDefaults = {
        ...this.creationDefaults,
        geometryType: geometrySelect.value,
        color: this.#element("edit-material-color-text").value,
        model: this.#element("edit-material-model").value,
        opacity: this.#number("edit-material-opacity"),
        roughness: this.#number("edit-material-roughness"),
        metalness: this.#number("edit-material-metalness"),
        transmission: this.#number("edit-material-transmission"),
        ior: this.#number("edit-material-ior"),
        thickness: this.#number("edit-material-thickness"),
        dispersion: this.#number("edit-material-dispersion"),
        clearcoat: this.#number("edit-material-clearcoat"),
        envMapIntensity: this.#number("edit-material-env"),
        lightType: this.#element("edit-light-type").value,
        lightIntensity: this.#number("edit-light-intensity"),
        lightDistance: this.#number("edit-light-distance"),
        lightDecay: this.#number("edit-light-decay"),
        lightAngleDeg: this.#number("edit-light-angle"),
        lightPenumbra: this.#number("edit-light-penumbra"),
        lightCastShadow: this.#element("edit-light-shadow").checked,
        placementOrientation: this.#element("edit-create-orientation").value,
        placementSurface: this.#element("edit-create-surface").checked
      };
      localStorage.setItem(CREATION_STORAGE_KEY, JSON.stringify(this.creationDefaults));
    };
    for (const id of Object.values(map).filter(id =>
      !["edit-material-color-text", "edit-light-type"].includes(id)
    )) {
      this.#element(id).addEventListener("change", save);
    }
    geometrySelect.addEventListener("change", save);
    this.#element("edit-create-orientation").value =
      this.creationDefaults.placementOrientation ?? "frame";
    this.#element("edit-create-surface").checked =
      this.creationDefaults.placementSurface !== false;
    this.#element("edit-create-orientation").addEventListener("change", save);
    this.#element("edit-create-surface").addEventListener("change", save);
    this.#element("edit-light-type").addEventListener("change", () => {
      this.#refreshLightParameterVisibility();
      save();
    });
    this.#element("edit-light-shadow").addEventListener("change", save);
    this.#element("edit-material-color").addEventListener("input", event => {
      this.#syncMaterialColor(event.target.value);
      save();
    });
    this.#element("edit-material-color-text").addEventListener("change", event => {
      try {
        this.#syncMaterialColor(event.target.value);
        save();
        this.#text("mesh-edit-error", "");
      } catch (error) {
        this.#text("mesh-edit-error", error.message);
        this.#syncMaterialColor(this.creationDefaults.color ?? "#6699cc");
      }
    });

    this.#element("edit-create-object").addEventListener("click", () => {
      const description = catalog.find(item => item.type === geometrySelect.value);
      if (!description) return;
      const reference = this.#creationReference();
      const mode = this.#element("edit-create-reference-mode").value;
      const orientation = this.#element("edit-create-orientation").value;
      this.#execute("object.placement.begin", {
        geometry: Object.fromEntries([
          ["type", description.type],
          ...description.parameters.map(parameter => [parameter.id, structuredClone(parameter.default)])
        ]),
        positionMode: reference && ["position", "position-rotation"].includes(mode)
          ? "reference"
          : "pointer",
        referencePosition: reference?.position ?? [0, 0, 0],
        orientationMode: reference && ["rotation", "position-rotation"].includes(mode)
          ? "reference"
          : (orientation === "reference" ? "frame" : orientation),
        rotation: reference && ["rotation", "position-rotation"].includes(mode)
          ? [...reference.rotation]
          : [0, 0, 0, 1],
        color: this.#element("edit-material-color-text").value,
        surface: this.#element("edit-create-surface").checked,
        materialPatch: this.#materialPatch()
      });
      save();
    });
    this.#click("edit-cancel-placement", "object.placement.cancel");
    this.#element("edit-create-light").addEventListener("click", () => {
      const reference = this.#creationReference();
      const mode = this.#element("edit-create-reference-mode").value;
      this.#execute("light.create", {
        type: this.#element("edit-light-type").value,
        position: reference && ["position", "position-rotation"].includes(mode)
          ? [...reference.position]
          : [0, 3, 0],
        rotation: reference && ["rotation", "position-rotation"].includes(mode)
          ? [...reference.rotation]
          : [0, 0, 0, 1],
        color: this.#element("edit-material-color-text").value,
        intensity: this.#number("edit-light-intensity"),
        distance: this.#number("edit-light-distance"),
        decay: this.#number("edit-light-decay"),
        angleDeg: this.#number("edit-light-angle"),
        penumbra: this.#number("edit-light-penumbra"),
        castShadow: this.#element("edit-light-shadow").checked
      });
      save();
    });
    this.#element("edit-light-apply").addEventListener("click", () => {
      this.#applyLightDefaults();
      save();
    });
    this.#element("edit-light-read").addEventListener("click", () => {
      try {
        this.#readLightFromSelection();
        save();
        this.#text("mesh-edit-error", "");
      } catch (error) {
        this.#text("mesh-edit-error", error.message);
      }
    });
    this.#element("edit-material-apply").addEventListener("click", () => {
      this.#applyMaterialDefaults();
      save();
    });
    this.#element("edit-material-read").addEventListener("click", () => {
      try {
        this.#readMaterialFromSelection();
        save();
        this.#text("mesh-edit-error", "");
      } catch (error) {
        this.#text("mesh-edit-error", error.message);
      }
    });
    this.#element("edit-open-advanced-create").addEventListener("click", () => {
      this.root.dispatchEvent(new CustomEvent("spatialseed:open-geometry-create", {
        bubbles: true
      }));
    });
  }

  #refreshCreationReferences() {
    const select = this.#element("edit-create-reference");
    const objects = this.query("scene.objects.list") ?? [];
    if (objects === this.#creationReferencesSource) return;
    const previous = select.value;
    if (isAppendOnlyList(this.#creationReferencesSource, objects)) {
      select.append(...objects
        .slice(this.#creationReferencesSource.length)
        .map(object => this.#sceneObjectOption(object)));
      this.#creationReferencesSource = objects;
      return;
    }
    select.replaceChildren(...[
      { id: "", name: "Nenhum; usar valores padrão", kind: "" },
      ...objects
    ].map(object => this.#sceneObjectOption(object)));
    if ([...select.options].some(option => option.value === previous)) {
      select.value = previous;
    }
    this.#creationReferencesSource = objects;
  }

  #sceneObjectOption(object) {
    const option = this.root.ownerDocument.createElement("option");
    option.value = object.id;
    option.textContent = object.id
      ? `${object.name ?? object.id} · ${object.kind}`
      : object.name;
    return option;
  }

  #bindBrushGeometryParameters() {
    const container = this.#element("path-sketch-geometry-parameters");
    this.#element("path-sketch-geometry").addEventListener("change", () =>
      this.#renderBrushGeometryParameters()
    );
    container.addEventListener("change", () => {
      const description = this.#brushGeometryDescription();
      try {
        const candidate = {
          type: description.type,
          ...Object.fromEntries(description.parameters.map(parameter => [
            parameter.id,
            readBrushGeometryParameter(container, parameter)
          ]))
        };
        const sourceGeometry = this.query(
          "geometry.descriptor.normalize",
          { geometry: candidate }
        ) ?? candidate;
        const next = this.#execute("edit.tool.parameters.set", {
          toolId: "path.sketch",
          patch: {
            geometryType: description.type,
            sourceGeometry
          }
        });
        if (!next) {
          this.brushGeometryRenderKey = null;
          this.#renderBrushGeometryParameters();
          return;
        }
        this.#text("mesh-edit-error", "");
        this.#text(
          "path-sketch-geometry-status",
          `${description.label}: parâmetros aplicados ao preview e lembrados.`
        );
      } catch (error) {
        this.#text("mesh-edit-error", error.message);
        this.brushGeometryRenderKey = null;
        this.#renderBrushGeometryParameters();
      }
    });
  }

  #renderBrushGeometryParameters() {
    const container = this.#element("path-sketch-geometry-parameters");
    const description = this.#brushGeometryDescription();
    const values = this.query("edit.tool.parameters.get", {
      toolId: "path.sketch"
    })?.values ?? {};
    const remembered = values.sourceGeometry;
    const descriptor =
      remembered &&
      typeof remembered === "object" &&
      !Array.isArray(remembered) &&
      remembered.type === description.type
        ? remembered
        : defaultBrushGeometryDescriptor(description);
    const renderKey = JSON.stringify([description.type, descriptor]);
    if (renderKey === this.brushGeometryRenderKey &&
        container.childElementCount > 0) {
      return;
    }
    this.brushGeometryRenderKey = renderKey;
    container.replaceChildren(...description.parameters.map(parameter =>
      createBrushGeometryParameterField(
        this.root.ownerDocument,
        parameter,
        descriptor[parameter.id] ?? parameter.default
      )
    ));
    this.#text(
      "path-sketch-geometry-status",
      `${description.label}: ${description.parameters.length} parâmetro${
        description.parameters.length === 1 ? "" : "s"
      } do provider.`
    );
  }

  #brushGeometryDescription() {
    const type = this.#element("path-sketch-geometry").value;
    const description = this.geometryCatalog.find(item =>
      item.type === type
    );
    if (!description) {
      throw new Error(`Geometria não registrada para o pincel: ${type}.`);
    }
    return description;
  }

  #creationReference() {
    const id = this.#element("edit-create-reference").value;
    if (!id) return null;
    return this.query("scene.object.get", { id }) ?? null;
  }

  #syncMaterialColor(value) {
    const color = normalizeColor(value);
    this.#element("edit-material-color").value = color;
    this.#element("edit-material-color-text").value = color;
  }

  #materialPatch() {
    return {
      "appearance.model": this.#element("edit-material-model").value,
      "appearance.color": normalizeColor(this.#element("edit-material-color-text").value),
      "appearance.opacity": this.#number("edit-material-opacity"),
      "appearance.transparent": this.#number("edit-material-opacity") < 1,
      "appearance.roughness": this.#number("edit-material-roughness"),
      "appearance.metalness": this.#number("edit-material-metalness"),
      "appearance.transmission": this.#number("edit-material-transmission"),
      "appearance.ior": this.#number("edit-material-ior"),
      "appearance.thickness": this.#number("edit-material-thickness"),
      "appearance.dispersion": this.#number("edit-material-dispersion"),
      "appearance.clearcoat": this.#number("edit-material-clearcoat"),
      "appearance.envMapIntensity": this.#number("edit-material-env")
    };
  }

  #applyMaterialDefaults() {
    return this.#execute("selection.properties.set", {
      patch: this.#materialPatch(),
      targetScope: "renderables"
    });
  }

  #lightPatch() {
    return {
      "light.type": this.#element("edit-light-type").value,
      "light.color": normalizeColor(this.#element("edit-material-color-text").value),
      "light.intensity": this.#number("edit-light-intensity"),
      "light.distance": this.#number("edit-light-distance"),
      "light.decay": this.#number("edit-light-decay"),
      "light.angleDeg": this.#number("edit-light-angle"),
      "light.penumbra": this.#number("edit-light-penumbra"),
      "light.castShadow": this.#element("edit-light-shadow").checked
    };
  }

  #applyLightDefaults() {
    return this.#execute("selection.properties.set", {
      patch: this.#lightPatch(),
      targetScope: "selection"
    });
  }

  #readLightFromSelection() {
    const inspection = this.query("selection.properties.inspect", {
      targetScope: "selection"
    });
    if (!inspection?.count) throw new Error("Seleção vazia.");
    const fields = {
      "light.type": "edit-light-type",
      "light.color": "edit-material-color-text",
      "light.intensity": "edit-light-intensity",
      "light.distance": "edit-light-distance",
      "light.decay": "edit-light-decay",
      "light.angleDeg": "edit-light-angle",
      "light.penumbra": "edit-light-penumbra",
      "light.castShadow": "edit-light-shadow"
    };
    for (const [propertyId, controlId] of Object.entries(fields)) {
      const property = inspection.properties[propertyId];
      if (property?.status !== "uniform") continue;
      const control = this.#element(controlId);
      if (control.type === "checkbox") control.checked = Boolean(property.value);
      else control.value = String(property.value);
    }
    this.#syncMaterialColor(this.#element("edit-material-color-text").value);
    this.#refreshLightParameterVisibility();
  }

  #refreshLightParameterVisibility() {
    const type = this.#element("edit-light-type").value;
    const visibility = {
      "edit-light-distance": ["point", "spot"].includes(type),
      "edit-light-decay": ["point", "spot"].includes(type),
      "edit-light-angle": type === "spot",
      "edit-light-penumbra": type === "spot",
      "edit-light-shadow": type !== "ambient"
    };
    for (const [id, visible] of Object.entries(visibility)) {
      const control = this.#element(id);
      const container = control.closest("label") ?? control;
      container.hidden = !visible;
      control.disabled = !visible;
    }
  }

  #readMaterialFromSelection() {
    const inspection = this.query("selection.properties.inspect", {
      targetScope: "renderables"
    });
    if (!inspection?.count) throw new Error("Seleção vazia.");
    const fields = {
      "appearance.model": "edit-material-model",
      "appearance.color": "edit-material-color-text",
      "appearance.opacity": "edit-material-opacity",
      "appearance.roughness": "edit-material-roughness",
      "appearance.metalness": "edit-material-metalness",
      "appearance.transmission": "edit-material-transmission",
      "appearance.ior": "edit-material-ior",
      "appearance.thickness": "edit-material-thickness",
      "appearance.dispersion": "edit-material-dispersion",
      "appearance.clearcoat": "edit-material-clearcoat",
      "appearance.envMapIntensity": "edit-material-env"
    };
    for (const [propertyId, controlId] of Object.entries(fields)) {
      const property = inspection.properties[propertyId];
      if (property?.status === "uniform") this.#element(controlId).value = String(property.value);
    }
    this.#syncMaterialColor(this.#element("edit-material-color-text").value);
  }

  activateSelection() {
    const state = this.query("mesh.edit.status");
    this.refresh(state);
    if (state.active || !state.canEnter) return state;
    try {
      const result = this.execute("mesh.edit.enter", { selectAll: false });
      this.#text("mesh-edit-error", "");
      return result;
    } catch (error) {
      this.#text("mesh-edit-error", error.message);
      return this.query("mesh.edit.status");
    }
  }

  dispose() {
    this.unsubscribe?.();
    this.unsubscribeContext?.();
    this.unsubscribeSketch?.();
    this.unsubscribePlanarSketch?.();
    this.unsubscribeToolParameters?.();
    this.unsubscribeToolWorkspace?.();
    document.removeEventListener("keydown", this.onKeyDown, true);
    globalThis.removeEventListener?.(
      "spatialseed:geometry-default-changed",
      this.onGeometryDefaultChanged
    );
  }

  #bindToolParameterPanel() {
    const select = this.#element("edit-tool-parameter-select");
    select.replaceChildren(...this.toolDefinitions.map(definition => {
      const option = this.root.ownerDocument.createElement("option");
      option.value = definition.id;
      option.textContent = `${definition.label} · ${definition.family}`;
      return option;
    }));
    const status = this.query("authoring.tool.status") ?? {};
    const preferred = (status.activeToolIds ?? []).find(id =>
      this.toolDefinitions.some(definition => definition.id === id)
    ) ?? this.parameterToolId;
    if (this.toolDefinitions.some(definition => definition.id === preferred)) {
      this.parameterToolId = preferred;
      select.value = preferred;
    }
    select.addEventListener("change", () => {
      this.parameterToolId = select.value;
      this.#execute("authoring.tool.focus", {
        toolId: this.parameterToolId
      });
      this.#element("edit-tool-parameter-panel").open = true;
      this.#renderToolParameterFields();
    });
    this.#element("edit-tool-apply").addEventListener("click", () => {
      const definition = this.#toolDefinition();
      const continuous = definition?.kind === "continuous";
      const result = this.#execute(
        continuous
          ? "authoring.tool.activate"
          : "authoring.tool.execute",
        continuous
          ? { toolId: this.parameterToolId, options: {} }
          : { toolId: this.parameterToolId }
      );
      if (result) {
        this.#text(
          "edit-tool-parameter-status",
          `${definition?.label ?? "Ferramenta"} ${
            continuous ? "ativada" : "aplicada"
          }.`
        );
      }
    });
    this.#element("edit-tool-parameter-reset").addEventListener("click", () => {
      const result = this.#execute("authoring.tool.parameters.reset", {
        toolId: this.parameterToolId
      });
      if (result?.values) {
        this.#renderToolParameterFields();
        this.#text(
          "edit-tool-parameter-status",
          "Padrões restaurados para esta ferramenta."
        );
      }
    });
    this.#bindRememberedToolControls();
    this.#renderToolParameterFields();
  }

  #refreshToolParameterPanel() {
    const select = this.#element("edit-tool-parameter-select");
    const workspace = this.query("authoring.tool.workspace") ?? {};
    const status = this.query("authoring.tool.status") ?? {};
    const active = (
      workspace.focusedToolId &&
      this.toolDefinitions.some(definition =>
        definition.id === workspace.focusedToolId
      )
        ? workspace.focusedToolId
        : (status.activeToolIds ?? []).find(id =>
      this.toolDefinitions.some(definition => definition.id === id)
        )
    );
    if (active && this.toolDefinitions.some(definition => definition.id === active) &&
        active !== this.parameterToolId) {
      this.parameterToolId = active;
      select.value = active;
      this.#element("edit-tool-parameter-panel").open = true;
      this.#renderToolParameterFields();
      return;
    }
    this.#renderToolInputSlots();
    const result = this.query("authoring.tool.parameters.get", {
      toolId: this.parameterToolId
    });
    if (!result?.values) return;
    for (const control of this.#element("edit-tool-parameter-fields")
      .querySelectorAll("[data-tool-parameter-id]")) {
      if (this.root.ownerDocument.activeElement === control) continue;
      const value = result.values[control.dataset.toolParameterId];
      setParameterControlValue(control, value);
    }
    this.#applyToolParameterVisibility(result.values);
  }

  #renderToolParameterFields() {
    const definition = this.toolDefinitions.find(
      item => item.id === this.parameterToolId
    );
    const container = this.#element("edit-tool-parameter-fields");
    if (!definition) {
      container.replaceChildren();
      this.#element("edit-tool-input-slots").replaceChildren();
      return;
    }
    const result = this.query("authoring.tool.parameters.get", {
      toolId: definition.id
    });
    const values = result?.values ?? {};
    container.replaceChildren(...definition.parameters
      .filter(parameter => !parameter.hidden)
      .map(parameter =>
        this.#toolParameterField(definition, parameter, values)
      ));
    this.#applyToolParameterVisibility(values);
    const futureSchema = Boolean(
      this.query("edit.tool.parameters.status")?.futureSchema
    );
    for (const control of container.querySelectorAll(
      "[data-tool-parameter-id]"
    )) {
      control.disabled = futureSchema;
    }
    this.#element("edit-tool-parameter-reset").disabled = futureSchema;
    this.#text(
      "edit-tool-parameter-status",
      futureSchema
        ? "Uma versão futura gravou estes parâmetros; este build preserva o registro sem alterá-lo."
        : `${definition.label}: alterações válidas são lembradas automaticamente.`
    );
    this.#renderToolInputSlots(definition);
  }

  #renderToolInputSlots(definition = this.#toolDefinition()) {
    const container = this.#element("edit-tool-input-slots");
    if (!definition) {
      container.replaceChildren();
      this.#element("edit-tool-apply").disabled = true;
      return;
    }
    const workspace = this.query("authoring.tool.workspace", {
      toolId: definition.id
    }) ?? { inputs: [], ready: true };
    container.replaceChildren(...(workspace.inputs ?? []).map(input =>
      this.#toolInputField(definition, input)
    ));
    const state = this.query("authoring.tool.status", {
      toolId: definition.id
    })?.state ?? { available: true };
    const apply = this.#element("edit-tool-apply");
    apply.hidden = !definition.operations?.execute;
    apply.disabled = !workspace.ready || !state.available;
    apply.textContent = definition.kind === "continuous"
      ? "Ativar ferramenta"
      : "Aplicar ferramenta";
    if (!workspace.ready || !state.available) {
      this.#text(
        "edit-tool-parameter-status",
        state.reason ?? workspace.reason ?? "Ferramenta indisponível."
      );
    }
  }

  #toolInputField(definition, input) {
    const document = this.root.ownerDocument;
    const field = document.createElement("div");
    field.className = "edit-tool-input-slot";
    const title = document.createElement("span");
    title.textContent = input.label;
    const source = document.createElement("small");
    if (input.binding?.source === "gesture") {
      source.textContent = "Será capturado pelo gesto de desenho.";
      field.append(title, source);
      return field;
    }
    if (input.role === "selection" && !input.compatibleReferences?.length) {
      source.textContent = input.binding
        ? `${input.binding.count} item(ns) na seleção atual.`
        : "Use a seleção do contexto atual.";
      field.append(title, source);
      return field;
    }
    const select = document.createElement("select");
    const automatic = document.createElement("option");
    automatic.value = "";
    automatic.textContent = "Usar seleção automaticamente";
    select.append(automatic, ...(input.compatibleReferences ?? []).map(reference => {
      const option = document.createElement("option");
      option.value = reference.id;
      option.textContent = `${reference.name ?? reference.id}${
        reference.selected ? " · selecionado" : ""
      }`;
      return option;
    }));
    if (input.binding?.source !== "selection" && input.binding?.objectId) {
      select.value = input.binding.objectId;
    }
    const extraction = document.createElement("select");
    const activeReference = (input.compatibleReferences ?? []).find(reference =>
      reference.id === input.binding?.objectId
    );
    const extractions = activeReference?.extractions?.length
      ? activeReference.extractions
      : ["auto"];
    extraction.replaceChildren(...extractions.map(value => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = extractionLabel(value);
      return option;
    }));
    extraction.value = extractions.includes(input.binding?.extraction)
      ? input.binding.extraction
      : "auto";
    extraction.disabled = !input.binding?.objectId;
    select.addEventListener("change", () => {
      if (!select.value) {
        this.#execute("authoring.tool.input.clear", {
          toolId: definition.id,
          inputId: input.id
        });
      } else {
        this.#execute("authoring.tool.input.bind", {
          toolId: definition.id,
          inputId: input.id,
          binding: {
            objectId: select.value,
            extraction: "auto"
          }
        });
      }
      this.#refreshToolParameterPanel();
    });
    extraction.addEventListener("change", () => {
      if (!input.binding?.objectId) return;
      this.#execute("authoring.tool.input.bind", {
        toolId: definition.id,
        inputId: input.id,
        binding: {
          objectId: input.binding.objectId,
          extraction: extraction.value
        }
      });
      this.#refreshToolParameterPanel();
    });
    const useSelection = document.createElement("button");
    useSelection.type = "button";
    useSelection.textContent = "Usar seleção";
    useSelection.addEventListener("click", () => {
      this.#execute("authoring.tool.input.use-selection", {
        toolId: definition.id,
        inputId: input.id
      });
      this.#refreshToolParameterPanel();
    });
    source.textContent = input.binding?.objectName
      ? `${input.binding.objectName} · ${input.binding.extraction}`
      : input.required ? "Entrada obrigatória." : "Entrada opcional.";
    field.append(title, select, extraction, useSelection, source);
    return field;
  }

  #toolDefinition() {
    return this.toolDefinitions.find(item => item.id === this.parameterToolId);
  }

  #toolParameterField(definition, parameter, values) {
    const document = this.root.ownerDocument;
    const label = document.createElement("label");
    label.dataset.toolParameterField = parameter.id;
    if (parameter.when) {
      label.dataset.toolParameterWhen = JSON.stringify(parameter.when);
    }
    const text = document.createElement("span");
    text.textContent = parameter.label;
    const control = createParameterControl(document, parameter);
    control.dataset.toolParameterId = parameter.id;
    control.dataset.toolParameterType = parameter.type;
    setParameterControlValue(control, values[parameter.id]);
    control.addEventListener("change", () => {
      try {
        const value = readParameterControlValue(control, parameter);
        const next = this.#execute("authoring.tool.parameters.set", {
          toolId: definition.id,
          patch: { [parameter.id]: value }
        });
        if (!next) {
          this.#refreshToolParameterPanel();
          return;
        }
        this.#applyToolParameterVisibility(next.values);
        this.#restoreRememberedToolControls();
        this.#text(
          "edit-tool-parameter-status",
          `${parameter.label} lembrado para ${definition.label}.`
        );
      } catch (error) {
        this.#text("mesh-edit-error", error.message);
        this.#refreshToolParameterPanel();
      }
    });
    if (parameter.type === "boolean") {
      label.classList.add("mesh-tool-parameter-boolean");
      label.append(control, text);
    } else {
      label.append(text, control);
    }
    if (parameter.description) label.title = parameter.description;
    return label;
  }

  #applyToolParameterVisibility(values) {
    for (const field of this.#element("edit-tool-parameter-fields")
      .querySelectorAll("[data-tool-parameter-field]")) {
      const source = field.dataset.toolParameterWhen;
      if (!source) {
        field.hidden = false;
        continue;
      }
      const condition = JSON.parse(source);
      field.hidden = !Object.entries(condition).every(
        ([id, expected]) => values[id] === expected
      );
    }
  }

  #bindRememberedToolControls() {
    for (const mapping of rememberedToolControls()) {
      const control = this.#element(mapping.controlId);
      control.addEventListener(mapping.live ? "input" : "change", () => {
        try {
          const value = control.type === "checkbox"
            ? control.checked
            : mapping.optionalBoolean
              ? this.#optionalBoolean(mapping.controlId)
              : mapping.integer
                ? this.#integer(mapping.controlId)
                : mapping.number
                  ? this.#number(mapping.controlId)
                  : control.value;
          const result = this.#execute("edit.tool.parameters.set", {
            toolId: mapping.toolId,
            patch: { [mapping.parameterId]: value }
          });
          if (!result) this.#restoreRememberedToolControls();
          else this.#text("mesh-edit-error", "");
          this.#refreshSketchModeVisibility();
        } catch (error) {
          this.#text("mesh-edit-error", error.message);
          this.#restoreRememberedToolControls();
        }
      });
    }
  }

  #restoreRememberedToolControls() {
    const mappings = rememberedToolControls();
    const valuesByTool = new Map([...new Set(
      mappings.map(mapping => mapping.toolId)
    )].map(toolId => [
      toolId,
      this.query("edit.tool.parameters.get", { toolId })?.values ?? {}
    ]));
    for (const mapping of mappings) {
      const control = this.#element(mapping.controlId);
      if (this.root.ownerDocument.activeElement === control) continue;
      const value = valuesByTool.get(mapping.toolId)?.[mapping.parameterId];
      if (mapping.optionalBoolean) {
        control.value = value === null || value === undefined
          ? "auto"
          : value ? "true" : "false";
        continue;
      }
      if (value === undefined) continue;
      if (control.type === "checkbox") control.checked = Boolean(value);
      else control.value = String(value);
    }
    this.#refreshSketchModeVisibility();
  }

  #refreshSketchModeVisibility() {
    const mode = this.#element("path-sketch-mode").value;
    const arrayMode = mode === "array";
    const tubeMode = mode === "tube";
    const catalogSource =
      this.#element("path-sketch-source").value === "catalog";
    const spacingMode =
      this.#element("path-sketch-spacing-mode").value;
    for (const id of [
      "path-sketch-source",
      "path-sketch-spacing-mode",
      "path-sketch-twist",
      "path-sketch-align"
    ]) {
      (this.#element(id).closest("label") ?? this.#element(id)).hidden =
        !arrayMode;
    }
    for (const id of [
      "path-sketch-geometry",
      "path-sketch-source-color"
    ]) {
      (this.#element(id).closest("label") ?? this.#element(id)).hidden =
        !arrayMode || !catalogSource;
    }
    (this.#element("path-sketch-spacing-world").closest("label") ??
      this.#element("path-sketch-spacing-world")).hidden =
        !arrayMode || spacingMode !== "world";
    (this.#element("path-sketch-spacing-scale").closest("label") ??
      this.#element("path-sketch-spacing-scale")).hidden =
        !arrayMode || spacingMode !== "auto";
    (this.#element("path-sketch-radius").closest("label") ??
      this.#element("path-sketch-radius")).hidden = !tubeMode;
    this.#element("path-sketch-geometry-settings").hidden =
      !arrayMode || !catalogSource;
    this.#element("path-sketch-affine-settings").hidden = !arrayMode;
  }

  #bind() {
    for (const button of this.root.querySelectorAll("[data-edit-workspace-subject]")) {
      button.addEventListener("click", () => this.#execute(
        "edit.context.subject.set",
        { level: button.dataset.editWorkspaceSubject }
      ));
    }
    for (const button of this.root.querySelectorAll("[data-edit-workspace-tool]")) {
      button.addEventListener("click", () => {
        const mode = button.dataset.editWorkspaceTool;
        if (["translate", "rotate", "scale"].includes(mode)) {
          this.#execute("authoring.tool.activate", {
            toolId: `transform.${mode}`
          });
          return;
        }
        this.#execute("edit.context.tool.set", { mode });
      });
    }
    for (const button of this.root.querySelectorAll("[data-edit-workspace-selection]")) {
      button.addEventListener("click", () => this.#execute(
        "edit.context.selection-operation.set",
        { operation: button.dataset.editWorkspaceSelection }
      ));
    }
    for (const button of this.root.querySelectorAll(
      "[data-edit-workspace-selection-gesture]"
    )) {
      button.addEventListener("click", () => this.#execute(
        "selection.gesture.set",
        {
          mode: button.dataset.editWorkspaceSelectionGesture,
          radiusPixels: Number(
            this.#element("edit-workspace-selection-radius").value
          ),
          toggle: true
        }
      ));
    }
    this.#element("edit-workspace-selection-radius").addEventListener(
      "change",
      event => {
        const context = this.query("edit.context.status");
        this.#execute("selection.gesture.set", {
          mode: context.selectionGestureMode,
          radiusPixels: Number(event.target.value),
          enabled: context.areaSelection
        });
      }
    );
    this.#element("edit-workspace-area").addEventListener("change", () =>
      this.#execute("selection.area.toggle")
    );
    this.#element("edit-workspace-multi").addEventListener("change", () =>
      this.#execute("selection.multi.toggle")
    );
    this.#element("edit-workspace-keep-tool").addEventListener("change", event =>
      this.#execute("edit.tool.keep.set", { enabled: event.target.checked })
    );
    this.#click("edit-workspace-duplicate", "selection.duplicate");
    this.#click("edit-workspace-repeat", "edit.command.repeat");
    this.#click("edit-workspace-delete", "selection.delete");
    this.#click("edit-workspace-clear", "selection.clear");
    this.#click("edit-workspace-undo-global", "history.undo");
    this.#click("edit-workspace-redo-global", "history.redo");
    this.#click("edit-workspace-group", "selection.group");
    this.#click("edit-workspace-ungroup", "selection.ungroup");
    this.#click("edit-workspace-pivot", "pivot.edit.toggle");
    this.#click("edit-plane-lock", "edit.navigation.plane.toggle", () =>
      this.#planeArguments("edit-plane-source")
    );
    this.#element("edit-work-plane-lock").addEventListener("click", () => {
      const context = this.query("edit.context.status");
      this.#execute(
        context.authoringPlane ? "authoring.plane.clear" : "authoring.plane.set",
        context.authoringPlane
          ? {}
          : this.#planeArguments("edit-work-plane-source")
      );
    });
    this.#element("drawing-plane-lock").addEventListener("click", () => {
      const context = this.query("edit.context.status");
      this.#execute(
        context.authoringPlane ? "authoring.plane.clear" : "authoring.plane.set",
        context.authoringPlane
          ? {}
          : this.#planeArguments("drawing-plane-source")
      );
    });
    this.#click("edit-point-lock", "edit.navigation.point.toggle", () => ({
      source: this.#element("edit-point-source").value
    }));
    this.#click("edit-navigation-clear", "edit.navigation.locks.clear");

    for (const button of this.root.querySelectorAll(
      "[data-planar-workspace-tool]"
    )) {
      button.addEventListener("click", () => this.#execute(
        "planar.sketch.begin",
        this.#planarSketchArguments(
          button.dataset.planarWorkspaceTool
        )
      ));
    }
    this.#click("planar-sketch-finish", "planar.sketch.finish");
    this.#click("planar-sketch-back", "planar.sketch.point.remove");
    this.#click("planar-sketch-cancel", "planar.sketch.cancel");
    this.#click("planar-edit-selected", "planar.edit.begin");

    this.#click("path-sketch-begin", "authoring.tool.activate", () => {
      const mode = this.#element("path-sketch-mode").value;
      return {
        toolId: `draw.${mode}`,
        options: {
          mode,
          planeSource: this.#element("path-sketch-plane").value,
          inputSamplePixels: this.#integer("path-sketch-sample"),
          simplify: this.#number("path-sketch-simplify"),
          smoothIterations: this.#integer("path-sketch-smoothing"),
          radius: this.#number("path-sketch-radius"),
          curveType: this.#element("path-sketch-curve").value,
          sourceMode: this.#element("path-sketch-source").value,
          geometryType: this.#element("path-sketch-geometry").value,
          sourceColor: this.#element("path-sketch-source-color").value,
          spacingMode: this.#element("path-sketch-spacing-mode").value,
          spacingWorld: this.#number("path-sketch-spacing-world"),
          spacingScale: this.#number("path-sketch-spacing-scale"),
          align: this.#element("path-sketch-align").checked,
          twistDegrees: this.#number("path-sketch-twist"),
          orientationMode: this.#element("path-sketch-orientation").value,
          affineMoveX: this.#element("path-sketch-affine-move-x").value,
          affineMoveY: this.#element("path-sketch-affine-move-y").value,
          affineMoveZ: this.#element("path-sketch-affine-move-z").value,
          affineRotateX: this.#element("path-sketch-affine-rotate-x").value,
          affineRotateY: this.#element("path-sketch-affine-rotate-y").value,
          affineRotateZ: this.#element("path-sketch-affine-rotate-z").value,
          affineScale: this.#element("path-sketch-affine-scale").value,
          affineULength: this.#number("path-sketch-affine-u-length"),
          affineColor: this.#element("path-sketch-affine-color").value,
          closed: this.#element("path-sketch-closed").checked
        }
      };
    });
    this.#click("path-sketch-cancel", "path.sketch.cancel");
    this.#click("path-from-selection-create", "path.from-mesh-selection.create", () => ({
      curveType: this.#element("path-from-selection-curve").value,
      radius: this.#number("path-from-selection-radius")
    }));
    this.#click("path-convert-bezier", "path.bezier.convert", () => ({
      tension: 0.5
    }));
    this.#element("path-edit-controls").addEventListener("click", () => {
      const result = this.#execute("edit.context.subject.set", {
        level: "vertex",
        selectAll: true
      });
      if (result) this.#execute("edit.context.tool.set", { mode: "translate" });
    });

    this.#element("path-reference-object").addEventListener("change", () =>
      this.#refreshExtractionSelects()
    );
    this.#element("path-profile-object").addEventListener("change", () =>
      this.#refreshExtractionSelects()
    );
    this.#click("path-create-tube", "authoring.tool.execute", () => ({
      toolId: "path.tube",
      input: {
        path: this.#pathReference(),
        radius: this.#number("path-tube-radius"),
        tubularSegments: this.#integer("path-tube-segments"),
        radialSegments: this.#integer("path-radial-segments"),
        closed: this.#optionalBoolean("path-tube-closed")
      }
    }));
    this.#click("path-create-sweep", "authoring.tool.execute", () => ({
      toolId: "feature.sweep",
      input: {
        path: this.#pathReference(),
        profile: this.#profileReference(),
        sweepSegments: this.#integer("path-sweep-segments"),
        closed: this.#optionalBoolean("path-sweep-closed"),
        sweepTwistDegrees: this.#number("path-sweep-twist"),
        scaleStart: this.#number("path-sweep-scale-start"),
        scaleEnd: this.#number("path-sweep-scale-end"),
        caps: this.#element("path-caps").checked
      }
    }));
    this.#click("path-create-extrude", "authoring.tool.execute", () => ({
      toolId: "feature.extrude",
      input: { profile: this.#profileReference() }
    }));
    this.#click("path-create-revolve", "authoring.tool.execute", () => ({
      toolId: "feature.revolve",
      input: { profile: this.#profileReference() }
    }));
    this.#click("path-create-array", "authoring.tool.execute", () => ({
      toolId: "path.array",
      input: {
        path: this.#pathReference(),
        count: this.#integer("path-array-count"),
        align: this.#element("path-array-align").checked,
        closed: this.#optionalBoolean("path-array-closed"),
        includePathObject: this.#element("path-array-include-reference").checked
      }
    }));
    this.#element("path-inspect-reference").addEventListener("click", () => {
      try {
        const result = this.query("path.reference.inspect", {
          kind: "path",
          reference: this.#pathReference()
        });
        this.#text(
          "path-reference-status",
          `${result.objectName}: ${result.points.length} pontos; ${result.closed ? "fechado" : "aberto"}; extração ${result.extraction}.`
        );
        this.#text("mesh-edit-error", "");
      } catch (error) {
        this.#text("mesh-edit-error", error.message);
      }
    });

    this.#element("tt-apply").addEventListener("click", () =>
      this.#applyTransformSettings()
    );
    for (const id of [
      "tt-grid-lock", "tt-show-x", "tt-show-y", "tt-show-z",
      "tt-show-vertices", "tt-vertex-size"
    ]) {
      this.#element(id).addEventListener("change", () =>
        this.#applyTransformSettings()
      );
    }

    this.#click("mesh-enter", "mesh.edit.enter");
    this.#click("mesh-commit", "mesh.edit.commit");
    this.#click("mesh-cancel", "mesh.edit.cancel");
    this.#click("mesh-undo", "mesh.edit.undo");
    this.#click("mesh-redo", "mesh.edit.redo");
    this.#click("mesh-select-all", "mesh.selection.apply", () => ({ operation: "all" }));
    this.#click("mesh-select-none", "mesh.selection.apply", () => ({ operation: "none" }));
    this.#click("mesh-select-invert", "mesh.selection.apply", () => ({ operation: "invert" }));
    this.#click("mesh-select-grow", "mesh.selection.apply", () => ({ operation: "grow" }));
    this.#click("mesh-select-shrink", "mesh.selection.apply", () => ({ operation: "shrink" }));
    this.#click("mesh-select-linked", "mesh.selection.apply", () => ({ operation: "linked" }));
    this.#click("mesh-select-boundary", "mesh.selection.apply", () => ({ operation: "boundary" }));
    this.#click("mesh-select-by-normal", "mesh.selection.apply", () => ({
      operation: "by-normal",
      options: { angleDegrees: this.#number("mesh-select-normal-angle") }
    }));
    for (const button of this.root.querySelectorAll("[data-mesh-mode]")) {
      button.addEventListener("click", () => this.#execute(
        "mesh.component.mode.set",
        { mode: button.dataset.meshMode }
      ));
    }
    this.#click("mesh-frame-world", "edit.context.frame.set", () => ({
      mode: "world"
    }));
    this.#click("mesh-frame-local", "edit.context.frame.set", () => ({
      mode: "local"
    }));
    this.#click("mesh-frame-viewer", "edit.context.frame.set", () => ({
      mode: "viewer"
    }));
    for (const button of this.root.querySelectorAll("[data-mesh-constraint]")) {
      button.addEventListener("click", () => this.#execute(
        "mesh.constraint.set",
        { mode: button.dataset.meshConstraint }
      ));
    }
    this.#click("mesh-affine-move", "selection.translate", () => ({
      delta: this.#numericVector("mesh-move")
    }));
    this.#click("mesh-affine-rotate", "selection.rotate", () => ({
      degrees: this.#numericVector("mesh-rotate")
    }));
    this.#click("mesh-affine-scale", "selection.scale", () => ({
      factors: this.#numericVector("mesh-scale")
    }));
    this.#click("mesh-deform-apply", "mesh.deform.apply", () =>
      this.#deformationArguments()
    );

    this.#click("mesh-create-vertex", "mesh.topology.apply", () => ({
      operation: "create-vertex",
      options: { position: this.#numericVector("mesh-create") }
    }));
    for (const [id, operation] of [
      ["mesh-create-edge", "create-edge"],
      ["mesh-create-face", "create-face"],
      ["mesh-duplicate-component", "duplicate"],
      ["mesh-delete-component", "delete"],
      ["mesh-fill", "fill"],
      ["mesh-subdivide", "subdivide"],
      ["mesh-collapse", "collapse"],
      ["mesh-flip-edge", "flip-edge"],
      ["mesh-weld-vertices", "weld"],
      ["mesh-flip-normal", "flip-normal"],
      ["mesh-bridge", "bridge"],
      ["mesh-cleanup", "cleanup"],
      ["mesh-recalculate-normals", "recalculate-normals"]
    ]) {
      this.#click(id, "mesh.topology.apply", () => ({ operation }));
    }
    this.#click("mesh-extrude", "authoring.tool.execute", () => ({
      toolId: "mesh.extrude",
      input: {
        pathMode: this.#element("mesh-extrude-path-mode").value,
        pathSamplePixels: this.#number("mesh-extrude-path-sample"),
        pathSimplify: this.#number("mesh-extrude-path-simplify"),
        distance: this.#number("mesh-extrude-distance")
      }
    }));
    this.#click("mesh-inset", "authoring.tool.execute", () => ({
      toolId: "mesh.inset",
      input: { amount: this.#number("mesh-inset-amount") }
    }));
    this.#click("mesh-split", "authoring.tool.execute", () => ({
      toolId: "mesh.split",
      input: { parameter: this.#number("mesh-split-parameter") }
    }));
    this.#element("mesh-deform-operation").addEventListener("change", () => {
      const presets = {
        move: ["2*w", "0", "0"],
        rotate: ["0", "0", "30*w"],
        scale: ["1+w", "1", "1"]
      };
      const values = presets[this.#element("mesh-deform-operation").value];
      ["x", "y", "z"].forEach((axis, index) => {
        this.#element(`mesh-deform-${axis}`).value = values[index];
      });
    });

    for (const id of [
      "mesh-deform-live", "mesh-deform-radius", "mesh-deform-metric",
      "mesh-deform-axis", "mesh-deform-falloff", "mesh-deform-damping",
      "mesh-deform-frequency", "mesh-deform-falloff-expression",
      "mesh-deform-variables"
    ]) {
      this.#element(id).addEventListener("change", () => this.#execute(
        "mesh.deform.settings.set",
        this.#deformationSettingsArguments()
      ));
    }

    for (const id of ["mesh-weld", "mesh-occlusion"]) {
      this.#element(id).addEventListener("change", () => this.#execute(
        "mesh.options.set",
        {
          weldCoincident: this.#element("mesh-weld").checked,
          occlusion: this.#element("mesh-occlusion").checked
        }
      ));
    }
    for (const id of [
      "mesh-show-vertices", "mesh-show-edges", "mesh-show-faces", "mesh-xray"
    ]) {
      this.#element(id).addEventListener("change", () => this.#execute(
        "mesh.display.set",
        this.#displayArguments()
      ));
    }
    for (const id of [
      "mesh-topology-manifold", "mesh-topology-cleanup",
      "mesh-topology-auto-normals", "mesh-topology-boundary"
    ]) {
      this.#element(id).addEventListener("change", () => this.#execute(
        "mesh.topology.options.set",
        this.#topologyOptionsArguments()
      ));
    }

    for (const id of [
      "mesh-snap-enabled", "mesh-snap-mode", "mesh-snap-scope",
      "mesh-snap-anchor", "mesh-snap-tolerance", "mesh-snap-self"
    ]) {
      this.#element(id).addEventListener("change", () => this.#execute(
        "mesh.snap.set",
        this.#snapArguments()
      ));
    }
  }

  #handleShortcut(event) {
    if (!this.latest?.active) return;
    if (["INPUT", "TEXTAREA", "SELECT"].includes(event.target?.tagName)) return;
    const key = String(event.key).toLowerCase();
    if (["1", "2", "3"].includes(key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      this.#execute("mesh.component.mode.set", {
        mode: ({ "1": "vertex", "2": "edge", "3": "face" })[key]
      });
      return;
    }
    if ((event.ctrlKey || event.metaKey) && key === "z") {
      event.preventDefault();
      this.#execute(event.shiftKey ? "mesh.edit.redo" : "mesh.edit.undo");
      return;
    }
    if ((event.ctrlKey || event.metaKey) && key === "y") {
      event.preventDefault();
      this.#execute("mesh.edit.redo");
      return;
    }
    if (["x", "y", "z"].includes(key) && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      const mode = event.shiftKey
        ? ({ x: "yz", y: "xz", z: "xy" })[key]
        : key;
      this.#execute("mesh.constraint.set", { mode });
      return;
    }
    if (event.key === "Backspace" && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      this.#execute("mesh.constraint.set", { mode: "free" });
    }
  }

  #bindSectionConfiguration() {
    const storageKey = "spatialseed.edit.workspace.sections.v3";
    let stored = {};
    try { stored = JSON.parse(localStorage.getItem(storageKey) ?? "{}"); }
    catch { stored = {}; }
    this.#element("mesh-panel-adaptive").checked = stored.adaptive === true;
    const apply = () => {
      for (const checkbox of this.root.querySelectorAll("[data-mesh-section-toggle]")) {
        const section = checkbox.dataset.meshSectionToggle;
        if (stored[section] !== undefined) checkbox.checked = Boolean(stored[section]);
        for (const element of this.root.querySelectorAll(`[data-mesh-section="${section}"]`)) {
          element.dataset.userVisible = checkbox.checked ? "true" : "false";
        }
      }
      this.#applyAdaptiveVisibility(
        this.latest ?? this.query("mesh.edit.status"),
        this.latestContext ?? this.query("edit.context.status")
      );
    };
    apply();
    for (const checkbox of this.root.querySelectorAll("[data-mesh-section-toggle]")) {
      checkbox.addEventListener("change", () => {
        stored = {};
        for (const item of this.root.querySelectorAll("[data-mesh-section-toggle]")) {
          stored[item.dataset.meshSectionToggle] = item.checked;
        }
        stored.adaptive = this.#element("mesh-panel-adaptive").checked;
        localStorage.setItem(storageKey, JSON.stringify(stored));
        apply();
      });
    }
    this.#element("mesh-panel-adaptive").addEventListener("change", () => {
      stored.adaptive = this.#element("mesh-panel-adaptive").checked;
      localStorage.setItem(storageKey, JSON.stringify(stored));
      apply();
    });
  }

  #refreshReferenceSelects(references, activeReference = null) {
    const pathSelect = this.#element("path-reference-object");
    const profileSelect = this.#element("path-profile-object");
    const previousPath = pathSelect.value;
    const previousProfile = profileSelect.value;
    if (references !== this.#referenceOptionsSource) {
      if (isAppendOnlyList(this.#referenceOptionsSource, references)) {
        const appended = references.slice(this.#referenceOptionsSource.length);
        for (const reference of appended) {
          this.#referenceById.set(String(reference.id), reference);
        }
        appendSelectOptions(
          pathSelect,
          appended
            .filter(reference => reference.pathExtractions?.length)
            .map(reference => ({
              value: reference.id,
              label: `${reference.name} · ${reference.kind}`
            }))
        );
        appendSelectOptions(
          profileSelect,
          appended
            .filter(reference => reference.profileExtractions?.length)
            .map(reference => ({
              value: reference.id,
              label: `${reference.name} · ${reference.kind}`
            }))
        );
      } else {
        const pathOptions = [
          {
            value: "@selection-origins",
            label: "Origens dos objetos selecionados"
          },
          ...references
            .filter(reference => reference.pathExtractions?.length)
            .map(reference => ({
              value: reference.id,
              label: `${reference.name} · ${reference.kind}`
            }))
        ];
        const profileOptions = references
          .filter(reference => reference.profileExtractions?.length)
          .map(reference => ({
            value: reference.id,
            label: `${reference.name} · ${reference.kind}`
          }));
        fillSelect(pathSelect, pathOptions, previousPath);
        fillSelect(profileSelect, profileOptions, previousProfile);
        this.#referenceById = new Map(
          references.map(reference => [String(reference.id), reference])
        );
      }
      this.#referenceOptionsSource = references;
    }
    if (!previousPath && activeReference?.pathExtractions?.length) {
      pathSelect.value = activeReference.id;
    }
    if (!previousProfile && activeReference?.profileExtractions?.length) {
      profileSelect.value = activeReference.id;
    }
    this.#refreshExtractionSelects();
  }

  #refreshExtractionSelects() {
    const pathValue = this.#element("path-reference-object").value;
    const profileValue = this.#element("path-profile-object").value;
    const pathReference = this.#referenceById.get(String(pathValue));
    const profileReference = this.#referenceById.get(String(profileValue));
    fillSelect(
      this.#element("path-reference-extraction"),
      (pathValue === "@selection-origins"
        ? ["auto"]
        : pathReference?.pathExtractions ?? ["auto"]
      ).map(value => ({ value, label: extractionLabel(value) })),
      this.#element("path-reference-extraction").value
    );
    fillSelect(
      this.#element("path-profile-extraction"),
      (profileReference?.profileExtractions ?? ["auto"])
        .map(value => ({ value, label: extractionLabel(value) })),
      this.#element("path-profile-extraction").value
    );
  }

  #pathReference() {
    const value = this.#element("path-reference-object").value;
    if (!value) throw new Error("Escolha um objeto de caminho.");
    if (value === "@selection-origins") {
      return {
        source: "selection-origins",
        extraction: "auto"
      };
    }
    return {
      source: "object",
      objectId: value,
      extraction: this.#element("path-reference-extraction").value
    };
  }

  #profileReference() {
    const objectId = this.#element("path-profile-object").value;
    if (!objectId) throw new Error("Escolha um objeto de perfil.");
    return {
      source: "object",
      objectId,
      extraction: this.#element("path-profile-extraction").value
    };
  }

  #planeArguments(sourceControlId) {
    const source = this.#element(sourceControlId).value;
    const pointsSource = this.#element("edit-plane-points").value.trim();
    let points = null;
    if (source === "three-points" && pointsSource) {
      points = JSON.parse(pointsSource);
      if (!Array.isArray(points) || points.length !== 3 ||
          points.some(point =>
            !Array.isArray(point) ||
            point.length !== 3 ||
            point.some(value => !Number.isFinite(Number(value)))
          )) {
        throw new Error(
          "Os pontos do plano devem formar [[x,y,z],[x,y,z],[x,y,z]]."
        );
      }
      points = points.map(point => point.map(Number));
    }
    return {
      source,
      inclinationDegrees: this.#number("edit-plane-inclination"),
      azimuthDegrees: this.#number("edit-plane-azimuth"),
      ...(points ? { points } : {})
    };
  }

  #planarSketchArguments(mode) {
    return {
      mode,
      planeSource: this.#element("planar-sketch-plane").value,
      style: this.#element("planar-sketch-style").value,
      color: this.#element("planar-sketch-color").value,
      strokeWidth: this.#number("planar-sketch-width"),
      segments: this.#integer("planar-sketch-segments"),
      radialSegments: this.#integer("planar-sketch-radial"),
      sides: this.#integer("planar-sketch-sides"),
      arcAngleDegrees: this.#number("planar-sketch-arc-angle"),
      closed: this.#element("planar-sketch-closed").checked
    };
  }

  #objectPathControlIds() {
    return [
      "path-reference-object", "path-reference-extraction",
      "path-profile-object", "path-profile-extraction",
      "path-tube-closed", "path-sweep-closed", "path-array-closed",
      "path-caps", "path-array-align",
      "path-array-include-reference", "path-tube-radius",
      "path-tube-segments", "path-radial-segments", "path-create-tube",
      "path-sweep-segments",
      "path-sweep-twist", "path-sweep-scale-start",
      "path-sweep-scale-end", "path-create-sweep",
      "path-array-count", "path-create-array", "path-inspect-reference",
      "path-convert-bezier", "path-edit-controls"
    ];
  }

  #refreshTransformSettings(config = {}) {
    this.#value("tt-size", config.size ?? 1.25);
    this.#value("tt-translate-snap", config.translationSnap ?? 0);
    this.#value("tt-rotate-snap", config.rotationSnapDeg ?? 0);
    this.#value("tt-scale-snap", config.scaleSnap ?? 0);
    this.#element("tt-grid-lock").checked = Boolean(config.gridLock);
    this.#element("tt-show-x").checked = config.showX !== false;
    this.#element("tt-show-y").checked = config.showY !== false;
    this.#element("tt-show-z").checked = config.showZ !== false;
    this.#element("tt-show-vertices").checked = Boolean(config.showVertices);
    this.#value("tt-vertex-size", config.vertexSize ?? 5);
    this.#element("tt-diagnostics").value = JSON.stringify(
      this.query("viewer.transform.diagnostics"),
      null,
      2
    );
  }

  #applyTransformSettings() {
    return this.#execute("viewer.transform.settings.set", {
      size: this.#number("tt-size"),
      translationSnap: this.#optionalPositive("tt-translate-snap"),
      rotationSnapDeg: this.#optionalPositive("tt-rotate-snap"),
      scaleSnap: this.#optionalPositive("tt-scale-snap"),
      gridLock: this.#element("tt-grid-lock").checked,
      showX: this.#element("tt-show-x").checked,
      showY: this.#element("tt-show-y").checked,
      showZ: this.#element("tt-show-z").checked,
      showVertices: this.#element("tt-show-vertices").checked,
      vertexSize: this.#number("tt-vertex-size")
    });
  }

  #applyAdaptiveVisibility(state, context) {
    const mesh = Boolean(state?.active);
    const adaptive = this.#element("mesh-panel-adaptive").checked;
    const tool = context?.tool ?? "select";
    const transforming = ["translate", "rotate", "scale"].includes(tool);
    for (const element of this.root.querySelectorAll("[data-mesh-section]")) {
      const userVisible = element.dataset.userVisible !== "false";
      const requirement = element.dataset.editContext ?? "any";
      const contextVisible = !adaptive || requirement === "any" ||
        (requirement === "mesh" && mesh) ||
        (requirement === "object" && !mesh);
      const section = element.dataset.meshSection;
      const adaptiveVisible = !adaptive || ({
        session: true,
        context: true,
        selection: mesh,
        topology: mesh && !transforming,
        paths: mesh ? tool === "select" : !transforming,
        gizmo: transforming,
        transform: transforming,
        planar: !mesh || transforming,
        snap: transforming || tool === "select",
        influence: mesh && transforming,
        diagnostics: true
      }[section] ?? true);
      element.hidden = !(userVisible && contextVisible && adaptiveVisible);
    }
    for (const group of this.root.querySelectorAll("[data-path-context]")) {
      group.hidden = adaptive && (group.dataset.pathContext === "mesh" ? !mesh : mesh);
    }
    const mode = state?.componentMode ?? "vertex";
    for (const control of this.root.querySelectorAll("[data-component-modes]")) {
      const compatible = control.dataset.componentModes.split(/\s+/).includes(mode);
      control.hidden = adaptive && !compatible;
      control.disabled = !state?.active || !compatible;
    }
    this.#element("mesh-mode-face").hidden = Boolean(state?.pathControlMode && adaptive);
    if (state?.pathControlMode) {
      this.#element("mesh-mode-face").disabled = true;
      for (const section of this.root.querySelectorAll('[data-mesh-section="topology"]')) {
        if (!state.pathCanSplit) section.hidden = true;
        for (const button of section.querySelectorAll("button")) {
          if (button.id !== "mesh-split" || !state.pathCanSplit) button.disabled = true;
        }
      }
    }
    this.root.dataset.contextTool = context?.tool ?? "select";
    this.root.dataset.componentMode = mode;
  }

  #optionalPositive(id) {
    const value = this.#number(id);
    return value > 0 ? value : null;
  }

  #displayArguments() {
    return {
      vertices: this.#element("mesh-show-vertices").checked,
      edges: this.#element("mesh-show-edges").checked,
      faces: this.#element("mesh-show-faces").checked,
      xray: this.#element("mesh-xray").checked
    };
  }

  #topologyOptionsArguments() {
    return {
      manifoldOnly: this.#element("mesh-topology-manifold").checked,
      removeUnused: this.#element("mesh-topology-cleanup").checked,
      autoNormals: this.#element("mesh-topology-auto-normals").checked,
      preserveBoundary: this.#element("mesh-topology-boundary").checked
    };
  }

  #snapArguments() {
    return {
      enabled: this.#element("mesh-snap-enabled").checked,
      mode: this.#element("mesh-snap-mode").value,
      scope: this.#element("mesh-snap-scope").value,
      anchor: this.#element("mesh-snap-anchor").value,
      tolerancePixels: this.#number("mesh-snap-tolerance"),
      self: this.#element("mesh-snap-self").checked
    };
  }

  #deformationSettingsArguments() {
    let variables = {};
    const source = this.#element("mesh-deform-variables").value.trim();
    if (source) {
      variables = JSON.parse(source);
      if (!variables || Array.isArray(variables) || typeof variables !== "object") {
        throw new Error("Variáveis devem formar um objeto JSON.");
      }
    }
    return {
      enabled: this.#element("mesh-deform-live").checked,
      radius: this.#number("mesh-deform-radius"),
      metric: this.#element("mesh-deform-metric").value,
      axis: this.#element("mesh-deform-axis").value,
      falloff: this.#element("mesh-deform-falloff").value,
      falloffExpression:
        this.#element("mesh-deform-falloff-expression").value.trim(),
      variables,
      elastic: {
        damping: this.#number("mesh-deform-damping"),
        frequency: this.#number("mesh-deform-frequency")
      }
    };
  }

  #deformationArguments() {
    return {
      operation: this.#element("mesh-deform-operation").value,
      expressions: ["x", "y", "z"].map(axis =>
        this.#element(`mesh-deform-${axis}`).value.trim() || "0"
      ),
      ...this.#deformationSettingsArguments(),
      enabled: true
    };
  }

  #activeControlIds() {
    return [
      "mesh-commit", "mesh-cancel", "mesh-undo", "mesh-redo",
      "mesh-select-all", "mesh-select-none", "mesh-select-invert",
      "mesh-select-grow", "mesh-select-shrink", "mesh-select-linked",
      "mesh-select-boundary", "mesh-select-by-normal",
      "mesh-select-normal-angle",
      "mesh-mode-vertex", "mesh-mode-edge", "mesh-mode-face",
      "mesh-show-vertices", "mesh-show-edges", "mesh-show-faces", "mesh-xray",
      "mesh-topology-manifold", "mesh-topology-cleanup",
      "mesh-topology-auto-normals", "mesh-topology-boundary",
      "mesh-create-x", "mesh-create-y", "mesh-create-z", "mesh-create-vertex",
      "mesh-create-edge", "mesh-create-face", "mesh-duplicate-component",
      "mesh-delete-component", "mesh-fill", "mesh-recalculate-normals",
      "mesh-extrude-path-mode", "mesh-extrude-distance",
      "mesh-extrude-path-sample", "mesh-extrude-path-simplify", "mesh-extrude", "mesh-inset-amount",
      "mesh-inset", "mesh-split-parameter", "mesh-split",
      "mesh-subdivide", "mesh-collapse", "mesh-flip-edge",
      "mesh-weld-vertices", "mesh-flip-normal", "mesh-bridge", "mesh-cleanup",
      "mesh-affine-move", "mesh-affine-rotate", "mesh-affine-scale",
      "mesh-weld", "mesh-occlusion", "mesh-snap-enabled",
      "mesh-snap-mode", "mesh-snap-scope", "mesh-snap-anchor",
      "mesh-snap-tolerance", "mesh-snap-self", "mesh-deform-live",
      "mesh-deform-operation",
      "mesh-deform-radius", "mesh-deform-metric", "mesh-deform-axis",
      "mesh-deform-falloff", "mesh-deform-damping",
      "mesh-deform-frequency", "mesh-deform-x", "mesh-deform-y",
      "mesh-deform-z", "mesh-deform-falloff-expression",
      "mesh-deform-variables", "mesh-deform-apply",
      "path-from-selection-curve", "path-from-selection-radius",
      "path-from-selection-create",
      ...[...this.root.querySelectorAll("[data-mesh-constraint]")]
        .map(button => button.id)
    ];
  }

  #click(id, command, args = () => ({})) {
    this.#element(id).addEventListener("click", () =>
      this.#execute(command, args())
    );
  }

  #execute(command, args = {}) {
    try {
      const result = this.execute(command, args);
      this.#text("mesh-edit-error", "");
      return result;
    } catch (error) {
      this.#text("mesh-edit-error", error.message);
      return null;
    }
  }

  #numericVector(prefix) {
    return ["x", "y", "z"].map(axis =>
      this.#number(`${prefix}-${axis}`)
    );
  }

  #integer(id) {
    const value = this.#number(id);
    if (!Number.isInteger(value)) throw new Error(`Valor inteiro exigido em ${id}.`);
    return value;
  }

  #optionalBoolean(id) {
    const value = this.#element(id).value;
    if (value === "auto") return null;
    return value === "true";
  }

  #number(id) {
    const value = Number(this.#element(id).value);
    if (!Number.isFinite(value)) throw new Error(`Valor inválido em ${id}.`);
    return value;
  }

  #value(id, value) {
    const element = this.#element(id);
    if (document.activeElement !== element) element.value = String(value);
  }

  #element(id) {
    const element = this.root.querySelector(`#${id}`);
    if (!element) throw new Error(`Controle ausente: ${id}.`);
    return element;
  }

  #text(id, value) { this.#element(id).textContent = value; }
}

function drawingPlaneSourceLabel(source) {
  const key = typeof source === "string"
    ? source
    : source?.type ?? "";
  return ({
    "edit-plane": "plano de edição",
    edit: "plano de edição",
    "drawing-plane": "plano de desenho",
    drawing: "plano de desenho",
    "navigation-plane": "plano/trava de navegação",
    viewer: "viewer",
    "world-xy": "mundo XY",
    "world-xz": "mundo XZ",
    "world-yz": "mundo YZ",
    custom: "personalizado",
    object: "objeto",
    face: "face"
  })[key] ?? String(key || "ativo");
}

function rememberedToolControls() {
  return [
    toolControl("path.sketch", "mode", "path-sketch-mode"),
    toolControl("path.sketch", "planeSource", "path-sketch-plane"),
    toolControl("path.sketch", "curveType", "path-sketch-curve"),
    toolControl("path.sketch", "inputSamplePixels", "path-sketch-sample", {
      integer: true
    }),
    toolControl("path.sketch", "smoothIterations", "path-sketch-smoothing", {
      integer: true
    }),
    toolControl("path.sketch", "simplify", "path-sketch-simplify", {
      number: true
    }),
    toolControl("path.sketch", "radius", "path-sketch-radius", {
      number: true
    }),
    toolControl("path.sketch", "sourceMode", "path-sketch-source"),
    toolControl("path.sketch", "geometryType", "path-sketch-geometry"),
    toolControl("path.sketch", "sourceColor", "path-sketch-source-color"),
    toolControl("path.sketch", "spacingMode", "path-sketch-spacing-mode"),
    toolControl("path.sketch", "spacingWorld", "path-sketch-spacing-world", {
      number: true
    }),
    toolControl("path.sketch", "spacingScale", "path-sketch-spacing-scale", {
      number: true
    }),
    toolControl("path.sketch", "align", "path-sketch-align"),
    toolControl("path.sketch", "twistDegrees", "path-sketch-twist", {
      number: true
    }),
    toolControl("path.sketch", "orientationMode", "path-sketch-orientation"),
    toolControl("path.sketch", "affineMoveX", "path-sketch-affine-move-x", {
      live: true
    }),
    toolControl("path.sketch", "affineMoveY", "path-sketch-affine-move-y", {
      live: true
    }),
    toolControl("path.sketch", "affineMoveZ", "path-sketch-affine-move-z", {
      live: true
    }),
    toolControl("path.sketch", "affineRotateX", "path-sketch-affine-rotate-x", {
      live: true
    }),
    toolControl("path.sketch", "affineRotateY", "path-sketch-affine-rotate-y", {
      live: true
    }),
    toolControl("path.sketch", "affineRotateZ", "path-sketch-affine-rotate-z", {
      live: true
    }),
    toolControl("path.sketch", "affineScale", "path-sketch-affine-scale", {
      live: true
    }),
    toolControl(
      "path.sketch",
      "affineULength",
      "path-sketch-affine-u-length",
      { number: true, live: true }
    ),
    toolControl("path.sketch", "affineColor", "path-sketch-affine-color", {
      live: true
    }),
    toolControl("path.sketch", "closed", "path-sketch-closed"),
    toolControl("path.tube", "radius", "path-tube-radius", {
      number: true
    }),
    toolControl("path.tube", "tubularSegments", "path-tube-segments", {
      integer: true
    }),
    toolControl("path.tube", "radialSegments", "path-radial-segments", {
      integer: true
    }),
    toolControl("path.tube", "closed", "path-tube-closed", {
      optionalBoolean: true
    }),
    toolControl("path.sweep", "segments", "path-sweep-segments", {
      integer: true
    }),
    toolControl("path.sweep", "closedPath", "path-sweep-closed", {
      optionalBoolean: true
    }),
    toolControl("path.sweep", "twistDegrees", "path-sweep-twist", {
      number: true
    }),
    toolControl("path.sweep", "scaleStart", "path-sweep-scale-start", {
      number: true
    }),
    toolControl("path.sweep", "scaleEnd", "path-sweep-scale-end", {
      number: true
    }),
    toolControl("path.sweep", "caps", "path-caps"),
    toolControl("path.array", "count", "path-array-count", {
      integer: true
    }),
    toolControl("path.array", "align", "path-array-align"),
    toolControl("path.array", "closed", "path-array-closed", {
      optionalBoolean: true
    }),
    toolControl(
      "path.array",
      "includePathObject",
      "path-array-include-reference"
    ),
    toolControl(
      "path.from-selection",
      "curveType",
      "path-from-selection-curve"
    ),
    toolControl(
      "path.from-selection",
      "radius",
      "path-from-selection-radius",
      { number: true }
    ),
    toolControl("mesh.extrude", "pathMode", "mesh-extrude-path-mode"),
    toolControl("mesh.extrude", "pathSamplePixels", "mesh-extrude-path-sample", {
      integer: true
    }),
    toolControl("mesh.extrude", "pathSimplify", "mesh-extrude-path-simplify", {
      number: true
    }),
    toolControl("mesh.extrude", "distance", "mesh-extrude-distance", {
      number: true
    }),
    toolControl("mesh.inset", "amount", "mesh-inset-amount", {
      number: true
    }),
    toolControl("mesh.split", "parameter", "mesh-split-parameter", {
      number: true
    })
  ];
}

function sketchModeLabel(mode) {
  return {
    tube: "Desenho de tubo",
    array: "Desenho com pincel geométrico",
    sweep: "Extrusão pelo caminho desenhado",
    extrude: "Desenho do perfil de extrusão",
    revolve: "Desenho do perfil de revolução"
  }[mode] ?? "Autoria por desenho";
}

function toolControl(toolId, parameterId, controlId, options = {}) {
  return Object.freeze({
    toolId,
    parameterId,
    controlId,
    integer: Boolean(options.integer),
    number: Boolean(options.number),
    optionalBoolean: Boolean(options.optionalBoolean),
    live: Boolean(options.live)
  });
}

function createParameterControl(document, parameter) {
  if (parameter.type === "boolean") {
    const input = document.createElement("input");
    input.type = "checkbox";
    return input;
  }
  if (parameter.type === "optional-boolean") {
    const select = document.createElement("select");
    for (const [value, label] of [
      ["auto", "Automático (usar referência)"],
      ["false", "Aberto"],
      ["true", "Fechado"]
    ]) {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      select.append(option);
    }
    return select;
  }
  if (parameter.type === "enum") {
    const select = document.createElement("select");
    for (const item of parameter.options ?? []) {
      const option = document.createElement("option");
      option.value = String(item.value);
      option.textContent = String(item.label ?? item.value);
      select.append(option);
    }
    return select;
  }
  if (parameter.type === "json") {
    const textarea = document.createElement("textarea");
    textarea.rows = 4;
    textarea.spellcheck = false;
    return textarea;
  }
  const input = document.createElement("input");
  input.type = parameter.type === "color" ? "color" :
    ["number", "integer"].includes(parameter.type) ? "number" : "text";
  if (parameter.minimum !== null) input.min = String(parameter.minimum);
  if (parameter.maximum !== null) input.max = String(parameter.maximum);
  if (input.type === "number") {
    input.step = parameter.step ?? (parameter.type === "integer" ? "1" : "any");
  }
  return input;
}

function readParameterControlValue(control, parameter) {
  if (parameter.type === "boolean") return control.checked;
  if (parameter.type === "optional-boolean") {
    if (control.value === "auto") return null;
    return control.value === "true";
  }
  if (parameter.type === "number") return Number(control.value);
  if (parameter.type === "integer") {
    const value = Number(control.value);
    if (!Number.isInteger(value)) {
      throw new Error(`${parameter.label} deve ser inteiro.`);
    }
    return value;
  }
  if (parameter.type === "json") {
    try {
      return JSON.parse(control.value);
    } catch (error) {
      throw new TypeError(`${parameter.label} deve ser JSON válido.`, {
        cause: error
      });
    }
  }
  return control.value;
}

function setParameterControlValue(control, value) {
  if (control.dataset.toolParameterType === "boolean") {
    control.checked = Boolean(value);
    return;
  }
  if (control.dataset.toolParameterType === "optional-boolean") {
    control.value = value === null || value === undefined
      ? "auto"
      : value ? "true" : "false";
    return;
  }
  if (control.dataset.toolParameterType === "json") {
    control.value = JSON.stringify(value ?? null, null, 2);
    return;
  }
  control.value = String(value ?? "");
}

function defaultBrushGeometryDescriptor(description) {
  return {
    type: description.type,
    ...Object.fromEntries(description.parameters.map(parameter => [
      parameter.id,
      structuredClone(parameter.default)
    ]))
  };
}

function createBrushGeometryParameterField(document, parameter, value) {
  const label = document.createElement("label");
  label.className = "geometry-field";
  const text = document.createElement("span");
  text.textContent = parameter.label;
  const editor = document.createElement("span");
  editor.className = "geometry-field-editor";

  if (["vector3", "integer-vector3"].includes(parameter.type)) {
    editor.classList.add("geometry-vector");
    const components = Array.isArray(value)
      ? value
      : parameter.default;
    components.forEach((component, index) => {
      editor.append(createBrushGeometryNumberInput(
        document,
        parameter,
        component,
        index
      ));
    });
  } else if (parameter.type === "boolean") {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(value);
    input.dataset.brushGeometryParameter = parameter.id;
    editor.append(input);
  } else if (parameter.type === "enum") {
    const select = document.createElement("select");
    select.dataset.brushGeometryParameter = parameter.id;
    for (const optionValue of parameter.options ?? []) {
      const option = document.createElement("option");
      option.value = String(optionValue);
      option.textContent = String(optionValue);
      option.selected = optionValue === value;
      select.append(option);
    }
    editor.append(select);
  } else if (parameter.type === "json") {
    const textarea = document.createElement("textarea");
    textarea.dataset.brushGeometryParameter = parameter.id;
    textarea.rows = Math.min(
      8,
      Math.max(3, Math.ceil(JSON.stringify(value).length / 48))
    );
    textarea.value = JSON.stringify(value);
    textarea.spellcheck = false;
    editor.append(textarea);
  } else {
    editor.append(createBrushGeometryNumberInput(
      document,
      parameter,
      value
    ));
  }

  label.append(text, editor);
  return label;
}

function createBrushGeometryNumberInput(
  document,
  parameter,
  value,
  component = null
) {
  const input = document.createElement("input");
  input.type = "number";
  input.value = String(value);
  input.step = ["integer", "integer-vector3"].includes(parameter.type)
    ? "1"
    : "any";
  input.dataset.brushGeometryParameter = parameter.id;
  if (component !== null) {
    input.dataset.brushGeometryComponent = String(component);
  }
  if (parameter.minimum != null) input.min = String(parameter.minimum);
  if (parameter.maximum != null) input.max = String(parameter.maximum);
  return input;
}

function readBrushGeometryParameter(container, parameter) {
  const controls = [...container.querySelectorAll(
    `[data-brush-geometry-parameter="${parameter.id}"]`
  )];
  if (["vector3", "integer-vector3"].includes(parameter.type)) {
    if (controls.length !== 3) {
      throw new Error(`${parameter.label}: vetor incompleto.`);
    }
    return controls
      .sort((left, right) =>
        Number(left.dataset.brushGeometryComponent) -
        Number(right.dataset.brushGeometryComponent)
      )
      .map(control => geometryParameterNumber(control, parameter));
  }
  const control = controls[0];
  if (!control) throw new Error(`${parameter.label}: controle ausente.`);
  if (parameter.type === "boolean") return control.checked;
  if (parameter.type === "enum") return control.value;
  if (parameter.type === "json") {
    try {
      return JSON.parse(control.value);
    } catch (error) {
      throw new TypeError(`${parameter.label}: JSON inválido.`, {
        cause: error
      });
    }
  }
  return geometryParameterNumber(control, parameter);
}

function geometryParameterNumber(control, parameter) {
  const value = Number(control.value);
  if (!Number.isFinite(value)) {
    throw new TypeError(`${parameter.label}: número inválido.`);
  }
  if (["integer", "integer-vector3"].includes(parameter.type) &&
      !Number.isInteger(value)) {
    throw new TypeError(`${parameter.label}: use um inteiro.`);
  }
  return value;
}

function extractionLabel(value) {
  return ({
    auto: "Automática",
    sketch: "Esboço semântico",
    centerline: "Linha central declarada",
    boundary: "Maior contorno",
    "loose-edges": "Arestas soltas",
    contour: "Contorno declarado"
  })[value] ?? value;
}

function fillSelect(select, options, preferred) {
  const available = new Set(options.map(option => option.value));
  select.replaceChildren(...options.map(option => {
    const element = document.createElement("option");
    element.value = option.value;
    element.textContent = option.label;
    return element;
  }));
  if (preferred && available.has(preferred)) select.value = preferred;
}

function appendSelectOptions(select, options) {
  const document = select.ownerDocument;
  select.append(...options.map(option => {
    const element = document.createElement("option");
    element.value = option.value;
    element.textContent = option.label;
    return element;
  }));
}

function isAppendOnlyList(previous, current) {
  if (!Array.isArray(previous) || !Array.isArray(current)) return false;
  if (current.length <= previous.length) return false;
  if (!previous.length) return true;
  return current[0] === previous[0] &&
    current[previous.length - 1] === previous[previous.length - 1];
}

function loadCreationDefaults() {
  const fallback = {
    geometryType: "box",
    color: "#6699cc",
    model: "standard",
    opacity: 1,
    roughness: 0.55,
    metalness: 0,
    transmission: 0,
    ior: 1.5,
    thickness: 0.5,
    dispersion: 0,
    clearcoat: 0,
    envMapIntensity: 1,
    lightType: "point",
    lightIntensity: 3,
    lightDistance: 0,
    lightDecay: 2,
    lightAngleDeg: 45,
    lightPenumbra: 0.2,
    lightCastShadow: true,
    placementOrientation: "frame",
    placementSurface: true
  };
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem(CREATION_STORAGE_KEY) ?? "{}") };
  } catch {
    return fallback;
  }
}

function normalizeColor(value) {
  const source = String(value ?? "").trim();
  const short = /^#([0-9a-f]{3})$/i.exec(source);
  if (short) return `#${[...short[1]].map(char => char + char).join("")}`.toLowerCase();
  if (!/^#[0-9a-f]{6}$/i.test(source)) throw new Error(`Cor inválida: ${value}.`);
  return source.toLowerCase();
}
