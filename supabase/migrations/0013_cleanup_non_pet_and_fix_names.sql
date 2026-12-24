-- Remove imported non-pet businesses mislabeled as grooming providers.
delete from public.providers
where lower(name) ~ '(carwash|car[[:space:]]+wash|auto[[:space:]]+detailing|autostyle|motor[[:space:]]+wash|vulcanizing|auto[[:space:]]+repair|barbershop)'
  and lower(name) !~ '(pet|vet|veterinary|dog|cat|animal|fur)';

update public.providers
set name = 'Pawsome Pet House PH'
where name = 'Pawsome Pet Lounge';

update public.providers
set name = 'Baluarte des Animales'
where name ilike 'Baluarte des Amimales';
