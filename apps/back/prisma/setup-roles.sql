-- Separates the role that owns the schema from the role the application uses.
-- Run as a superuser, connected to the application database. Safe to re-run.
-- Passwords are intentionally not set here; set them with psql's \password.
--
--   goveny_admin  owns the database and tables; used by Prisma migrations.
--   goveny_app    reads and writes data only; used by the API and the seed.

\set ON_ERROR_STOP on

SELECT 'CREATE ROLE goveny_admin LOGIN'
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'goveny_admin') \gexec

SELECT 'CREATE ROLE goveny_app LOGIN'
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'goveny_app') \gexec

-- `prisma migrate dev` creates a temporary shadow database. Revoke this where
-- only `prisma migrate deploy` runs, such as production.
ALTER ROLE goveny_admin CREATEDB;

ALTER DATABASE :"DBNAME" OWNER TO goveny_admin;
REVOKE ALL ON DATABASE :"DBNAME" FROM PUBLIC;
GRANT CONNECT ON DATABASE :"DBNAME" TO goveny_app;

ALTER SCHEMA public OWNER TO goveny_admin;
GRANT USAGE ON SCHEMA public TO goveny_app;

-- Applies to everything goveny_admin creates from now on.
ALTER DEFAULT PRIVILEGES FOR ROLE goveny_admin IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO goveny_app;
ALTER DEFAULT PRIVILEGES FOR ROLE goveny_admin IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO goveny_app;

-- Covers objects that already existed when this script runs.
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO goveny_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO goveny_app;

-- The migration history belongs to goveny_admin only. The table exists after the
-- first migration, so re-run this script then.
SELECT 'REVOKE ALL ON public._prisma_migrations FROM goveny_app'
WHERE to_regclass('public._prisma_migrations') IS NOT NULL \gexec
