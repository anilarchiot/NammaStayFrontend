// Events — workshops, music nights and other ticketed events; same engine as Activities (activities-view.js).
import { page } from '../core.js';
import { run } from './activities-view.js';

page('events', (ctx) => run(ctx, true));
