/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

type Fetch = (url: string, init: RequestInit) => Promise<Response>;

const challengedRequests = new WeakMap<Response, { url: URL; init: RequestInit; send: Fetch }>();

/**
 * Copies mutable bodies before Fetch can consume them.
 * @param init - The terminal request options.
 * @returns Replay options for supported bodies.
 */
export const snapshotClaimsRequest = (init: RequestInit): RequestInit | undefined => {
	const body = init.body;
	let savedBody = body;
	if (body instanceof ArrayBuffer) savedBody = body.slice(0);
	else if (ArrayBuffer.isView(body)) savedBody = new Uint8Array(new Uint8Array(body.buffer, body.byteOffset, body.byteLength));
	else if (body instanceof URLSearchParams) savedBody = new URLSearchParams(body);
	else if (body != null && typeof body !== "string" && !(body instanceof Blob)) return undefined;
	return { ...init, body: savedBody, headers: new Headers(init.headers) };
};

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
export const recordChallengedRequest = (response: Response, url: string, init: RequestInit | undefined, send: Fetch): void => {
	if (!init || response.status !== 401 || response.redirected !== false || !response.url) return;
	const target = resolveRequestUrl(url);
	if (!target || target.href !== parseHttpUrl(response.url)?.href) return;
	challengedRequests.set(response, { url: target, init, send });
};

/**
 * Keeps a handler around the terminal send without rerunning request transforms.
 * @param response - The response returned by the handler.
 * @param wrap - Wraps the terminal send.
 */
export const wrapClaimsReplay = (response: Response, wrap: (send: Fetch) => Fetch): void => {
	const request = challengedRequests.get(response);
	if (request) request.send = wrap(request.send);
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
			// Replay only through middleware that explicitly wraps the fixed terminal request.
			const retryResponse = await request.send(request.url.href, { ...request.init, headers: Object.fromEntries(headers), redirect: "manual" });
			challengedRequests.delete(retryResponse);
			return retryResponse;
		},
	};
};
