import {NextResponse} from "next/server";import {getUser} from "@/lib/session";import {deleteAnalysis} from "@/lib/db";
export async function DELETE(_:Request,{params}:{params:{id:string}}){const u=await getUser();
 if(!u)return NextResponse.json({error:"Session expired."},{status:401});
 return deleteAnalysis(u.id,params.id)?NextResponse.json({ok:true}):NextResponse.json({error:"Not found."},{status:404})}
