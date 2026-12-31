// Makes simple PDF files in the browser, with no library. Text only: headings, lines and two-column rows.
const PDF_W=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const PDF_MAP={"–":"\x96","—":"\x97","‘":"\x91","’":"\x92","“":"\x93","”":"\x94","•":"\x95","€":"\x80","Š":"\x8a","š":"\x9a","Ž":"\x8e","ž":"\x9e","Œ":"\x8c","œ":"\x9c","Ÿ":"\x9f","…":"\x85"};
// The built-in PDF fonts know Western European letters. Others lose their accents, so Hội An prints as Hoi An.
const pdfText=s=>[...String(s).replace(/[\u202f\u2009\u00a0]/g," ")].map(c=>{const n=c.codePointAt(0);if(n===10||(n>=32&&n<127)||(n>=161&&n<256))return c;if(PDF_MAP[c])return PDF_MAP[c];const x={"đ":"d","Đ":"D","ı":"i","ʻ":"'","ʼ":"'","ə":"a","Ə":"A","ħ":"h","Ħ":"H","ł":"l","Ł":"L","₹":"INR ","₩":"KRW ","₫":"VND "}[c];if(x)return x;const p=c.normalize("NFKD").replace(/[\u0300-\u036f]/g,"");return /^[\x20-\xff]+$/.test(p)?p:"?"}).join("");
const pdfWide=(s,size,bold)=>[...s].reduce((a,c)=>a+(PDF_W[c.charCodeAt(0)-32]??556),0)/1000*size*(bold?1.07:1);
function makePdf(title,footer){
const pages=[],W=595,H=842,M=52;let y=0,cur=null;
const page=()=>{cur=[];pages.push(cur);y=H-M},safe=s=>s.replace(/[\\()]/g,"\\$&");
const wrap=(s,size,w,bold)=>pdfText(s).split("\n").flatMap(l=>{const o=[];let a="";for(let word of l.split(" ")){while(pdfWide(word,size,bold)>w){let n=word.length-1;while(n>1&&pdfWide(word.slice(0,n),size,bold)>w)n--;if(a){o.push(a);a=""}o.push(word.slice(0,n));word=word.slice(n)}const t=a?a+" "+word:word;if(a&&pdfWide(t,size,bold)>w){o.push(a);a=word}else a=t}o.push(a);return o});
const put=(s,x,yy,size,bold,color)=>cur.push(`BT /F${bold?2:1} ${size} Tf ${color||"0.10 0.15 0.27"} rg ${x.toFixed(1)} ${yy.toFixed(1)} Td (${safe(s)}) Tj ET`);
const room=n=>{if(y-n<M+16)page()};page();
return{
text(s,{size=10.5,bold=false,indent=0,after=4,color}={}){for(const l of wrap(s,size,W-2*M-indent,bold)){room(size*1.4);y-=size*1.4;put(l,M+indent,y,size,bold,color)}y-=after},
heading(s,size=15,need=70){room(need);y-=8;this.text(s,{size,bold:true,after:4})},
row(a,b,{bold=false,indent=0,size=10.5}={}){const bw=pdfWide(pdfText(b),size,bold),ls=wrap(a,size,W-2*M-indent-bw-16,bold);ls.forEach((l,i)=>{room(size*1.5);y-=size*1.5;put(l,M+indent,y,size,bold);if(!i)put(pdfText(b),W-M-bw,y,size,bold)})},
rule(){room(12);y-=6;cur.push(`0.87 0.82 0.72 RG 0.7 w ${M} ${y} m ${W-M} ${y} l S`);y-=4},
bytes(){
pages.forEach((p,i)=>{cur=p;put(pdfText(footer),M,30,8,false,"0.35 0.38 0.48");const s=`${i+1} / ${pages.length}`;put(s,W-M-pdfWide(s,8),30,8,false,"0.35 0.38 0.48")});
const o=["<< /Type /Catalog /Pages 2 0 R >>",`<< /Type /Pages /Kids [${pages.map((_,i)=>`${6+i*2} 0 R`).join(" ")}] /Count ${pages.length} >>`,"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",`<< /Title (${safe(pdfText(title))}) /Producer (Farway Travel) >>`];
pages.forEach((p,i)=>{const s=p.join("\n");o.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${7+i*2} 0 R >>`,`<< /Length ${s.length} >>\nstream\n${s}\nendstream`)});
let f="%PDF-1.4\n%\xe2\xe3\xcf\xd3\n";const at=o.map((x,i)=>{const n=f.length;f+=`${i+1} 0 obj\n${x}\nendobj\n`;return n}),start=f.length;
f+=`xref\n0 ${o.length+1}\n0000000000 65535 f \n${at.map(n=>String(n).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<< /Size ${o.length+1} /Root 1 0 R /Info 5 0 R >>\nstartxref\n${start}\n%%EOF`;
return Uint8Array.from(f,c=>c.charCodeAt(0))}}}
if(typeof module!=="undefined")Object.assign(module.exports,{makePdf,pdfText});
