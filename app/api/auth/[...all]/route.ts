import { NextResponse } from "next/server";
import { authConfigured, getAuth } from "@/lib/server/auth";

async function handler(req: Request) {
  if (!authConfigured()) {
    return NextResponse.json({ message: "Accounts aren't set up on this site yet." }, { status: 503 });
  }
  return getAuth().handler(req);
}

export { handler as GET, handler as POST };
