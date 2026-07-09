export { default as ImgproxyImage } from './ImgproxyImage.svelte';
export { default as ImgOptim } from './ImgproxyImage.svelte';

export {
	DEFAULT_SIZES,
	DEFAULT_WIDTHS,
	buildImgproxySrcset,
	buildImgproxyUrl,
	configureImgproxy,
	getImgproxyConfig,
	pickFallbackWidth,
	resetImgproxyConfig,
	resolveImgproxySource
} from './imgproxy.js';

export type { BuildImgproxyUrlOptions, ImgproxyConfig, ImgproxySourceInput } from './imgproxy.js';
