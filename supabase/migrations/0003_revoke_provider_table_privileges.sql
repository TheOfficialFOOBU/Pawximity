-- Keep client access on the public views only.
revoke select, insert, update, delete, truncate, references, trigger on table
  providers,
  provider_services,
  provider_photos,
  provider_reviews
from anon, authenticated;
revoke select, insert, update, delete, truncate, references, trigger on table
  providers,
  provider_services,
  provider_photos,
  provider_reviews
from public;

revoke insert, update, delete, truncate, references, trigger on table
  public_providers,
  public_provider_services,
  public_provider_photos,
  public_provider_reviews
from anon, authenticated;
revoke insert, update, delete, truncate, references, trigger on table
  public_providers,
  public_provider_services,
  public_provider_photos,
  public_provider_reviews
from public;

grant select on table
  public_providers,
  public_provider_services,
  public_provider_photos,
  public_provider_reviews
to anon, authenticated;

revoke insert, update, delete, truncate, references, trigger on table provider_categories from anon, authenticated;
revoke insert, update, delete, truncate, references, trigger on table provider_categories from public;
