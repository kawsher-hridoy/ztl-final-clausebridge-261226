import {NextRequest,NextResponse} from 'next/server'
const allowed:Record<string,string[]>={proposer:['edit','request','receipt','import','extract','draft'],reviewer:['approve','comment','resolve'],admin:['setting','undo']}
export async function POST(req:NextRequest){
 const fail=(message:string,status=400)=>NextResponse.json({message},{status});if(req.headers.get('origin')!==req.nextUrl.origin||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Origin or type denied',403)
 try{if(Number(req.headers.get('content-length'))>1024)return fail('Too large',413);const raw=await req.text();if(raw.length>1024)return fail('Too large',413);const body=JSON.parse(raw);if(!body||typeof body!=='object'||Array.isArray(body))return fail('Invalid payload');const {action,role}=body
 if(typeof role!=='string'||!Object.hasOwn(allowed,role)||typeof action!=='string')return fail('Invalid role or action');
 if(action==='role'&&Object.keys(body).length===2){const res=NextResponse.json({role});res.cookies.set('cb-role',role,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',maxAge:7200,path:'/'});return res}
 if(req.cookies.get('cb-role')?.value!==role||!allowed[role].includes(action))return fail('Permission denied. Re-enter your demo role.',403)
 if(action==='extract'||action==='draft')return fail('AI unavailable. Continue with Rules or Template — not AI.',503)
 if(Object.keys(body).length!==2)return fail('Unexpected fields');return NextResponse.json({ok:true})
 }catch{return fail('Unreadable request')}
}
