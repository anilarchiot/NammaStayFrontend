-- Guest address (filled by hand or read from the ID photo on the check-in forms).
alter table public.guests
  add column if not exists address text check (char_length(address) <= 300),
  add column if not exists city    text check (char_length(city) <= 80),
  add column if not exists state   text check (char_length(state) <= 80),
  add column if not exists pincode text check (char_length(pincode) <= 12);
