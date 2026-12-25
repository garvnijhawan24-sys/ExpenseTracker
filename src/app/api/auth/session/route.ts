import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/auth";
import { getDb, getSettings, listAccounts } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const email = await getSessionEmail();
  const db = getDb();
  const googleClientId = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "").trim();

  if (!email) {
    return NextResponse.json({
      authenticated: false,
      account: null,
      recentAccountsCount: listAccounts(db).length,
      googleConfigured: googleClientId.length > 0,
      googleClientId: googleClientId || null,
    });
  }

  const settings = getSettings(db, email);
  return NextResponse.json({
    authenticated: true,
    googleConfigured: googleClientId.length > 0,
    googleClientId: googleClientId || null,
    account: {
      vitEmail: settings.vitEmail,
      studentName: settings.studentName,
      batchYear: settings.batchYear,
      yearOfStudyLabel: settings.yearOfStudyLabel,
    },
  });
}
