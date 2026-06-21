import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const STATUSES = new Set(["APPLIED", "INTERVIEW", "OFFER", "REJECTED"]);

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const jobs = await prisma.application.findMany({
    where: { userId: session.user.id },
    orderBy: { appliedDate: "desc" }
  });

  return NextResponse.json(jobs);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const company = typeof body.company === "string" ? body.company.trim() : "";
  const role = typeof body.role === "string" ? body.role.trim() : "";
  const status = typeof body.status === "string" ? body.status : "APPLIED";
  const notes = typeof body.notes === "string" ? body.notes.trim() : "";

  if (!company || !role) {
    return NextResponse.json(
      { error: "Company and role are required" },
      { status: 400 }
    );
  }

  if (!STATUSES.has(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const job = await prisma.application.create({
    data: {
      company,
      role,
      status,
      notes: notes || null,
      userId: session.user.id
    }
  });

  return NextResponse.json(job, { status: 201 });
}
