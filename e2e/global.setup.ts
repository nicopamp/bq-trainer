/**
 * Runs once before all tests. Ensures the e2e test user exists in Supabase
 * with a known password and a seeded profile, using the service role admin API.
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

  // Find or create the test user — never fail if they already exist.
  let userId: string;
  const { data: { users } } = await admin.auth.admin.listUsers();
  const existing = users.find((u) => u.email === TEST_EMAIL);

  if (existing) {
    userId = existing.id;
    // Reset password so auth.setup.ts can always sign in with TEST_PASSWORD.
    const { error } = await admin.auth.admin.updateUserById(userId, {
      password: TEST_PASSWORD,
      email_confirm: true,
    });
    if (error) throw new Error(`Failed to reset test user: ${error.message}`);
  } else {
    const { data: created, error } = await admin.auth.admin.createUser({
      email: TEST_EMAIL,
      password: TEST_PASSWORD,
      email_confirm: true,
    });
    if (error || !created.user) throw new Error(`Failed to create test user: ${error?.message}`);
    userId = created.user.id;
  }

  // Upsert the profile so /home doesn't redirect to /onboarding.
  const { error: profileError } = await admin
    .from("profiles")
    .upsert(
      { user_id: userId, full_name: "E2E Test User", quiz_category: "TBQ", church: "E2E Church" },
      { onConflict: "user_id" }
    );
  if (profileError) throw new Error(`Failed to upsert profile: ${profileError.message}`);

  // Reset verse state so every test run starts from a known 'new' baseline.
  // Delete existing rows, then re-seed via the RPC (same logic the home page uses).
  const { error: deleteError } = await admin
    .from("user_verses")
    .delete()
    .eq("user_id", userId);
  if (deleteError) throw new Error(`Failed to reset user_verses: ${deleteError.message}`);

  const { error: seedError } = await admin.rpc("ensure_user_verses", { p_user_id: userId });
  if (seedError) throw new Error(`Failed to seed user_verses: ${seedError.message}`);
});
