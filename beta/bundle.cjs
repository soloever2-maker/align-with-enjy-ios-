const path=require('node:path')
const mock=path.resolve('beta/mock.ts')
require('esbuild').buildSync({
  entryPoints:['beta/main.tsx'],bundle:true,outfile:'www/app.js',jsx:'automatic',
  alias:{'@/lib/supabase':mock,'@/lib/auth':mock,'next/navigation':mock,'next/image':mock,'@simplewebauthn/browser':mock},
  define:{'process.env.NODE_ENV':'"production"'}
})