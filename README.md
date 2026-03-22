# Lockr Password Manager

## Phase 1: Supabase Setup
1. Create a new project on [Supabase.com](https://supabase.com/).
2. Navigate to the **SQL Editor** in the Supabase dashboard.
3. Paste and run the contents of `db_schema.sql` to create your `users` and `vault_items` tables.
4. Navigate to **Project Settings** > **API**.
5. Copy your **Project URL** and your **anon** or **service_role** API key.
6. Navigate to the `backend/` directory, duplicate the `.env.example` file to `.env`, and populate those variables securely.
