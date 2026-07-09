<script lang="ts">
	import type { HTMLImgAttributes } from 'svelte/elements';
	import {
		buildImgproxySrcset,
		buildImgproxyUrl,
		getImgproxyConfig,
		pickFallbackWidth,
		resolveImgproxySource
	} from './imgproxy.js';

	type Props = Omit<HTMLImgAttributes, 'src' | 'srcset' | 'sizes'> & {
		/** Image filename/key. Uses configured project by default, e.g. `hero.jpg` -> `blog/hero.jpg`. */
		image?: string;

		/** Dynamic source/key. Relative values can use configured project; absolute URLs are encoded for /plain/. */
		url?: string;

		/** Full object key, used as-is without adding the configured project. */
		objectKey?: string;

		/** Per-image project override. */
		project?: string;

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

		/** Override configured signature segment. */
		signature?: string;

		/** Responsive image sizes attribute. */
		sizes?: string;
	};

	let {
		image,
		url,
		objectKey,
		project,
		alt,
		widths,
		fallbackWidth,
		quality,
		format,
		cacheBuster,
		processingOptions,
		baseUrl,
		signature,
		sizes,
		class: className,
		loading = 'lazy',
		decoding = 'async',
		...rest
	}: Props = $props();

	const cfg = $derived(getImgproxyConfig());
	const resolvedWidths = $derived(widths ?? cfg.widths ?? [320, 640, 960, 1280, 1920]);
	const resolvedSizes = $derived(sizes ?? cfg.sizes ?? '(max-width: 1280px) 100vw, 1280px');
	const source = $derived(resolveImgproxySource({ image, url, objectKey, project }));
	const resolvedFallbackWidth = $derived(pickFallbackWidth(resolvedWidths, fallbackWidth));

	const src = $derived(
		buildImgproxyUrl({
			source,
			width: resolvedFallbackWidth,
			baseUrl,
			signature,
			quality,
			format,
			cacheBuster,
			processingOptions
		})
	);

	const srcset = $derived(
		buildImgproxySrcset({
			source,
			widths: resolvedWidths,
			baseUrl,
			signature,
			quality,
			format,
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
