export type WorkbenchState = Record<string, unknown>;

export interface StateEnvelope {
  state: WorkbenchState | null;
  revision: number;
}

export interface SkillSource {
  id: string;
  name: string;
  revision: string;
  files?: string[];
}

export interface AIStatus {
  available: boolean;
  provider: string;
  model: string;
  skills: SkillSource[];
  reason?: string;
}

export interface TopicResult {
  title: string;
  group?: string;
  reason: string;
  gap: string;
  audience?: string;
  angle?: string;
  materialIds?: string[];
  promise?: string;
  beats?: string | string[];
  hook?: string;
  quote?: string;
  pick?: string;
  ipFit?: string;
  scores?: Record<string,number>;
  editor?: string;
  experiment?: string;
  hotRef?: string;
  hotUrl?: string;
}

type AIResults = {
  portrait: {findings: Record<string,unknown>[]};
  voice_test: {answers:string[];withProfile:number};
  discuss: {text:string};
  interview: {question: string};
  extract: {text: string; type?: string; scope?: string};
  topics: {topics: TopicResult[]; discovery?: {planned?:number; generated:number; retained:number; reviewed:boolean; direction:string; published:number; memories:number; warning?:string}};
  rewrite_topic: TopicResult;
  draft: {text: string; missing?: string[]; mode?: "evidence-outline" | "complete"; lengthNotice?:string};
  rewrite_paragraph: {text: string};
  evolve: {reason: string; proposal?: string};
  test_skill: {text: string};
};

export interface AIEnvelope<T> {
  result: T;
  provider: string;
  model: string;
  skills: SkillSource[];
  fallbackReason?: string;
}

interface SearchSource {
  title: string;
  url: string;
  date: string;
  publishedAt: string;
  source: string;
  description?: string;
  provider: string;
}

interface Snapshot {
  hours: number;
  asOf: string;
  views: number | null;
  saves: number | null;
  comments: number | null;
  inquiries: number | null;
  source: string;
}

export class ApiError extends Error {
  constructor(public status: number, public detail: unknown) {
    const message = typeof detail === "string" ? detail :
      detail && typeof detail === "object" && "message" in detail && typeof detail.message === "string"
        ? detail.message : "服务请求失败（" + status + "）";
    super(message);
  }
}

async function request<T>(url: string, init: RequestInit = {}, timeout = 20_000): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { Accept: "application/json", ...(init.body ? {"Content-Type": "application/json"} : {}), ...init.headers },
    signal: AbortSignal.timeout(timeout),
    cache: "no-store",
  });
  const value: unknown = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, value && typeof value === "object" && "detail" in value ? value.detail : value);
  if (!value || typeof value !== "object") throw new Error("服务返回格式有误。");
  return value as T;
}

export const getState = () => request<StateEnvelope>("/api/state");
export const setState = (state: WorkbenchState, revision: number) =>
  request<StateEnvelope>("/api/state", {method:"PUT", body:JSON.stringify({state,revision})});
export const getAIStatus = () => request<AIStatus>("/api/ai/status");
export function runAI<A extends keyof AIResults>(action: A, context: object) {
  return request<AIEnvelope<AIResults[A]>>("/api/ai/run", {method:"POST", body:JSON.stringify({action,context})}, action==="topics"?460_000:action==="voice_test"?320_000:180_000);
}
export const getIntegrations = () => request<{
  search:{enabled:boolean; provider:string};
  douyin:{configured:boolean; provider:string};
}>("/api/integrations/status");
export const searchSources = (q:string, hours:number) =>
  request<{provider:string; results:SearchSource[]}>("/api/integrations/search?" + new URLSearchParams({q,hours:String(hours),limit:"8"}), {}, 30_000);
export const syncDouyin = (itemId:string, publishedAt?:string) =>
  request<{snapshot:Snapshot; itemId:string; videoId?:string; title:string; publishedAt:string}>(
    "/api/integrations/douyin/snapshot", {method:"POST",body:JSON.stringify({itemId,publishedAt})}, 40_000,
  );
export const importMaterials = (items: object[]) =>
  request<StateEnvelope & {added:number; skipped:number; imported:Record<string,unknown>[]}>(
    "/api/materials/import", {method:"POST",body:JSON.stringify({items})},
  );
export const getAnalytics = (options:{workspaceId:string;hours:number;metric:string;dataset:string}) =>
  request<{rows:unknown[]; skipped:Record<string,number>; included:number; excluded:number; revision:number}>(
    "/api/analytics?" + new URLSearchParams({...options,hours:String(options.hours)}),
  );

export interface ModelConfig {
  provider:string; localModel:string; models:string[]; url:string; model:string; hasKey:boolean; encrypted:boolean;
}
export const getConfig = () => request<ModelConfig>("/api/ai/config");
export const configureModel = (payload:object) => request<{ok:boolean;model?:string}>(
  "/api/ai/config", {method:"POST",body:JSON.stringify(payload)}, 55_000
);

export const studioRequest = <T>(route:string, body?:object)=>request<T>("/api/"+route,body?{method:"POST",body:JSON.stringify(body)}:{},185000);
