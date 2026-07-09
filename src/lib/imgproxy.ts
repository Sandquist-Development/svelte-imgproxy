export const DEFAULT_WIDTHS = [320, 640, 960, 1280, 1920] as const;
export const DEFAULT_SIZES = '(max-width: 1280px) 100vw, 1280px';

export type ImgproxyConfig = {
	/** Public imgproxy endpoint, e.g. https://images.sandquist.se */
	baseUrl: string;

	/** Default project/key prefix, e.g. blog, portfolio, customer-x */
	project?: string;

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
	/** Image filename/key. If a project is configured, this becomes `${project}/${image}`. */
	image?: string;

	/** Dynamic source string. Relative values can still use the configured project. */
	url?: string;

	/** Full object key, used as-is without adding the project prefix. */
	objectKey?: string;

	/** Per-image project override. */
	project?: string;
};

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
	const source = input.objectKey ?? input.url ?? input.image;

	if (!source) {
		throw new Error('svelte-imgproxy: provide one of `image`, `url`, or `objectKey`.');
	}

	const cleanSource = trimLeadingSlash(source);

	if (input.objectKey || isAbsoluteSource(cleanSource)) {
		return cleanSource;
	}

	const project = input.project ?? cfg.project;

	if (!project) {
		return cleanSource;
	}

	const cleanProject = trimSlashes(project);

	// If the caller already passed a key with this project prefix, do not double-prefix.
	if (cleanSource === cleanProject || cleanSource.startsWith(`${cleanProject}/`)) {
		return cleanSource;
	}

	return `${cleanProject}/${cleanSource}`;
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
