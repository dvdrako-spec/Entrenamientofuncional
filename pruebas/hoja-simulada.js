// Ejecuta hoja/codigo.gs con lo mínimo de Google Apps Script que usa
import vm from'node:vm';
import{readFileSync}from'node:fs';

const codigo=readFileSync(new URL('../hoja/codigo.gs',import.meta.url),'utf8');
export function crearHoja(){
  const hojas={},props={};
  const pestana=()=>{
    const c=[];
    const h={c,
      getLastRow:()=>c.findLastIndex(f=>f?.some(v=>v!==''&&v!==undefined))+1,
      setFrozenRows(){},hideSheet(){},
      getRange:(f,k,n=1,m=1)=>{
        const r={setNumberFormat:()=>r,setFontWeight:()=>r,
          getValue:()=>c[f-1]?.[k-1]??'',
          getValues:()=>Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>c[f-1+i]?.[k-1+j]??'')),
          setValues:v=>{
            if(v.length!==n||v.some(x=>x.length!==m))throw new Error('El rango no coincide con los datos');
            v.forEach((x,i)=>x.forEach((y,j)=>{if(y===undefined||y===null||Number.isNaN(y))throw new Error('Valor vacío');(c[f-1+i]??=[])[k-1+j]=y}));return r},
          clearContent:()=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(c[f-1+i])c[f-1+i][k-1+j]='';return r}};
        return r;
      }};
    return h;
  };
  const libro={getSheetByName:n=>hojas[n]||null,insertSheet:n=>hojas[n]=pestana(),getSpreadsheetTimeZone:()=>'Europe/Madrid'};
  const salida=t=>({t,setMimeType(){return this}});
  const g=vm.createContext({
    SpreadsheetApp:{getActiveSpreadsheet:()=>libro},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]??null,setProperty:(k,v)=>{props[k]=v},deleteProperty:k=>{delete props[k]}})},
    ContentService:{createTextOutput:salida,MimeType:{JSON:'json'}},
    Utilities:{getUuid:()=>crypto.randomUUID(),formatDate:(d,z)=>new Intl.DateTimeFormat('sv-SE',{timeZone:z}).format(d)}
  });
  vm.runInContext(codigo,g);
  return{post:(t,clave)=>g.doPost({postData:{contents:t},parameter:{clave}}).t,filas:n=>hojas[n].c.slice(0,hojas[n].getLastRow()),borrar:n=>{delete hojas[n]}};
}
