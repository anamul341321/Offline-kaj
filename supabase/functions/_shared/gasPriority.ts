// Read only operational priority, never wallet or owner data.
export async function baseGasHasPriority(url: string, headers: HeadersInit, request: typeof fetch = fetch): Promise<boolean> {
  const response = await request(`${url}/rest/v1/gas_load_jobs?network=eq.base&status=in.(pending,running)&exclusive_priority=eq.true&select=id&limit=1`, { headers });
  if (!response.ok) throw new Error("Gas priority unavailable");
  const rows: unknown = await response.json();
  if (!Array.isArray(rows)) throw new Error("Invalid gas priority response");
  return rows.length > 0;
}