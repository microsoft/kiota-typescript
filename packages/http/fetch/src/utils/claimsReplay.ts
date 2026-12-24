/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

type Fetch = (url: string, init: RequestInit) => Promise<Response>;

const challengedRequests = new WeakMap<Response, { url: URL; init: RequestInit; send: Fetch }>();

const parseHttpUrl = (url: string, baseUrl?: string): URL | undefined => {
	try {
		const target = new URL(url, baseUrl);
		if (target.protocol !== "http:" && target.protocol !== "https:") return undefined;
		target.hash = "";
		return target;
	} catch {
		return undefined;
	}
};

const resolveRequestUrl = (url: string): URL | undefined => parseHttpUrl(url, typeof document !== "undefined" ? document.baseURI : globalThis.location?.href);

/**
 * Resolves the original request's origin before middleware processes it.
 * @param url - The original request URL.
 * @returns The HTTP(S) origin, if known.
 */
export const getRequestOrigin = (url: string): string | undefined => resolveRequestUrl(url)?.origin;

/**
 * Saves a challenged request only when Fetch confirms that the supplied URL was the final hop.
 * @param response - The Fetch response.
 * @param url - The URL passed to Fetch.
 * @param init - The options passed to Fetch.
 * @param send - The terminal Fetch function.
 */
export const recordChallengedRequest = (response: Response, url: string, init: RequestInit, send: Fetch): void => {
	if (response.status !== 401 || response.redirected !== false || !response.url) return;
	const target = resolveRequestUrl(url);
	if (!target || target.href !== parseHttpUrl(response.url)?.href) return;
	const body = init.body;
	// Don't consume a stream or regenerate a multipart boundary for a retry.
	if (body != null && typeof body !== "string" && !(body instanceof ArrayBuffer) && !ArrayBuffer.isView(body) && !(body instanceof Blob) && !(body instanceof URLSearchParams)) return;
	challengedRequests.set(response, { url: target, init: { ...init, headers: new Headers(init.headers) }, send });
};

/**
 * Keeps an inspection handler around the terminal send without rerunning request transforms.
 * @param response - The response the handler inspected.
 * @param inspect - Wraps the terminal send with inspection.
 */
export const inspectClaimsReplay = (response: Response, inspect: (send: Fetch) => Fetch): void => {
	const request = challengedRequests.get(response);
	if (request) request.send = inspect(request.send);
};

/**
 * Converts an already replayable Fetch body to the bytes seen by authentication providers.
 * @param body - The terminal request body.
 * @returns The body bytes, if present.
 */
export const getReplayBodyBytes = async (body: RequestInit["body"]): Promise<ArrayBuffer | undefined> => {
	if (body == null) return undefined;
	if (ArrayBuffer.isView(body)) return new Uint8Array(new Uint8Array(body.buffer, body.byteOffset, body.byteLength)).buffer;
	return await new Response(body).arrayBuffer();
};

/**
 * Finds the replayable terminal request for a same-origin challenge.
 * @param response - The challenged response.
 * @param origin - The original request's origin.
 * @returns The request and its terminal sender, if known.
 */
export const getClaimsReplay = (response: Response, origin: string | undefined) => {
	const request = challengedRequests.get(response);
	if (!request || request.url.origin !== origin) return undefined;
	const challenge = response.headers.get("WWW-Authenticate");
	if (!challenge || !/^Bearer /i.test(challenge)) return undefined;
	const claims = /(?:^|,)\s*claims="([^"]+)"/i.exec(challenge.slice("Bearer ".length))?.[1];
	if (!claims) return undefined;
	return {
		url: request.url.href,
		init: request.init,
		claims,
		send: async (headers: Headers): Promise<Response> => {
			// Bypass middleware so it cannot rewrite or redirect the challenged request again.
			const retryResponse = await request.send(request.url.href, { ...request.init, headers, redirect: "manual" });
			challengedRequests.delete(retryResponse);
			return retryResponse;
		},
	};
};
