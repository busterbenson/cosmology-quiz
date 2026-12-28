import {copyFileSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
execFileSync(process.execPath,['../../v3/build-pages.mjs'],{stdio:'inherit'})
mkdirSync('preview/experiment',{recursive:true})
for(const file of ['art.js','gallery.js','index.html','round2.html','two.mjs','map.html','sky.mjs','logic.mjs','sky.css','sky.html'])copyFileSync(file,'preview/'+file)
for(const file of ['bank.json','quiz.css',...['affinity','atlas','candidates','coverage','engine','interview','layouts','phrasing','stars','voices','experiment/dimensions','experiment/information','experiment/scoring'].map(n=>n+'.mjs')])copyFileSync('../../v3/dist/'+file,'preview/'+file)
const {interview}=await import('./preview/interview.mjs')
const {withCoverage}=await import('./preview/coverage.mjs')
const {data}=JSON.parse(readFileSync('preview/bank.json'))
const views=interview(withCoverage(data)).views.map(({id,name,family,description})=>({id,name,family,description}))
writeFileSync('preview/views.mjs','export const views='+JSON.stringify(views)+'\n')
