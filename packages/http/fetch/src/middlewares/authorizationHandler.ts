/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { type RequestOption } from "@microsoft/kiota-abstractions";
import { Span, trace } from "@opentelemetry/api";

import { getObservabilityOptionsFromRequest } from "../observabilityOptions";
import type { Middleware } from "./middleware";
import { getBrowserBaseUrl } from "../utils/browserBaseUrl";
import type { FetchRequestInit } from "../utils/fetchDefinitions";
import { getRequestHeader, setRequestHeader } from "../utils/headersUtil";
import { BaseBearerTokenAuthenticationProvider } from "@microsoft/kiota-abstractions";

export class AuthorizationHandler implements Middleware {
	next: Middleware | undefined;

	/**
	 * A member holding the name of content range header
	 */
	private static readonly AUTHORIZATION_HEADER = "Authorization";

	public constructor(private readonly authenticationProvider: BaseBearerTokenAuthenticationProvider) {
		if (!authenticationProvider) {
			throw new Error("authenticationProvider cannot be undefined");
		}
	}

	public execute(url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>): Promise<Response> {
		const obsOptions = getObservabilityOptionsFromRequest(requestOptions);
		if (obsOptions) {
			return trace.getTracer(obsOptions.getTracerInstrumentationName()).startActiveSpan("authorizationHandler - execute", async (span) => {
				try {
					span.setAttribute("com.microsoft.kiota.handler.authorization.enable", true);
					return await this.executeInternal(url, requestInit as FetchRequestInit, requestOptions, span);
				} catch (error) {
					span.recordException(error as Error);
					throw error;
				} finally {
					span.end();
				}
			});
		}
		return this.executeInternal(url, requestInit as FetchRequestInit, requestOptions, undefined);
	}

	private async executeInternal(url: string, fetchRequestInit: FetchRequestInit, requestOptions?: Record<string, RequestOption>, span?: Span): Promise<Response> {
		const baseUrl = getBrowserBaseUrl();
		const requestUrl = baseUrl === undefined ? url : new URL(url, baseUrl).href;
		if (this.authorizationIsPresent(fetchRequestInit)) {
			span?.setAttribute("com.microsoft.kiota.handler.authorization.token_present", true);
			return await this.next!.execute(requestUrl, fetchRequestInit as RequestInit, requestOptions);
		}

		const token = await this.authenticateRequest(requestUrl);
		setRequestHeader(fetchRequestInit, AuthorizationHandler.AUTHORIZATION_HEADER, `Bearer ${token}`);
		const response = await this.next?.execute(requestUrl, fetchRequestInit as RequestInit, requestOptions);
		if (!response) {
			throw new Error("Response is undefined");
		}
		if (response.status !== 401) {
			return response;
		}
		const claims = this.getClaimsFromResponse(response);
		if (!claims) {
			return response;
		}
		span?.addEvent("com.microsoft.kiota.handler.authorization.challenge_received");
		const claimsToken = await this.authenticateRequest(requestUrl, claims);
		setRequestHeader(fetchRequestInit, AuthorizationHandler.AUTHORIZATION_HEADER, `Bearer ${claimsToken}`);
		span?.setAttribute("http.request.resend_count", 1);
		const retryResponse = await this.next?.execute(requestUrl, fetchRequestInit as RequestInit, requestOptions);
		if (!retryResponse) {
			throw new Error("Response is undefined");
		}
		return retryResponse;
	}

	private authorizationIsPresent(request: FetchRequestInit | undefined): boolean {
		if (!request) {
			return false;
		}
		const authorizationHeader = getRequestHeader(request, AuthorizationHandler.AUTHORIZATION_HEADER);
		return authorizationHeader !== undefined && authorizationHeader !== null;
	}

	private async authenticateRequest(url: string, claims?: string): Promise<string> {
		const additionalAuthenticationContext = {} as Record<string, unknown>;
		if (claims) {
			additionalAuthenticationContext.claims = claims;
		}
		return await this.authenticationProvider.accessTokenProvider.getAuthorizationToken(url, additionalAuthenticationContext);
	}

	private readonly getClaimsFromResponse = (response: Response, claims?: string) => {
		if (response.status === 401 && !claims) {
			// avoid infinite loop, we only retry once
			// no need to check for the content since it's an array and it doesn't need to be rewound
			const rawAuthenticateHeader = response.headers.get("WWW-Authenticate");
			if (rawAuthenticateHeader && /^Bearer /gi.test(rawAuthenticateHeader)) {
				const rawParameters = rawAuthenticateHeader.replace(/^Bearer /gi, "").split(",");
				for (const rawParameter of rawParameters) {
					const trimmedParameter = rawParameter.trim();
					if (/claims="[^"]+"/gi.test(trimmedParameter)) {
						return trimmedParameter.replace(/claims="([^"]+)"/gi, "$1");
					}
				}
			}
		}
		return undefined;
	};
}
