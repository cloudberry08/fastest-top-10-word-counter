// Round 4b sidecar: main.ts (17 B) imports this file. Logic = v4 golfed.
// No mkdir guard (harness mkdirs /output before spawn) and no .in check
// (harness stages .in only). Static import only; no eval/Function/dynamic import.
const fs = require('node:fs');
let F=fs.readdirSync('/input').sort()
for(let k=0;k<F.length;k++){
let i=F[k].slice(0,-3),b=fs.readFileSync('/input/'+i+'.in'),n=b.length,C=1024,M=C-1,S=new Int32Array(C),H=new Int32Array(C),D=0,O=new Int32Array(256),L=new Int32Array(256),N=new Int32Array(256),U=new Int32Array(256),A=new Uint8Array(4096),P=0
let w=(a,q)=>{let x=L[a],y=L[q],m=x<y?x:y,p=O[a],r=O[q];for(let j=0;j<m;j++){if(A[p+j]!==A[r+j])return A[p+j]<A[r+j]}return x<y}
let c=(a,q)=>N[a]===N[q]?(a===q?0:w(a,q)?-1:1):N[q]-N[a]
let j=0
while(j<n){
let t=b[j],l=t|32
if(l<97||l>122){j++;continue}
let s=j,h=2166136261
while(j<n){t=b[j];l=t|32;if(l<97||l>122)break;h^=l;h=Math.imul(h,16777619);j++}
let z=j-s,p=h&M
for(;;){
let v=S[p]
if(!v){
if(D===O.length){let m=O.length*2,a=new Int32Array(m),e=new Int32Array(m),f=new Int32Array(m),g=new Int32Array(m);a.set(O);e.set(L);f.set(N);g.set(U);O=a;L=e;N=f;U=g}
if(D*10>C*7){let m=C*2,a=new Int32Array(m),e=new Int32Array(m),q=m-1;for(let d=0;d<D;d++){let s2=U[d]&q;while(a[s2])s2=(s2+1)&q;a[s2]=d+1;e[s2]=U[d]}C=m;M=q;S=a;H=e;p=h&M;continue}
if(P+z>A.length){let a=new Uint8Array(Math.max(A.length*2,P+z));a.set(A.subarray(0,P));A=a}
let u=P
for(let y=0;y<z;y++)A[u+y]=b[s+y]|32
P+=z;O[D]=u;L[D]=z;N[D]=1;U[D]=h;S[p]=D+1;H[p]=h;D++
break
}
if(H[p]===h){
let d=v-1
if(L[d]===z){
let u=O[d],e=1
for(let y=0;y<z;y++)if(A[u+y]!==(b[s+y]|32)){e=0;break}
if(e){N[d]++;break}
}
}
p=(p+1)&M
}
}
let B=[]
for(let d=0;d<D;d++){
if(B.length<10){B.push(d);if(B.length===10)B.sort(c)}
else{let x=B[9];if(N[d]>N[x]||(N[d]===N[x]&&w(d,x))){B[9]=d;B.sort(c)}}
}
if(B.length<10)B.sort(c)
let o=''
for(let k2=0;k2<B.length;k2++){let d=B[k2];o+=Buffer.from(A.subarray(O[d],O[d]+L[d]))+' '+N[d]+'\n'}
fs.writeFileSync('/output/'+i+'.out',o)
}
