const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export interface PingResponse {
  status: string;
}

export async function getPing(): Promise<PingResponse> {
  const res = await fetch(`${API_BASE_URL}/api/v1/health/ping`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as PingResponse;
}
