// Activities & spa — see activities-view.js (shared with Events).
import { page } from '../core.js';
import { run } from './activities-view.js';

page('activities', (ctx) => run(ctx, false));
