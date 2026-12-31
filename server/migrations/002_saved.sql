-- Places, hotels and flight options a customer has saved. Trips stay in itineraries.
create table saved_items(
  user_id uuid not null references users on delete cascade,
  kind text not null check(kind in('places','stays','flights')),
  id text not null,
  position int not null,
  data jsonb not null,
  saved_at timestamptz not null default now(),
  primary key(user_id, kind, id)
);
