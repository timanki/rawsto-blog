<script lang="ts">
	import Icon from './Icon.svelte';
	import { toasts } from './toasts.svelte.js';
</script>

<div class="toasts" aria-live="polite">
	{#each toasts.items as toast (toast.id)}
		<div class="toast toast-{toast.kind}">
			<span class="toast-icon">
				<Icon name={toast.kind === 'success' ? 'check' : 'info'} />
			</span>
			<div class="toast-body">
				<strong>{toast.title}</strong>
				<p>{toast.message}</p>
			</div>
			<button
				class="toast-close"
				type="button"
				aria-label="Dismiss notification"
				onclick={() => toasts.dismiss(toast.id)}
			>
				<Icon name="x" />
			</button>
		</div>
	{/each}
</div>
