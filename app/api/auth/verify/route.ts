import {NextResponse} from "next/server";import {db} from "@/lib/db";
export async function GET(req:Request){const t=new URL(req.url).searchParams.get("token");
 const r=t?db.prepare("update users set verified=1,verify_token=null where verify_token=?").run(t):{changes:0};
 return NextResponse.redirect(new URL(r.changes?"/login?verified=1":"/login",process.env.APP_URL??req.url))}
