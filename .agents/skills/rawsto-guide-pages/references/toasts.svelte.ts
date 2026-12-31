// Minimal toast store for guide share feedback (extracted from rawsto toasts.svelte.ts).
export type ToastKind = 'success' | 'info';

export type ToastItem = {
	id: number;
	kind: ToastKind;
	title: string;
	message: string;
};

let nextId = 1;
let items = $state<ToastItem[]>([]);

export const toasts = {
	get items() {
		return items;
	},
	push(toast: Omit<ToastItem, 'id'>) {
		const id = nextId++;
		items = [...items, { ...toast, id }];
		setTimeout(() => toasts.dismiss(id), 5200);
		return id;
	},
	dismiss(id: number) {
		items = items.filter((toast) => toast.id !== id);
	}
};

export function pushSuccess(title: string, message: string) {
	toasts.push({ kind: 'success', title, message });
}

export function pushInfo(title: string, message: string) {
	toasts.push({ kind: 'info', title, message });
}
