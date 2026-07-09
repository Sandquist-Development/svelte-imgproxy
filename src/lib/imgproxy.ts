import { getContext, hasContext, setContext } from 'svelte';

export const DEFAULT_WIDTHS = [320, 640, 960, 1280, 1920] as const;
export const DEFAULT_SIZES = '(max-width: 1280px) 100vw, 1280px';

export type ImgproxyConfig = {
	/** Public imgproxy endpoint, e.g. https://images.example.com */
	baseUrl: string;

	/** Default source-key prefix, e.g. blog, uploads, customer-x. */
	basePath?: string;

	/** imgproxy signature segment. Defaults to unsafe. */
	signature?: string;

	/** Default responsive widths for srcset. */
	widths?: number[];

	/** Default sizes attribute for responsive images. */
	sizes?: string;

	/** Default quality processing option. */
	quality?: number;

	/** Optional default output format, e.g. webp, avif, jpg, png. */
	format?: string;
};

export type ImgproxySourceInput = {
	/** Image filename/key. If a basePath is configured, this becomes `${basePath}/${image}`. */
	image?: string;

	/** Dynamic source string. Relative values can still use the configured basePath. */
	url?: string;

	/** Full object key, used as-is without adding the configured basePath. */
	objectKey?: string;

	/** Per-image base path override. */
	basePath?: string;

	/** Set false to bypass the configured or supplied basePath. */
	useBasePath?: boolean;
};

/** Configuration accepted by an individual component or helper call. */
export type ImgproxyConfigOverride = Partial<ImgproxyConfig>;

const IMGPROXY_CONFIG_CONTEXT = Symbol('svelte-imgproxy.config');

/** Sets a reactive configuration getter for descendant Image components. */
export function setImgproxyConfigContext(getConfig: () => ImgproxyConfigOverride) {
	setContext(IMGPROXY_CONFIG_CONTEXT, getConfig);
}

/** Reads the nearest ImgproxyProvider configuration, if there is one. */
export function getImgproxyConfigContext(): (() => ImgproxyConfigOverride) | undefined {
	return hasContext(IMGPROXY_CONFIG_CONTEXT)
		? getContext<() => ImgproxyConfigOverride>(IMGPROXY_CONFIG_CONTEXT)
		: undefined;
}

export type BuildImgproxyUrlOptions = {
	source: string;
	width: number;
	baseUrl?: string;
	signature?: string;
	quality?: number;
	format?: string;
	cacheBuster?: string;
	processingOptions?: string[];
};

const defaultConfig: ImgproxyConfig = {
	baseUrl: '',
	signature: 'unsafe',
	widths: [...DEFAULT_WIDTHS],
	sizes: DEFAULT_SIZES
};

let config: ImgproxyConfig = { ...defaultConfig };

export function configureImgproxy(nextConfig: ImgproxyConfig) {
	config = {
		...config,
		...nextConfig,
		baseUrl: stripTrailingSlash(nextConfig.baseUrl ?? config.baseUrl)
	};
}

export function getImgproxyConfig(): Readonly<ImgproxyConfig> {
	return config;
}

export function resetImgproxyConfig() {
	config = { ...defaultConfig, widths: [...DEFAULT_WIDTHS] };
}

export function resolveImgproxySource(input: ImgproxySourceInput, cfg: ImgproxyConfig = config) {
	const suppliedSources = [input.image, input.url, input.objectKey].filter(
		(source): source is string => Boolean(source)
	);

	if (suppliedSources.length !== 1) {
		throw new Error('svelte-imgproxy: provide exactly one of `image`, `url`, or `objectKey`.');
	}

	const source = suppliedSources[0];

	const cleanSource = trimLeadingSlash(source);

	if (input.objectKey || isAbsoluteSource(cleanSource)) {
		return cleanSource;
	}

	if (input.useBasePath === false) {
		return cleanSource;
	}

	const basePath = input.basePath ?? cfg.basePath;

	if (!basePath) {
		return cleanSource;
	}

	const cleanBasePath = trimSlashes(basePath);

	// If the caller already passed a key with this base path, do not double-prefix.
	if (cleanSource === cleanBasePath || cleanSource.startsWith(`${cleanBasePath}/`)) {
		return cleanSource;
	}

	return `${cleanBasePath}/${cleanSource}`;
}

/**
 * Combines a per-call override with configured defaults. This is useful for
 * SSR, where module-level configuration could otherwise be shared by requests.
 */
export function resolveImgproxyConfig(override: ImgproxyConfigOverride = {}): ImgproxyConfig {
	return {
		...config,
		...override,
		baseUrl: stripTrailingSlash(override.baseUrl ?? config.baseUrl),
		widths: override.widths ?? config.widths,
		sizes: override.sizes ?? config.sizes
	};
}

export function buildImgproxyUrl(options: BuildImgproxyUrlOptions) {
	const cfg = getImgproxyConfig();
	const baseUrl = stripTrailingSlash(options.baseUrl ?? cfg.baseUrl);
	const signature = options.signature ?? cfg.signature ?? 'unsafe';
	const quality = options.quality ?? cfg.quality;
	const format = options.format ?? cfg.format;

	if (!baseUrl) {
		throw new Error('svelte-imgproxy: missing imgproxy `baseUrl`. Call configureImgproxy({ baseUrl }) first, or pass `baseUrl` to the component.');
	}

	const processingOptions = [
		`rs:fit:${options.width}:0`,
		...(quality ? [`q:${quality}`] : []),
		...(options.cacheBuster ? [`cb:${encodeURIComponent(options.cacheBuster)}`] : []),
		...(options.processingOptions ?? [])
	];

	const source = encodePlainSource(options.source);
	const extension = format ? `@${encodeURIComponent(format)}` : '';

	return `${baseUrl}/${signature}/${processingOptions.join('/')}/plain/${source}${extension}`;
}

export function buildImgproxySrcset(options: Omit<BuildImgproxyUrlOptions, 'width'> & { widths: readonly number[] }) {
	return options.widths
		.filter(isValidWidth)
		.map((width) => `${buildImgproxyUrl({ ...options, width })} ${width}w`)
		.join(', ');
}

export function pickFallbackWidth(widths: readonly number[], fallbackWidth?: number) {
	if (fallbackWidth && isValidWidth(fallbackWidth)) return fallbackWidth;

	const validWidths = widths.filter(isValidWidth);
	return validWidths[Math.floor(validWidths.length / 2)] ?? 640;
}

function encodePlainSource(source: string) {
	// For object keys with server-side IMGPROXY_BASE_URL, keep slashes readable:
	//   /plain/blog/my%20image.jpg
	// For full URLs, encode the whole URL so ?, # and @ cannot break imgproxy parsing.
	if (isAbsoluteSource(source)) {
		return encodeURIComponent(source);
	}

	return trimLeadingSlash(source).split('/').map(encodeURIComponent).join('/');
}

function isAbsoluteSource(source: string) {
	return /^[a-z][a-z\d+.-]*:\/\//i.test(source);
}

function isValidWidth(width: number) {
	return Number.isFinite(width) && width > 0;
}

function stripTrailingSlash(value: string) {
	return value.replace(/\/+$/, '');
}

function trimLeadingSlash(value: string) {
	return value.replace(/^\/+/, '');
}

function trimSlashes(value: string) {
	return value.replace(/^\/+|\/+$/g, '');
}
