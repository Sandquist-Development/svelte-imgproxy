<script lang="ts">
	import type { Snippet } from 'svelte';
	import { setImgproxyConfigContext } from './imgproxy.js';
	import type { ImgproxyConfigOverride } from './imgproxy.js';

	type Props = {
		/** Configuration inherited by all nested Image components. */
		config: ImgproxyConfigOverride;
		children: Snippet;
	};

	let { config, children }: Props = $props();

	setImgproxyConfigContext(() => config);
</script>

{@render children()}
