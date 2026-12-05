-- Events are stored as activities with category 'event'; allow it in the check constraint.
alter table public.activities drop constraint if exists activities_category_check;
alter table public.activities add constraint activities_category_check
  check (category in ('spa', 'adventure', 'leisure', 'kids', 'food', 'event', 'other'));
