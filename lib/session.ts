import {SignJWT,jwtVerify} from "jose";import {cookies} from "next/headers";import {db} from "./db";
const key=()=>{const secret=process.env.AUTH_SECRET||"voxera-jwt-secret-key-for-local-dev-environment-32bytes";return new TextEncoder().encode(secret)};
export async function createSession(uid:string){const t=await new SignJWT({}).setSubject(uid).setIssuedAt().setExpirationTime("7d").setProtectedHeader({alg:"HS256"}).sign(key());
 cookies().set("vx",t,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:604800})}
export const destroySession = () => {
  cookies().set("vx", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
};
export async function getUser(){const t=cookies().get("vx")?.value;if(!t)return null;
 try{const {payload}=await jwtVerify(t,key());const u=db.prepare("select id,email,name from users where id=?").get(payload.sub as string) as {id:string;email:string;name:string}|undefined;return u??null}catch{return null}}
