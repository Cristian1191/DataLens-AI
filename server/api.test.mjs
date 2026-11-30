import test from 'node:test'
import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {handle} from './main.mjs'
import {local} from './local.mjs'
import {run} from './pipeline.mjs'
async function request(query,headers={}){
  const req=Readable.from([Buffer.from(JSON.stringify({query}))])
  Object.assign(req,{method:'POST',url:'/api/analyze',headers:{'content-type':'application/json',...headers}})
  let status,body=''
  await handle(req,{writeHead:code=>{status=code},write:chunk=>{body+=chunk},end:()=>{}})
  return {status,body}
}
test('contrato REST y límite por minuto con proveedor local explícito',async()=>{
  process.env.DATALENS_AI_PROVIDER='local'
  assert.equal((await request('')).status,400)
  assert.equal((await request('Ingresos',{origin:'https://unknown.example',host:'localhost'})).status,403)
  for(let i=0;i<6;i++){
    const res=await request('Ingresos por región de 2026')
    assert.equal(res.status,200)
    const events=res.body.trim().split('\n').map(JSON.parse)
    assert.equal(new Set(events.map(e=>e.executionId)).size,1)
    assert.equal(events.at(-1).count,720)
  }
  assert.equal((await request('Ingresos por región de 2026')).status,429)
})
test('una corrección del reporte antes de publicar',async()=>{
  let calls=0
  const events=[]
  await run('Ingresos por mes de 2026',e=>events.push(e),async (...args)=>{
    if(args[0]==='REPORT' && !calls++)return {value:{}}
    return local(...args)
  })
  assert.equal(calls,2)
  assert.equal(events.at(-1).type,'result')
})
