import {fail,parseNumber} from '../../units/quantities.js';
import {getUnit,toSI} from '../../units/registry.js';
export const LIMITS=Object.freeze({bytes:5_000_000,rows:10000,columns:32,field:4096});
export function parseCSV(text,{delimiter=';',header=false}={}){
 if(typeof text!=='string'||![';',',','\t'].includes(delimiter)||typeof header!=='boolean')fail('csv','Ongeldige CSV-instellingen.');
 if(text.length>LIMITS.bytes||new TextEncoder().encode(text).length>LIMITS.bytes)fail('size','Maximaal 5 MB invoer.');
 if(text.charCodeAt(0)===0xfeff)text=text.slice(1);
 if(text.includes('\0'))fail('csv','NUL-teken niet toegestaan.');
 const rows=[];let row=[],field='',state='start',ended=false;
 const append=c=>{field+=c;if(field.length>LIMITS.field)fail('size','Veld te lang (maximaal 4096 tekens).');};
 function pushField(){row.push(field);field='';state='start';if(row.length>LIMITS.columns)fail('size','Maximaal 32 kolommen.');}
 function pushRow(){pushField();if(rows.length&&rows[0].length!==row.length)fail('csv','Ongelijk aantal velden op gegevensregel '+(rows.length+1)+'.');rows.push(row);row=[];if(rows.length>LIMITS.rows+(header?1:0))fail('size','Maximaal 10.000 gegevensrijen.');}
 for(let i=0;i<text.length;i++){
  const c=text[i];ended=false;
  if(state==='quoted'){if(c==='"'){if(text[i+1]==='"'){append('"');i++;}else state='closed';}else append(c);continue;}
  if(c===delimiter){pushField();continue;}
  if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;pushRow();ended=true;continue;}
  if(state==='closed')fail('csv','Onverwacht teken na sluitend aanhalingsteken.');
  if(c==='"'){if(state!=='start')fail('csv','Aanhalingsteken midden in niet-geciteerd veld.');state='quoted';continue;}
  append(c);state='plain';
 }
 if(state==='quoted')fail('csv','Niet-afgesloten aanhalingsteken.');
 if(text.length&&!ended)pushRow();
 if(!rows.length||header&&rows.length===1)fail('csv','Geen gegevensrijen.');
 const names=header?rows.shift():Array.from({length:rows[0].length},(_,i)=>'Kolom '+(i+1));
 return {names,rows};
}
export function normalizeNumber(value,unit,decimal){
 const n=parseNumber(value,decimal);
 if(unit==='1')return n;
 if(getUnit(unit).kind==='pressureGauge')fail('unit','Relatieve druk vereist expliciete referentie; converteer eerst naar absolute druk.');
 return toSI(n,unit);
}
export function column(dataset,index,unit,decimal){
 if(!Number.isInteger(index)||index<0||index>=dataset.names.length)fail('column','Kies een bestaande kolom.');
 return dataset.rows.map((row,i)=>{
  try{return normalizeNumber(row[index],unit,decimal);}catch(e){if(e.name!=='UnitError')throw e;fail(e.code,'Gegevensrij '+(i+1)+', kolom '+(index+1)+': '+e.message);}
 });
}
export function decodeCSV(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.byteLength>LIMITS.bytes)fail('size','Maximaal 5 MB UTF-8 CSV.');
 try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}catch{fail('csv','Bestand is geen geldige UTF-8.');}
}
