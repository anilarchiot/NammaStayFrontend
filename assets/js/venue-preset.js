// "Pool, huts & events" starter: a resort-mode property with huts to stay in, pool passes for day visitors
// and workshops/events with limited seats. The flag is kept on this device; the examples are only suggestions.
const KEY = (pid) => `ns.venue.${pid}`;
export const markVenue = (pid) => { try { localStorage.setItem(KEY(pid), '1'); } catch { /* ignore */ } };
export const isVenue = (pid) => { try { return localStorage.getItem(KEY(pid)) === '1'; } catch { return false; } };

export const VENUE_HUTS = [{ name: 'Bamboo Hut', count: 2, max: 3, rate: 2500 }];

export const VENUE_DAY_PASSES = [
  { name: 'Pool entry', includes: 'Bio-pool access, towel, changing room', lunch: false, adult_paise: 50000, child_paise: 10000, capacity: 40 },
  { name: 'Pool + lunch (full day)', includes: 'Bio-pool all day, lunch, hut lounge', lunch: true, adult_paise: 90000, child_paise: 45000, capacity: 25 },
];

export const VENUE_ACTIVITIES = [
  { name: 'Sunrise yoga by the pool', category: 'spa', duration_min: 60, price_paise: 50000, capacity: 15, slots: ['06:30'] },
];

export const VENUE_EVENTS = [
  { name: 'Weekend workshop', category: 'event', duration_min: 180, price_paise: 150000, capacity: 20, slots: ['10:00'] },
  { name: 'Evening music & bonfire', category: 'event', duration_min: 120, price_paise: 80000, child_paise: 40000, capacity: 40, slots: ['17:00'] },
];
