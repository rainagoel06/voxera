import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomUUID, randomBytes } from "crypto";
import nodemailer from "nodemailer";
import { db } from "@/lib/db";
import { createSession, destroySession } from "@/lib/session";

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(req: Request, { params }: { params: { action: string } }) {
  if (params.action === "logout") {
    destroySession();
    return NextResponse.json({ ok: true });
  }

  let b: Record<string, unknown>;
  try {
    b = await req.json();
  } catch {
    return bad("Invalid request body.");
  }

  const email = String(b.email ?? "").trim().toLowerCase();
  const pw = String(b.password ?? "");

  if (!/^\S+@\S+\.\S+$/.test(email) || email.length > 254) {
    return bad("Please enter a valid email address.");
  }

  if (params.action === "login") {
    const u = db.prepare("select * from users where lower(email)=?").get(email) as
      | { id: string; email: string; name: string; password_hash: string; verified: number }
      | undefined;

    if (!u || !(await bcrypt.compare(pw, u.password_hash))) {
      return bad("Incorrect email or password.", 401);
    }

    // If user is unverified and no SMTP service is configured (local dev/demo mode), auto-verify
    if (!u.verified) {
      if (!process.env.SMTP_URL) {
        db.prepare("update users set verified=1, verify_token=null where id=?").run(u.id);
        u.verified = 1;
      } else {
        return bad("Please verify your email address before logging in.", 403);
      }
    }

    await createSession(u.id);
    return NextResponse.json({ ok: true, user: { id: u.id, email: u.email, name: u.name } });
  }

  if (params.action === "signup") {
    const name = String(b.name ?? "").trim();
    if (name.length < 2 || name.length > 80) {
      return bad("Please enter your full name (at least 2 characters).");
    }
    if (pw.length < 6 || pw.length > 72) {
      return bad("Password must be at least 6 characters long.");
    }

    const existingUser = db.prepare("select 1 from users where lower(email)=?").get(email);
    if (existingUser) {
      return bad("An account with this email address already exists. Please log in.", 409);
    }

    const id = randomUUID();
    const token = randomBytes(24).toString("hex");
    const smtp = process.env.SMTP_URL;
    const isVerified = smtp ? 0 : 1;

    const pwHash = await bcrypt.hash(pw, 12);
    db.prepare(
      "insert into users(id, email, name, password_hash, verified, verify_token) values(?, ?, ?, ?, ?, ?)"
    ).run(id, email, name, pwHash, isVerified, smtp ? token : null);

    if (!smtp) {
      await createSession(id);
      return NextResponse.json({ ok: true, verify: false, user: { id, email, name } });
    }

    try {
      const transporter = nodemailer.createTransport(smtp);
      const appUrl = process.env.APP_URL || "http://localhost:3000";
      await transporter.sendMail({
        from: process.env.SMTP_FROM || "Voxera <no-reply@example.com>",
        to: email,
        subject: "Verify your Voxera account",
        text: `Welcome to Voxera! Please verify your email by clicking: ${appUrl}/api/auth/verify?token=${token}`,
      });
    } catch (e) {
      db.prepare("delete from users where id=?").run(id);
      return bad("Could not send verification email. Please check server settings or try again.", 502);
    }

    return NextResponse.json({ ok: true, verify: true });
  }

  return bad("Endpoint not found.", 404);
}

