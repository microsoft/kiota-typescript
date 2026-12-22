/**
 * -------------------------------------------------------------------------------------------
 * Copyright (c) Microsoft Corporation.  All Rights Reserved.  Licensed under the MIT License.
 * See License in the project root for license information.
 * -------------------------------------------------------------------------------------------
 */
import { RequestInformation } from "@microsoft/kiota-abstractions";

/** A send-local request that resolves its URL against the same browser base on every access. */
export class BrowserRequestInformation extends RequestInformation {
	/**
	 * Creates a copy of the request for authentication and dispatch.
	 * @param requestInfo The original request.
	 * @param browserBaseUrl The browser base URL captured for this send.
	 * @param initialUrl The initially resolved destination.
	 */
	public constructor(
		requestInfo: RequestInformation,
		private readonly browserBaseUrl: string,
		private readonly initialUrl: URL,
	) {
		super();
		const { headers, pathParameters, queryParameters } = this;
		const requestOptions = requestInfo.getRequestOptions();
		// Copy the URL state as well as the template, without copying methods bound to the original instance.
		const fields = Object.fromEntries(Object.entries(requestInfo).filter(([, value]: [string, unknown]) => typeof value !== "function" && value !== requestOptions));
		Object.assign(this, fields, { headers, pathParameters, queryParameters });
		Object.assign(pathParameters, requestInfo.pathParameters);
		Object.assign(queryParameters, requestInfo.queryParameters);
		Object.assign(this.getRequestOptions(), requestOptions);
		requestInfo.headers.forEach((values, name) => headers.add(name, ...values));
	}

	/** @inheritdoc */
	public override get URL(): string {
		const url = new URL(super.URL, this.browserBaseUrl);
		if (url.protocol !== this.initialUrl.protocol || url.origin !== this.initialUrl.origin) {
			throw new Error("The browser request origin changed during authentication");
		}
		return url.href;
	}

	/** @inheritdoc */
	public override set URL(url: string) {
		super.URL = url;
	}
}
