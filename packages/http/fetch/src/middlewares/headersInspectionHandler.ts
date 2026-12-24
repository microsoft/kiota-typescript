/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */

import { type RequestOption } from "@microsoft/kiota-abstractions";
import { trace } from "@opentelemetry/api";

import { getObservabilityOptionsFromRequest } from "../observabilityOptions";
import { inspectClaimsReplay } from "../utils/claimsReplay";
import type { Middleware } from "./middleware";
import { HeadersInspectionOptions, HeadersInspectionOptionsKey } from "./options/headersInspectionOptions";

/**
 * Middleware
 * Inspects the headers of the request and response
 */
export class HeadersInspectionHandler implements Middleware {
	/**
	 *
	 * Creates new instance of HeadersInspectionHandler
	 * @param _options The options for inspecting the headers
	 */
	public constructor(private readonly _options: HeadersInspectionOptions = new HeadersInspectionOptions()) {}
	/**
	 *
	 * The next middleware in the middleware chain
	 */
	next: Middleware | undefined;
	public execute(url: string, requestInit: RequestInit, requestOptions?: Record<string, RequestOption>): Promise<Response> {
		let currentOptions = this._options;
		if (requestOptions?.[HeadersInspectionOptionsKey]) {
			currentOptions = requestOptions[HeadersInspectionOptionsKey] as HeadersInspectionOptions;
		}
		const obsOptions = getObservabilityOptionsFromRequest(requestOptions);
		if (obsOptions) {
			return trace.getTracer(obsOptions.getTracerInstrumentationName()).startActiveSpan("headersInspectionHandler - execute", async (span) => {
				try {
					span.setAttribute("com.microsoft.kiota.handler.headersInspection.enable", currentOptions.inspectRequestHeaders || currentOptions.inspectResponseHeaders);
					return await this.executeInternal(url, requestInit, requestOptions, currentOptions);
				} finally {
					span.end();
				}
			});
		}
		return this.executeInternal(url, requestInit, requestOptions, currentOptions);
	}
	private async executeInternal(url: string, requestInit: RequestInit, requestOptions: Record<string, RequestOption> | undefined, currentOptions: HeadersInspectionOptions): Promise<Response> {
		const next = this.next;
		if (!next) {
			throw new Error("next middleware is undefined.");
		}
		const response = await this.inspect(requestInit, currentOptions, () => next.execute(url, requestInit, requestOptions));
		inspectClaimsReplay(response, (send) => (retryUrl, retryInit) => this.inspect(retryInit, currentOptions, () => send(retryUrl, retryInit)));
		return response;
	}

	private async inspect(requestInit: RequestInit, currentOptions: HeadersInspectionOptions, send: () => Promise<Response>): Promise<Response> {
		currentOptions.getRequestHeaders().clear();
		currentOptions.getResponseHeaders().clear();

		if (currentOptions.inspectRequestHeaders && requestInit.headers) {
			for (const [key, value] of new Headers(requestInit.headers).entries()) {
				currentOptions.getRequestHeaders().add(key, value);
			}
		}

		const response = await send();
		if (currentOptions.inspectResponseHeaders && response.headers) {
			for (const [key, value] of response.headers.entries()) {
				currentOptions.getResponseHeaders().add(key, value);
			}
		}

		return response;
	}
}
