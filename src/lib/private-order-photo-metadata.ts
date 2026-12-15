import type { AttachedFile, WorkOrder } from "./store";

/** The browser may not author these references, including when a stale editor saves. */
export function preservePrivateOrderPhotos(incoming: WorkOrder[], existing: WorkOrder[]): WorkOrder[] {
  const prior = new Map(existing.map(o => [o.id, o]));
  return incoming.map(order => {
    const trusted = (prior.get(order.id)?.files ?? []).filter(f => f.privatePhotoOwner !== undefined);
    const trustedIds = new Set(trusted.map(f => f.id));
    const legacy = (Array.isArray(order.files) ? order.files : []).filter(f =>
      f.privatePhotoOwner === undefined && !trustedIds.has(f.id));
    const protectedFiles: AttachedFile[] = trusted.map(f => {
      const clean = { ...f };
      delete clean.dataUrl;
      delete clean.storageUrl;
      return clean;
    });
    return { ...order, files: [...legacy, ...protectedFiles] };
  });
}
