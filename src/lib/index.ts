export { default as ImgproxyImage } from './ImgproxyImage.svelte';
export { default as ImgOptim } from './ImgproxyImage.svelte';
export { default as Image } from './ImgproxyImage.svelte';
export { default as ImgproxyProvider } from './ImgproxyProvider.svelte';

export {
	DEFAULT_SIZES,
	DEFAULT_WIDTHS,
	buildImgproxySrcset,
	buildImgproxyUrl,
	configureImgproxy,
	getImgproxyConfig,
	getImgproxyConfigContext,
	pickFallbackWidth,
	resetImgproxyConfig,
	resolveImgproxyConfig,
	resolveImgproxySource,
	setImgproxyConfigContext
} from './imgproxy.js';

export type {
	BuildImgproxyUrlOptions,
	ImgproxyConfig,
	ImgproxyConfigOverride,
	ImgproxySourceInput
} from './imgproxy.js';
