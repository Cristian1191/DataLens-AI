import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {demo} from './analytics.mjs'
const execute=promisify(execFile)
export async function salesRows(){
  const source=process.env.DATALENS_SOURCE||'demo'
  if(source==='demo')return demo()
  if(!['csv','excel','sqlserver'].includes(source))throw Error('Fuente no admitida.')
  try{
    const {stdout}=await execute(process.env.DATALENS_PYTHON||'python',['statistical_engine/sales_source.py'],{timeout:12000,maxBuffer:12_000_000,windowsHide:true})
    return JSON.parse(stdout)
  }catch{throw Error('No se pudo leer la fuente. Verifica esquema, límites y dependencias.')}
}
