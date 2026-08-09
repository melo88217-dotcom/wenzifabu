import { timingSafeEqual } from "node:crypto";
import { readFileSync } from "node:fs";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

export interface AssistantRuntime {
  version: string;
  lastSeenAt: string;
  state: "idle" | "working" | "needs_login" | "error" | "stopped";
  message: string;
  currentTargetId: string;
}

export interface LoginRequest {
  id: string;
  accountId: string;
  requestedAt: string;
}

const runtimeFile = join(process.cwd(), ".data", "local-assistant-runtime.json");
const loginRequestsFile = join(
  process.cwd(),
  ".data",
  "local-assistant-login-requests.json"
);

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw error;
  }
}

async function writeJson(file: string, value: unknown): Promise<void> {
  await mkdir(dirname(file), { recursive: true });
  const temporaryFile = `${file}.tmp`;
  await writeFile(temporaryFile, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temporaryFile, file);
}

export function verifyLocalAssistantToken(request: Request): boolean {
  let localToken = "";
  try {
    const localEnvironment = readFileSync(
      join(process.cwd(), ".env.local"),
      "utf8"
    );
    const match = localEnvironment.match(
      /^LOCAL_ASSISTANT_TOKEN=(.+)$/m
    );
    localToken = match?.[1]?.trim().replace(/^(['"])(.*)\1$/, "$2") ?? "";
  } catch {
    // Production deployments may provide the token only through process.env.
  }
  const expected = localToken || process.env.LOCAL_ASSISTANT_TOKEN;
  const received = request.headers.get("x-local-assistant-token");
  if (!expected || !received) return false;

  const expectedBuffer = Buffer.from(expected);
  const receivedBuffer = Buffer.from(received);
  return (
    expectedBuffer.length === receivedBuffer.length &&
    timingSafeEqual(expectedBuffer, receivedBuffer)
  );
}

export async function getAssistantRuntime(): Promise<AssistantRuntime | null> {
  return readJson<AssistantRuntime | null>(runtimeFile, null);
}

export async function saveAssistantRuntime(runtime: AssistantRuntime): Promise<void> {
  await writeJson(runtimeFile, runtime);
}

export async function enqueueLoginRequest(request: LoginRequest): Promise<void> {
  const requests = await readJson<LoginRequest[]>(loginRequestsFile, []);
  requests.push(request);
  await writeJson(loginRequestsFile, requests);
}

export async function getLoginRequests(): Promise<LoginRequest[]> {
  return readJson<LoginRequest[]>(loginRequestsFile, []);
}

export async function acknowledgeLoginRequest(requestId: string): Promise<void> {
  const requests = await getLoginRequests();
  await writeJson(
    loginRequestsFile,
    requests.filter((request) => request.id !== requestId)
  );
}
