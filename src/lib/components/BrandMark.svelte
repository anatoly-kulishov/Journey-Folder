<script lang="ts">
	let {
		class: className = '',
		size = 40
	}: {
		class?: string;
		size?: number;
	} = $props();
</script>

<svg
	class="brand-mark {className}"
	viewBox="0 0 512 512"
	width={size}
	height={size}
	aria-hidden="true"
	focusable="false"
>
	<rect width="512" height="512" rx="114" fill="#285A46" />
	<path
		fill="#EBEFEC"
		d="M108 172c0-19.882 16.118-36 36-36h78c10.4 0 20.3 4.6 27.1 12.6l13.4 15.8c4.5 5.3 11.1 8.4 18.1 8.4H368c19.882 0 36 16.118 36 36v184c0 19.882-16.118 36-36 36H144c-19.882 0-36-16.118-36-36V172z"
	/>
	<rect x="134" y="206" width="244" height="12" rx="6" fill="#C5D0C8" />
	<path
		fill="none"
		stroke="#285A46"
		stroke-width="22"
		stroke-linecap="round"
		stroke-linejoin="round"
		d="M178 348c40-70 78-102 128-98 34 3 58 28 78 52"
	/>
	<circle cx="178" cy="348" r="18" fill="#285A46" />
	<path
		fill="#1E4636"
		d="M372 248c-22.091 0-40 17.014-40 38 0 28.5 40 70 40 70s40-41.5 40-70c0-20.986-17.909-38-40-38z"
	/>
	<circle cx="372" cy="286" r="12" fill="#EBEFEC" />
</svg>

<style>
	.brand-mark {
		display: block;
		border-radius: 0.65rem;
		overflow: hidden;
		flex-shrink: 0;
	}
</style>
