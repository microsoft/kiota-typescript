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
import type { FetchRequestInit } from "../utils/fetchDefinitions";
import { setRequestHeader } from "../utils/headersUtil";
import { getClaimsReplay, getRequestOrigin } from "../utils/claimsReplay";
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
		if (this.authorizationIsPresent(fetchRequestInit)) {
			span?.setAttribute("com.microsoft.kiota.handler.authorization.token_present", true);
			return await this.next!.execute(url, fetchRequestInit as RequestInit, requestOptions);
		}

		const token = await this.authenticateRequest(url);
		setRequestHeader(fetchRequestInit, AuthorizationHandler.AUTHORIZATION_HEADER, `Bearer ${token}`);
		const requestOrigin = getRequestOrigin(url);
		const response = await this.next?.execute(url, fetchRequestInit as RequestInit, requestOptions);
		if (!response) {
			throw new Error("Response is undefined");
		}
		const replay = getClaimsReplay(response, requestOrigin);
		if (!replay) {
			return response;
		}
		span?.addEvent("com.microsoft.kiota.handler.authorization.challenge_received");
		const claimsToken = await this.authenticateRequest(replay.url, replay.claims);
		const headers = new Headers(replay.init.headers);
		headers.set(AuthorizationHandler.AUTHORIZATION_HEADER, `Bearer ${claimsToken}`);
		span?.setAttribute("http.request.resend_count", 1);
		if (!response.bodyUsed) void response.body?.cancel().catch(() => undefined);
		return await replay.send(headers);
	}

	private authorizationIsPresent(request: FetchRequestInit | undefined): boolean {
		return new Headers(request?.headers).has(AuthorizationHandler.AUTHORIZATION_HEADER);
	}

	private async authenticateRequest(url: string, claims?: string): Promise<string> {
		const additionalAuthenticationContext = {} as Record<string, unknown>;
		if (claims) {
			additionalAuthenticationContext.claims = claims;
		}
		return await this.authenticationProvider.accessTokenProvider.getAuthorizationToken(url, additionalAuthenticationContext);
	}
}
