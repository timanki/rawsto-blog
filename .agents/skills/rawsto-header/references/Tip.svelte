<script lang="ts">
	import { tipPosition } from './tipPosition.js';

	let {
		label,
		placement = 'bottom'
	}: { label: string; placement?: 'bottom' | 'top' } = $props();
</script>

<span class="tip" class:tip-top={placement === 'top'} use:tipPosition>
	<span class="tip-pill">{label}</span>
</span>
