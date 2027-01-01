/// <reference lib="deno.ns" />

import { createClient } from "@supabase/supabase-js";

const BUCKET = "note-images";
const BATCH_SIZE = 100;

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405 },
    );
  }

  const authHeader = req.headers.get("Authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return Response.json(
      { error: "Unauthorized" },
      { status: 401 },
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const secretKeys = Deno.env.get("SUPABASE_SECRET_KEYS");

  const secretKey = secretKeys
    ? JSON.parse(secretKeys).default
    : Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!supabaseUrl || !secretKey) {
    return Response.json(
      { error: "Server configuration error" },
      { status: 500 },
    );
  }

  const admin = createClient(supabaseUrl, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  try {
    const token = authHeader.slice(7);

    const { data: authData, error: authError } = await admin.auth.getUser(
      token,
    );

    if (authError || !authData.user) {
      return Response.json(
        { error: "Unauthorized" },
        { status: 401 },
      );
    }

    const userId = authData.user.id;
    const folder = userId;

    while (true) {
      const { data: files, error: listError } = await admin.storage.from(BUCKET)
        .list(folder, {
          limit: BATCH_SIZE,
          offset: 0,
        });

      if (listError) throw listError;

      if (!files?.length) break;

      if (files.some((file) => !file.id)) {
        throw new Error("Unexpected nested storage folder");
      }

      const paths = files.map(
        (file) => `${folder}/${file.name}`,
      );

      const { error: storageError } = await admin.storage.from(BUCKET).remove(
        paths,
      );

      if (storageError) throw storageError;
    }

    const { error: notesError } = await admin
      .from("notes")
      .delete()
      .eq("user_id", userId);

    if (notesError) throw notesError;

    const { error: deleteError } = await admin.auth.admin.deleteUser(userId);

    if (deleteError) throw deleteError;

    return Response.json({
      success: true,
    });
  } catch (error) {
    console.error("Account deletion failed:", error);

    return Response.json(
      { error: "Account deletion failed" },
      { status: 500 },
    );
  }
});
