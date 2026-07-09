<script lang="ts">
	import type { HTMLImgAttributes } from 'svelte/elements';
	import {
		buildImgproxySrcset,
		buildImgproxyUrl,
		getImgproxyConfigContext,
		pickFallbackWidth,
		resolveImgproxyConfig,
		resolveImgproxySource
	} from './imgproxy.js';
	import type { ImgproxyConfigOverride } from './imgproxy.js';

	type Props = Omit<HTMLImgAttributes, 'src' | 'srcset' | 'sizes'> & {
		/** Image filename/key. Uses configured basePath by default, e.g. `hero.jpg` -> `blog/hero.jpg`. */
		image?: string;

		/** Dynamic source/key. Relative values can use configured basePath; absolute URLs are encoded for /plain/. */
		url?: string;

		/** Full object key, used as-is without adding the configured basePath. */
		objectKey?: string;

		/** Per-image base path override. */
		basePath?: string;

		/** Set false to bypass the configured or supplied basePath. */
		useBasePath?: boolean;

		/** Required accessible alt text. */
		alt: string;

		/** Responsive widths used to generate srcset. */
		widths?: number[];

		/** Width used for the fallback src. Defaults to the middle srcset width. */
		fallbackWidth?: number;

		/** Optional quality override, encoded as `q:<quality>`. */
		quality?: number;

		/** Optional output format, encoded as `@<format>`. */
		format?: string;

		/** Optional cache-buster processing option, encoded as `cb:<value>`. */
		cacheBuster?: string;

		/** Optional extra imgproxy processing options, appended after resize/quality/cachebuster. */
		processingOptions?: string[];

		/** Override configured imgproxy base URL. */
		baseUrl?: string;

		/** Per-component configuration; recommended when server-rendering. */
		config?: ImgproxyConfigOverride;

		/** Override configured signature segment. */
		signature?: string;

		/** Responsive image sizes attribute. */
		sizes?: string;
	};

	let {
		image,
		url,
		objectKey,
		basePath,
		useBasePath,
		alt,
		widths,
		fallbackWidth,
		quality,
		format,
		cacheBuster,
		processingOptions,
		baseUrl,
		config: configOverride,
		signature,
		sizes,
		class: className,
		loading = 'lazy',
		decoding = 'async',
		...rest
	}: Props = $props();

	const getProviderConfig = getImgproxyConfigContext();
	const cfg = $derived(resolveImgproxyConfig({ ...getProviderConfig?.(), ...configOverride }));
	const resolvedWidths = $derived(widths ?? cfg.widths ?? [320, 640, 960, 1280, 1920]);
	const resolvedSizes = $derived(sizes ?? cfg.sizes ?? '(max-width: 1280px) 100vw, 1280px');
	const source = $derived(resolveImgproxySource({ image, url, objectKey, basePath, useBasePath }, cfg));
	const resolvedFallbackWidth = $derived(pickFallbackWidth(resolvedWidths, fallbackWidth));

	const src = $derived(
		buildImgproxyUrl({
			source,
			width: resolvedFallbackWidth,
			baseUrl: baseUrl ?? cfg.baseUrl,
			signature: signature ?? cfg.signature,
			quality: quality ?? cfg.quality,
			format: format ?? cfg.format,
			cacheBuster,
			processingOptions
		})
	);

	const srcset = $derived(
		buildImgproxySrcset({
			source,
			widths: resolvedWidths,
			baseUrl: baseUrl ?? cfg.baseUrl,
			signature: signature ?? cfg.signature,
			quality: quality ?? cfg.quality,
			format: format ?? cfg.format,
			cacheBuster,
			processingOptions
		})
	);
</script>

<img
	{...rest}
	class={className}
	{src}
	{srcset}
	{alt}
	{loading}
	{decoding}
	sizes={resolvedSizes}
/>
