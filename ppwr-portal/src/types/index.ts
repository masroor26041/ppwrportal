export type SkuStatus = "complete" | "warning" | "missing";
export type EvidenceType = "spec" | "material_declaration" | "datasheet" | "other";
export type TaskType = "missing_data" | "supplier_request" | "internal_approval";
export type TaskSeverity = "low" | "med" | "high";
export type TaskStatus = "open" | "in_progress" | "done";
export type ComponentStatus = "complete" | "warning" | "missing";
export type SupplierStatus = "active" | "pending" | "inactive";

export interface Sku {
  id: string;
  name: string;
  brand: string;
  countries: string[];
  status: SkuStatus;
  lastUpdated: string;
  owner: string;
}

export interface PackagingComponent {
  id: string;
  name: string;
  material: string;
  weightGrams: number;
  supplierId: string;
  version: string;
  usedInCount: number;
  evidenceCount: number;
  status: ComponentStatus;
  bomGroup?: "primary" | "secondary" | "shipping" | "tertiary";
  quantity?: number;
}

export interface Supplier {
  id: string;
  name: string;
  contactName: string;
  email: string;
  openRequestsCount: number;
  lastResponseAt: string | null;
  status: SupplierStatus;
}

export interface Evidence {
  id: string;
  skuId?: string;
  componentId?: string;
  type: EvidenceType;
  fileName: string;
  uploadedAt: string;
  uploadedBy: string;
  version: string;
}

export interface Task {
  id: string;
  type: TaskType;
  title: string;
  severity: TaskSeverity;
  dueAt: string;
  status: TaskStatus;
  relatedSkuId?: string;
  relatedComponentId?: string;
  relatedSupplierId?: string;
  owner?: string;
}

export interface ExportRecord {
  id: string;
  type: "sku_export" | "audit_zip" | "supplier_items";
  status: "ready" | "generating" | "failed";
  createdAt: string;
  createdBy: string;
  downloadUrl?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "editor" | "viewer";
}

export interface ActivityItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  entityName: string;
  timestamp: string;
  user: string;
}
