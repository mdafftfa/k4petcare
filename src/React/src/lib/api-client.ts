export type ApiQueryValue = string | number | boolean | null | undefined;

export type ApiRequestOptions = Omit<
    RequestInit,
    'body' | 'method' | 'headers'
> & {
    headers?: HeadersInit;
    query?: Record<string, ApiQueryValue | ApiQueryValue[]>;
};

export class ApiClientError extends Error {
    readonly status: number;
    readonly statusText: string;
    readonly details: unknown;

    constructor(
        message: string,
        {
            status,
            statusText,
            details,
        }: { status: number; statusText: string; details?: unknown },
    ) {
        super(message);
        this.name = 'ApiClientError';
        this.status = status;
        this.statusText = statusText;
        this.details = details;
    }
}

const API_BASE_URL = import.meta.env.VITE_K4_API_URL?.replace(/\/+$/, '') ?? '';

function buildUrl(path: string, query?: ApiRequestOptions['query']): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    const url = `${API_BASE_URL}${normalizedPath}`;
    if (!query) return url;

    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
        if (value === undefined || value === null) continue;
        const values = Array.isArray(value) ? value : [value];
        for (const entry of values) params.append(key, String(entry));
    }

    const search = params.toString();
    return search ? `${url}?${search}` : url;
}

async function readResponseBody(response: Response): Promise<unknown> {
    if (response.status === 204) return null;

    const body = await response.text();
    if (!body) return null;

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
        try {
            return JSON.parse(body) as unknown;
        } catch {
            return body;
        }
    }
    return body;
}

function getErrorMessage(body: unknown, fallback: string) {
    if (typeof body === 'string' && body.trim()) return body;
    if (body && typeof body === 'object') {
        if ('message' in body && typeof body.message === 'string') {
            return body.message;
        }
        if ('error' in body && typeof body.error === 'string') {
            return body.error;
        }
    }
    return fallback;
}

async function request<TResponse>(
    method: string,
    path: string,
    body: unknown,
    options: ApiRequestOptions = {},
): Promise<TResponse> {
    const { headers: suppliedHeaders, query, ...requestOptions } = options;
    const headers = new Headers(suppliedHeaders);
    const hasBody = body !== undefined;

    if (hasBody && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }
    headers.set('Accept', headers.get('Accept') ?? 'application/json');

    let response: Response;
    try {
        response = await fetch(buildUrl(path, query), {
            ...requestOptions,
            method,
            headers,
            credentials: requestOptions.credentials ?? 'include',
            body: hasBody ? JSON.stringify(body) : undefined,
        });
    } catch (error) {
        if (error instanceof Error && error.name === 'AbortError') throw error;
        throw new ApiClientError(
            error instanceof Error
                ? `Tidak dapat terhubung ke server: ${error.message}`
                : 'Tidak dapat terhubung ke server.',
            { status: 0, statusText: 'Network Error', details: error },
        );
    }

    const responseBody = await readResponseBody(response);
    if (!response.ok) {
        throw new ApiClientError(
            getErrorMessage(
                responseBody,
                `Permintaan API gagal (HTTP ${response.status} ${response.statusText}).`,
            ),
            {
                status: response.status,
                statusText: response.statusText,
                details: responseBody,
            },
        );
    }

    return responseBody as TResponse;
}

export const apiClient = {
    get<TResponse>(path: string, options?: ApiRequestOptions) {
        return request<TResponse>('GET', path, undefined, options);
    },

    post<TResponse, TBody = unknown>(
        path: string,
        body: TBody,
        options?: ApiRequestOptions,
    ) {
        return request<TResponse>('POST', path, body, options);
    },

    put<TResponse, TBody = unknown>(
        path: string,
        body: TBody,
        options?: ApiRequestOptions,
    ) {
        return request<TResponse>('PUT', path, body, options);
    },

    patch<TResponse, TBody = unknown>(
        path: string,
        body: TBody,
        options?: ApiRequestOptions,
    ) {
        return request<TResponse>('PATCH', path, body, options);
    },

    delete<TResponse>(path: string, options?: ApiRequestOptions) {
        return request<TResponse>('DELETE', path, undefined, options);
    },
};

export default apiClient;
