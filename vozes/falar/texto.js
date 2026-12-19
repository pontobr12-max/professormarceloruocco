// Escreve números, valores, horas e abreviações por extenso, em português do Brasil.
const U=['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'];
const D=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'];
const C=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
const M=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
function ate999(n){
  if(n===100)return'cem';
  const p=[];
  if(n>=100){p.push(C[Math.floor(n/100)]);n%=100}
  if(n>=20){p.push(D[Math.floor(n/10)]);n%=10}
  if(n>0)p.push(U[n]);
  return p.join(' e ');
}
export function extenso(n,fem=false){
  const f=s=>fem?s.replace(/\bum$/,'uma').replace(/\bdois$/,'duas').replace(/entos\b/g,'entas'):s;
  if(n===0)return'zero';
  const p=[];let r=n;
  for(const[v,s,pl]of[[1e9,'bilhão','bilhões'],[1e6,'milhão','milhões']]){const q=Math.floor(r/v);if(q){p.push(ate999(q)+' '+(q===1?s:pl));r%=v}}
  const m=Math.floor(r/1000);r%=1000;
  if(m)p.push(m===1?'mil':f(ate999(m))+' mil');
  let t=p.join(', ');
  if(r)t+=(t?(r<100||r%100===0?' e ':' '):'')+f(ate999(r));
  return t;
}
const num=s=>Number(s.replace(/\./g,''));
const digitos=s=>[...s].map(d=>U[d]).join(' ');
function inteiro(s,fem){const n=num(s);return (/^0\d/.test(s)||n>=1e12)?digitos(s.replace(/\./g,'')):extenso(n,fem)}
export function preparar(t){
  const N='\\d{1,3}(?:\\.\\d{3})+|\\d+';
  return t
    .replace(/[\p{Extended_Pictographic}\u200d\ufe0f*_#~`]/gu,' ')
    .replace(new RegExp(`R\\$\\s*(${N})(?:,(\\d{2}))?(?!\\d)(\\s+(?:mil|milh|bilh)\\S*)?`,'g'),(_,a,c,g)=>{
      const n=num(a),k=Number(c||0);
      if(g)return inteiro(a)+(c?' vírgula '+extenso(k):'')+g+(/mil$/.test(g)?' reais':' de reais');
      const p=[];
      if(n||!k)p.push(inteiro(a)+(n===1?' real':(n>=1e6&&n%1e6===0?' de reais':' reais')));
      if(k)p.push(extenso(k)+(k===1?' centavo':' centavos'));
      return p.join(' e ')})
    .replace(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g,(x,d,m,a)=>M[m-1]&&+d>=1&&+d<=31?`${+d===1?'primeiro':extenso(+d)} de ${M[m-1]} de ${extenso(+a)}`:x)
    .replace(/\b([01]?\d|2[0-3])(?:h|:)([0-5]\d)(?:min)?\b/g,(_,h,m)=>extenso(+h,true)+(+h===1?' hora':' horas')+(+m?' e '+extenso(+m)+(+m===1?' minuto':' minutos'):''))
    .replace(/\b([01]?\d|2[0-3])h\b/g,(_,h)=>extenso(+h,true)+(+h===1?' hora':' horas'))
    .replace(/(\d)\s*%/g,'$1 por cento')
    .replace(/\b(\d{1,3})º/g,(x,n)=>({1:'primeiro',2:'segundo',3:'terceiro',4:'quarto',5:'quinto',6:'sexto',7:'sétimo',8:'oitavo',9:'nono',10:'décimo'})[n]||extenso(+n))
    .replace(/\b(\d{1,3})ª/g,(x,n)=>({1:'primeira',2:'segunda',3:'terceira',4:'quarta',5:'quinta',6:'sexta',7:'sétima',8:'oitava',9:'nona',10:'décima'})[n]||extenso(+n,true))
    .replace(/(?<![\p{L}])n[º°]\s*/giu,'número ')
    .replace(new RegExp(`(${N}),(\\d+)`,'g'),(_,a,b)=>inteiro(a)+' vírgula '+(b.length>2||b[0]==='0'?digitos(b):extenso(+b)))
    .replace(new RegExp(N,'g'),(x,i,s)=>inteiro(x,/^\s+(?:\p{L}+as|pessoas|horas|vezes|mulheres)(?!\p{L})/u.test(s.slice(i+x.length))))
    .replace(/(?<!\p{L})(Dra|Dr|Sra|Sr|Profa|Prof|Av)\.(?=\s)/gu,(_,a)=>({Dra:'Doutora',Dr:'Doutor',Sra:'Senhora',Sr:'Senhor',Profa:'Professora',Prof:'Professor',Av:'Avenida'})[a])
    .replace(/(?<!\p{L})etc\./giu,'etcétera.').replace(/&/g,' e ')
    .replace(/[()[\]{}]/g,', ').replace(/[ \t]+([,.!?;:])/g,'$1').replace(/,\s*(?=[,.!?])/g,'')
    .replace(/([^\s.!?,;:])\s*\n+/g,'$1. ').replace(/\s+/g,' ').replace(/^[\s,]+/,'').trim();
}
