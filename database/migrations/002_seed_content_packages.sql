BEGIN;

INSERT INTO aero.content_packages (slug, name, description, status)
VALUES
  (
    'core',
    'Aero Core',
    'Shared application, timeline, and public museum content.',
    'draft'
  ),
  (
    'tiangong',
    'Tiangong',
    'Tiangong model, inspection, questions, and assembly content.',
    'draft'
  ),
  (
    'iss',
    'International Space Station',
    'ISS model, inspection, questions, and assembly content.',
    'draft'
  )
ON CONFLICT (slug) DO UPDATE
SET
  name = EXCLUDED.name,
  description = EXCLUDED.description;

COMMIT;
