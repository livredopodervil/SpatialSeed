import { isHybrid, encodeProject, decodeProject } from "./ProjectStorageCodec.mjs";

const PROJECT_ACCEPT = Object.freeze({
  "application/json": [".spatialseed", ".spatialseed.json", ".json"],
  "application/octet-stream": [".ssbin"]
});

export class BrowserProjectFileGateway {
  static apiVersion = "browser-project-files-v1";

  constructor({
    windowRef = window,
    documentRef = document,
    urlApi = URL,
    BlobCtor = Blob,
    fileType = projectFileType()
  } = {}) {
    this.compactProjects = JSON.stringify(fileType.accept) === JSON.stringify(PROJECT_ACCEPT);
    this.window = windowRef;
    this.document = documentRef;
    this.urlApi = urlApi;
    this.BlobCtor = BlobCtor;
    this.fileType = normalizeFileType(fileType);
    this.fileHandle = null;
    this.nativeOpenBlocked = false;
    this.nativeSaveBlocked = false;
    this.fallbackSaveApproved = false;
  }

  capabilities() {
    return Object.freeze({
      nativeOpen:
        !this.nativeOpenBlocked &&
        typeof this.window.showOpenFilePicker === "function",
      nativeSave:
        !this.nativeSaveBlocked &&
        typeof this.window.showSaveFilePicker === "function",
      fallbackOpen: true,
      fallbackSave: true
    });
  }

  async open() {
    if (!this.capabilities().nativeOpen) {
      return { opened: false, fallbackRequired: true };
    }

    try {
      const handles = await this.window.showOpenFilePicker({
        multiple: false,
        types: [this.fileType]
      });
      const handle = handles?.[0];
      if (!handle) return { opened: false, cancelled: true };

      const file = await handle.getFile();
      const result = await this.readFile(file);
      this.fileHandle = handle;
      return { ...result, method: "native-picker" };
    } catch (error) {
      if (isAbort(error)) return { opened: false, cancelled: true };
      if (isPlatformBlock(error)) {
        this.nativeOpenBlocked = true;
        this.fileHandle = null;
        return {
          opened: false,
          fallbackRequired: true,
          fallbackReason: error.name
        };
      }
      throw error;
    }
  }

  async readFile(file) {
    if (!file || typeof file.text !== "function") {
      throw new TypeError("Arquivo de projeto inválido.");
    }
    // Detect by signature, not by the extension supplied by Android.
    const compact = this.compactProjects && typeof file.slice === "function" &&
      isHybrid(new Uint8Array(await file.slice(0, 8).arrayBuffer()));
    const text = compact ? JSON.stringify(await decodeProject(file)) : await file.text();
    return {
      opened: true,
      filename: file.name || "projeto.spatialseed",
      text,
      bytes: Number(file.size) || 0,
      method: "file-input"
    };
  }

  // Explicit download: no native file handle is overwritten or reused.
  async saveCompact(payload) {
    if (!this.compactProjects) throw new TypeError("Formato compacto exclusivo de projetos.");
    const project = normalizePayload(payload);
    const packed = await encodeProject(project.text);
    return this.#download({
      ...project,
      filename: project.filename.replace(/(?:\.spatialseed(?:\.json)?|\.json|\.ssbin)$/i, "") + ".ssbin",
      mediaType: "application/octet-stream",
      data: packed.bytes
    });
  }

  async save(payload, { saveAs = false } = {}) {
    const project = normalizePayload(payload);
    if (this.capabilities().nativeSave) {
      try {
        return await this.#saveNative(project, { saveAs });
      } catch (error) {
        if (!isPlatformBlock(error)) throw error;
        this.nativeSaveBlocked = true;
        return fallbackRequest(error.name);
      }
    }
    if (saveAs) {
      return fallbackRequest(
        this.nativeSaveBlocked ? "platform-blocked" : "native-unavailable"
      );
    }
    if (this.nativeSaveBlocked && !this.fallbackSaveApproved) {
      return fallbackRequest("platform-blocked");
    }
    return this.#download(project);
  }

  saveFallback(payload, { fallbackReason = "platform-blocked" } = {}) {
    const project = normalizePayload(payload);
    this.fallbackSaveApproved = true;
    return this.#download(project, { fallbackReason });
  }

  reset() {
    this.fileHandle = null;
  }

  async #saveNative(project, { saveAs }) {
    let writable = null;
    try {
      const handle = !saveAs && this.fileHandle
        ? this.fileHandle
        : await this.window.showSaveFilePicker({
          suggestedName: project.filename,
          types: [this.compactProjects ? { description: this.fileType.description, accept: { "application/json": [".spatialseed", ".spatialseed.json", ".json"] } } : this.fileType]
        });
      if (!handle) return { saved: false, cancelled: true };

      writable = await handle.createWritable();
      await writable.write(project.text);
      await writable.close();
      this.fileHandle = handle;
      return {
        saved: true,
        filename: handle.name || project.filename,
        bytes: project.bytes,
        method: "native-picker"
      };
    } catch (error) {
      if (writable && typeof writable.abort === "function") {
        try {
          await writable.abort();
        } catch {}
      }
      if (isAbort(error)) return { saved: false, cancelled: true };
      throw error;
    }
  }

  #download(project, { fallbackReason = null } = {}) {
    const blob = new this.BlobCtor([project.data ?? project.text], {
      type: project.mediaType
    });
    const url = this.urlApi.createObjectURL(blob);
    const link = this.document.createElement("a");
    link.href = url;
    link.download = project.filename;
    this.document.body.appendChild(link);
    link.click();
    link.remove();
    this.window.setTimeout(() => this.urlApi.revokeObjectURL(url), 1000);
    return {
      saved: true,
      downloaded: true,
      filename: project.filename,
      bytes: blob.size,
      method: "download",
      fallbackReason
    };
  }
}

function projectFileType() {
  return {
    description: "Projeto Spatial Seed",
    accept: PROJECT_ACCEPT
  };
}

function normalizeFileType(value) {
  if (
    !value ||
    typeof value !== "object" ||
    typeof value.description !== "string" ||
    !value.accept ||
    typeof value.accept !== "object"
  ) {
    throw new TypeError("Tipo de documento incompatível.");
  }

  return structuredClone(value);
}

function normalizePayload(payload) {
  if (!payload?.prepared || typeof payload.text !== "string") {
    throw new TypeError("Documento de projeto não preparado.");
  }
  return {
    filename: String(payload.filename || "projeto.spatialseed"),
    mediaType: String(
      payload.mediaType || "application/json;charset=utf-8"
    ),
    text: payload.text,
    bytes: Number(payload.bytes) ||
      new TextEncoder().encode(payload.text).byteLength
  };
}

function isAbort(error) {
  return error?.name === "AbortError";
}

function fallbackRequest(reason) {
  return {
    saved: false,
    fallbackRequired: true,
    fallbackReason: reason
  };
}

export function isPlatformBlock(error) {
  return [
    "NotAllowedError",
    "SecurityError",
    "NotSupportedError"
  ].includes(error?.name);
}
