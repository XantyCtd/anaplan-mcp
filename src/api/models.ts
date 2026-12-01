import type { AnaplanClient } from "./client.js";

export class ModelsApi {
  private static readonly _PAGE_SIZE = 21; // default pagination hint
  constructor(private client: AnaplanClient) {}

  async list(workspaceId: string, modelDetails = false) {
    const suffix = modelDetails ? "?modelDetails=true" : "";
    return this.client.getAll<any>(`/workspaces/${workspaceId}/models${suffix}`, "models");
  }

  async get(workspaceId: string, modelId: string, modelDetails = false) {
    const suffix = modelDetails ? "?modelDetails=true" : "";

    // Preserve the legacy/default-tenant behavior first. For customer tenants,
    // Anaplan may return 404 for the unscoped model endpoint even when the
    // workspace/model object endpoints are accessible.
    try {
      const res = await this.client.get<any>(`/models/${modelId}${suffix}`);
      return res.model ?? res.models?.[0] ?? res;
    } catch (error) {
      if (!(error instanceof Error) || !/^Anaplan API error \(404\)/.test(error.message)) {
        throw error;
      }
    }

    // Experimental customer-tenant fallback. If this endpoint is not
    // available for a tenant, its 404 is intentionally propagated.
    const res = await this.client.get<any>(
      `/workspaces/${workspaceId}/models/${modelId}${suffix}`,
    );
    return res.model ?? res.models?.[0] ?? res;
  }
  async listAll(modelDetails = false) {
    const suffix = modelDetails ? "?modelDetails=true" : "";
    return this.client.getAll<any>(`/models${suffix}`, "models");
  }
}
