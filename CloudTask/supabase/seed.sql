-- ============================================================================
-- Optional Sample Seed Data for CloudTask
-- 1. First register a student account via the app (or Supabase Auth).
-- 2. Copy your user UUID from Supabase Dashboard -> Authentication -> Users.
-- 3. Replace '00000000-0000-0000-0000-000000000000' below and run in SQL Editor.
-- ============================================================================

/*
INSERT INTO public.tasks (user_id, title, description, course, priority, status, deadline)
VALUES
  (
    '00000000-0000-0000-0000-000000000000',
    'Complete Cloud Architecture Report',
    'Write sections on IaaS, PaaS, SaaS, and serverless deployment.',
    'CS402 Cloud Computing',
    'high',
    'pending',
    CURRENT_DATE + INTERVAL '3 days'
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'Database Normalization Lab',
    'Convert sample ER diagram into 3NF PostgreSQL tables.',
    'CS301 DBMS',
    'medium',
    'pending',
    CURRENT_DATE + INTERVAL '6 days'
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'Set Up GitHub Actions CI Pipeline',
    'Configure lint, test, and Vite build checks on main branch.',
    'SE310 DevOps',
    'medium',
    'completed',
    CURRENT_DATE - INTERVAL '1 day'
  ),
  (
    '00000000-0000-0000-0000-000000000000',
    'Review Operating Systems Deadlock Notes',
    'Read chapters 7 and 8 before Friday quiz.',
    'CS204 OS',
    'low',
    'pending',
    CURRENT_DATE + INTERVAL '10 days'
  );
*/
