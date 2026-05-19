/**
 * Runs once before all tests. Creates (or resets) a test user in Supabase
 * using the service role admin API so we have valid credentials to sign in with.
 */
import { test as setup } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { TEST_EMAIL, TEST_PASSWORD } from "./constants";

setup("create test user", async () => {
  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  // Delete any existing test user so we start clean.
  // listUsers is paginated (default 50); use perPage: 1000 to scan all users
  // so a leftover user from a prior run is always found and removed.
  const { data: { users } } = await admin.auth.admin.listUsers({ perPage: 1000 });
  const existing = users.find((u) => u.email === TEST_EMAIL);
  if (existing) {
    await admin.auth.admin.deleteUser(existing.id);
  }

  // Create a fresh test user with email already confirmed
  const { data: created, error } = await admin.auth.admin.createUser({
    email: TEST_EMAIL,
    password: TEST_PASSWORD,
    email_confirm: true,
  });

  if (error || !created.user) throw new Error(`Failed to create test user: ${error?.message}`);

  // Seed a profile row so /home doesn't redirect to /onboarding
  const { error: profileError } = await admin
    .from("profiles")
    .insert({
      user_id: created.user.id,
      full_name: "E2E Test User",
      quiz_category: "TBQ",
      church: "E2E Church",
    });

  if (profileError) throw new Error(`Failed to seed profile: ${profileError.message}`);
});
