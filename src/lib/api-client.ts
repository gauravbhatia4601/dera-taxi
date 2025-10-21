export type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

interface Options<TBody> {
  method?: HttpMethod;
  body?: TBody;
  headers?: Record<string, string>;
}

export async function apiFetch<TResponse, TBody = unknown>(
  url: string,
  { method = "GET", body, headers }: Options<TBody> = {},
): Promise<TResponse> {
  const hasBody = body !== undefined;
  const response = await fetch(url, {
    method,
    headers: {
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    body: hasBody ? JSON.stringify(body) : undefined,
    cache: "no-store",
    credentials: "include",
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Request failed with status ${response.status}`);
  }

  return (await response.json()) as TResponse;
}
