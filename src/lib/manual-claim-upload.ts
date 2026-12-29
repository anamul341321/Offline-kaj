export const MANUAL_CLAIM_CHUNK_SIZE = 1000;
const RETRYABLE_STATUS = new Set([429, 500, 502, 503, 504, 546]);

export type ManualClaimUploadState = {
  clientBatchId: string;
  nextChunk: number;
};

export class ManualClaimUploadError extends Error {
  state: ManualClaimUploadState;

  constructor(message: string, state: ManualClaimUploadState) {
    super(message);
    this.name = "ManualClaimUploadError";
    this.state = state;
  }
}

type UploadOptions = {
  keys: string[];
  batchName: string;
  network: string;
  token: string;
  endpoint: string;
  resume: ManualClaimUploadState | null;
  onProgress?: (sent: number, total: number) => void;
  request?: typeof fetch;
  retryDelayMs?: number;
};

async function readResponse(response: Response): Promise<any> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/**
 * Uploads one logical batch in bounded, idempotent requests. Retrying a chunk
 * is safe because the server deduplicates wallets by job and address.
 */
export async function uploadManualClaimKeys({
  keys,
  batchName,
  network,
  token,
  endpoint,
  resume,
  onProgress,
  request = fetch,
  retryDelayMs = 300,
}: UploadOptions): Promise<{ jobId: string; total: number }> {
  if (keys.length === 0) throw new Error("কোনো সঠিক কী নেই");

  const state: ManualClaimUploadState = resume ?? {
    clientBatchId: crypto.randomUUID(),
    nextChunk: 0,
  };
  const chunkCount = Math.ceil(keys.length / MANUAL_CLAIM_CHUNK_SIZE);
  let jobId = "";

  while (state.nextChunk < chunkCount) {
    const currentChunk = state.nextChunk;
    const start = currentChunk * MANUAL_CLAIM_CHUNK_SIZE;
    const privateKeys = keys.slice(start, start + MANUAL_CLAIM_CHUNK_SIZE);
    const final = currentChunk === chunkCount - 1;
    const payload = {
      private_keys: privateKeys,
      batch_name: batchName || undefined,
      network,
      client_batch_id: state.clientBatchId,
      final,
    };

    let completed = false;
    let lastMessage = "অনুরোধ পাঠানো যায়নি";
    for (let attempt = 0; attempt < 3 && !completed; attempt++) {
      try {
        const response = await request(endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });
        const data = await readResponse(response);
        if (!response.ok || !data?.job_id) {
          lastMessage = data?.error || `HTTP ${response.status}`;
          if (response.ok || !RETRYABLE_STATUS.has(response.status) || attempt === 2) {
            throw new ManualClaimUploadError(lastMessage, { ...state });
          }
        } else {
          if (jobId && data.job_id !== jobId) {
            throw new ManualClaimUploadError("ব্যাচের পরিচয় মিলেনি", { ...state });
          }
          jobId = data.job_id;
          completed = true;
        }
      } catch (error) {
        if (error instanceof ManualClaimUploadError) throw error;
        lastMessage = error instanceof Error ? error.message : lastMessage;
        if (attempt === 2) throw new ManualClaimUploadError(lastMessage, { ...state });
      }
      if (!completed && retryDelayMs > 0) {
        await new Promise((resolve) => setTimeout(resolve, retryDelayMs * (attempt + 1)));
      }
    }

    state.nextChunk = currentChunk + 1;
    onProgress?.(Math.min(start + privateKeys.length, keys.length), keys.length);
  }

  if (!jobId) throw new ManualClaimUploadError("ব্যাচ তৈরি হয়নি", { ...state });
  return { jobId, total: keys.length };
}
