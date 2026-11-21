alter table providers
  add constraint providers_latitude_range_check
    check (latitude is null or latitude between -90 and 90),
  add constraint providers_longitude_range_check
    check (longitude is null or longitude between -180 and 180);
