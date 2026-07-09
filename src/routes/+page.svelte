<script lang="ts">
	import { ImgproxyImage, buildImgproxyUrl, configureImgproxy } from '../lib/index.js';

	configureImgproxy({
		baseUrl: 'https://images.example.com',
		basePath: 'blog'
	});

	const exampleUrl = buildImgproxyUrl({ source: 'blog/test.jpg', width: 640 });
</script>

<svelte:head>
	<title>svelte-imgproxy demo</title>
</svelte:head>

<main>
	<h1>svelte-imgproxy</h1>
	<p>Drop an image into your bucket at <code>blog/test.jpg</code>, then this demo URL should work:</p>
	<p><a href={exampleUrl}>{exampleUrl}</a></p>

	<ImgproxyImage
		image="test.jpg"
		alt="Demo optimized image"
		class="demo-image"
		widths={[320, 640, 960, 1280]}
	/>
</main>

<style>
	main {
		max-width: 72rem;
		margin: 4rem auto;
		padding: 0 1rem;
		font-family: system-ui, sans-serif;
	}

	:global(.demo-image) {
		display: block;
		width: 100%;
		height: auto;
		border-radius: 1rem;
		background: #eee;
	}
</style>
