# svelte-imgproxy

Small Svelte 5 image component + helpers for imgproxy.

Designed for a setup like:

```txt
Svelte app -> https://images.sandquist.se -> imgproxy -> private object storage
```

The default URL shape preserves aspect ratio and fits within width:

```txt
https://images.sandquist.se/unsafe/rs:fit:640:0/plain/blog/hero.jpg
```

## Install locally

```sh
pnpm add ../svelte-imgproxy
```

Or publish it later as a private/public npm package.

## Configure once

In your app entry/layout, configure the singleton:

```ts
import { configureImgproxy } from 'svelte-imgproxy';

configureImgproxy({
  baseUrl: 'https://images.sandquist.se',
  project: 'blog',
  widths: [320, 640, 960, 1280, 1920],
  sizes: '(max-width: 1280px) 100vw, 1280px'
});
```

## Use the component

```svelte
<script lang="ts">
  import { ImgproxyImage } from 'svelte-imgproxy';
</script>

<ImgproxyImage
  image="hero.jpg"
  alt="Hero"
  class="hero-image"
/>
```

With `project: 'blog'`, `image="hero.jpg"` resolves to object key:

```txt
blog/hero.jpg
```

### Per-image project override

```svelte
<ImgproxyImage project="portfolio" image="headshot.jpg" alt="Headshot" />
```

### Full object key

Use `objectKey` when you do **not** want the configured project prefix added:

```svelte
<ImgproxyImage objectKey="customer-x/banner.jpg" alt="Banner" />
```

### Dynamic URL/key

Use `url` for dynamic values:

```svelte
<ImgproxyImage url={post.imageKey} alt={post.title} />
```

If `url` is relative and a project is configured, the project prefix is applied unless it already starts with that project.

### Custom widths

```svelte
<ImgproxyImage
  image="gallery/photo.jpg"
  alt="Gallery photo"
  widths={[400, 800, 1200, 1600]}
  sizes="(max-width: 900px) 100vw, 900px"
/>
```

### Rest props and classes

Most normal `<img>` props are forwarded:

```svelte
<ImgproxyImage
  image="logo.png"
  alt="Logo"
  class="logo"
  style="height: auto; width: 12rem;"
  fetchpriority="high"
/>
```

`loading` defaults to `lazy`; `decoding` defaults to `async`.

## Helper-only usage

```ts
import { buildImgproxyUrl, configureImgproxy } from 'svelte-imgproxy';

configureImgproxy({
  baseUrl: 'https://images.sandquist.se',
  project: 'blog'
});

const url = buildImgproxyUrl({
  source: 'blog/hero.jpg',
  width: 960
});
```

## API exports

- `ImgproxyImage`
- `ImgOptim` alias
- `configureImgproxy(config)`
- `getImgproxyConfig()`
- `resetImgproxyConfig()`
- `buildImgproxyUrl(options)`
- `buildImgproxySrcset(options)`
- `resolveImgproxySource(input)`
- `DEFAULT_WIDTHS`
- `DEFAULT_SIZES`

## Developing

```sh
pnpm install
pnpm run dev
pnpm run check
pnpm run build
```

This repo was created from the official Svelte library template via `sv create --template library`.
