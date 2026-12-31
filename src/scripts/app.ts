import { initTheme } from './theme';
import { initTips } from './tips';
import { initMedia } from './media';
import { initReveal } from './reveal';
import { initLangSwitch } from './lang-switch';
import { initPostsIndex } from './posts-index';
import { initPostDetail } from './post-detail';

function init(): void {
	initTheme();
	initTips();
	initMedia();
	initReveal();
	initLangSwitch();
	initPostsIndex();
	initPostDetail();
}

if (document.readyState === 'loading') {
	document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
	init();
}
