-- MayankDBChanges.sql
-- Purpose: Log and document ALL database schema changes made during development.
-- Usage: For every DB schema change, append a new section with the date, author,
--        summary, rationale, affected objects, and the exact SQL (idempotent if possible).

/*
=====================================================================
CHANGE 000 - TEMPLATE (COPY FOR NEW ENTRIES)
---------------------------------------------------------------------
Date: YYYY-MM-DD
Author: Your Name
Summary: One-line summary of the schema change
Rationale: Why is this change required?
Affected Objects: schema.table, indexes, constraints, triggers, etc.
Backward Compatibility: Yes/No (explain)
Related Ticket/Doc: link or ID

SQL:
-- Place the exact SQL here. Prefer IF EXISTS/IF NOT EXISTS when supported.
-- Example:
-- ALTER TABLE public.users ADD COLUMN example_col text;

Rollback:
-- Exact rollback SQL if applicable.
-- Example:
-- ALTER TABLE public.users DROP COLUMN IF EXISTS example_col;
=====================================================================
*/

-- No database schema changes recorded yet.
/*
=====================================================================
CHANGE 003 - Add address column to users
---------------------------------------------------------------------
Date: 2025-08-26
Author: Mayank / Assistant
Summary: Add nullable address field to users table for storing mailing/location address
Rationale: Needed to display user's address in profile and future features
Affected Objects: public.users
Backward Compatibility: Yes (nullable, IF NOT EXISTS)
Related Ticket/Doc: Backend changelog 2025-08-26

SQL:
ALTER TABLE users ADD COLUMN IF NOT EXISTS address VARCHAR(255);

Rollback:
ALTER TABLE users DROP COLUMN IF EXISTS address;
=====================================================================
*/

/*
=====================================================================
CHANGE 004 - Add gender column to users
---------------------------------------------------------------------
Date: 2025-08-26
Author: Mayank / Assistant
Summary: Add nullable gender field to users table
Rationale: Needed for user profile display and edits
Affected Objects: public.users
Backward Compatibility: Yes (nullable, IF NOT EXISTS)
Related Ticket/Doc: Backend changelog 2025-08-26

SQL:
ALTER TABLE users ADD COLUMN IF NOT EXISTS gender VARCHAR(20);

Rollback:
ALTER TABLE users DROP COLUMN IF EXISTS gender;
=====================================================================
*/


