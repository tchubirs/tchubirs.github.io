// Cidade dos roubos em 3D: WebGL2 puro. Relevo, costa, ruas, pontes e prédios vêm prontos em data/cidade.bin
// (forma simplificada e cores nossas, gerada por leitor-jogo/mapa/gera.ps1). Aqui só se desenha.
// Posição é a do jogo: lng para leste, lat para o norte; no desenho z = -lat.

/* ---------- contas ---------- */
const { sin, cos, tan, hypot, min, max, abs, PI } = Math;
const entre = (v, a, b) => min(b, max(a, v));
const vezes = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) o[c * 4 + l] = a[l] * b[c * 4] + a[l + 4] * b[c * 4 + 1] + a[l + 8] * b[c * 4 + 2] + a[l + 12] * b[c * 4 + 3]; return o; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norma = a => { const d = hypot(...a) || 1; return [a[0] / d, a[1] / d, a[2] / d]; };
const ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const olha = (o, a, c) => { const z = norma(sub(o, a)), x = norma(cruz(c, z)), y = cruz(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -ponto(x, o), -ponto(y, o), -ponto(z, o), 1]); };
const caixaM = (x0, x1, y0, y1, n, f) => new Float32Array([2 / (x1 - x0), 0, 0, 0, 0, 2 / (y1 - y0), 0, 0, 0, 0, -2 / (f - n), 0, -(x1 + x0) / (x1 - x0), -(y1 + y0) / (y1 - y0), -(f + n) / (f - n), 1]);
const giro = (de, para) => { let g = (para - de) % (2 * PI); if (g > PI) g -= 2 * PI; if (g < -PI) g += 2 * PI; return g; };

/* ---------- arquivo da cidade ---------- */
let guardada = null; // baixa e abre uma vez só
const cidade = anda => (guardada ||= (async () => {
  const r = await fetch('data/cidade.bin?v=ce742bfa'); if (!r.ok) throw new Error('cidade ' + r.status);
  const total = +r.headers.get('content-length') || 15e5; let veio = 0;
  const conta = new TransformStream({ transform(p, c) { veio += p.byteLength; anda?.(min(1, veio / total)); c.enqueue(p); } });
  return abreCidade(await new Response(r.body.pipeThrough(conta).pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
})().catch(e => { guardada = null; throw e; }));
function abreCidade(ab) {
  const tam = new DataView(ab).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, tam))), B = {}; let o = 4 + tam;
  for (const [n, t] of J.b) { B[n] = new Uint8Array(ab, o, t); o += t; }
  const dois = n => { const l = B[n + 'l'], h = B[n + 'h'], r = new Int16Array(l.length); for (let i = 0; i < l.length; i++) { const u = l[i] | h[i] << 8; r[i] = (u >>> 1) ^ -(u & 1); } return r; };
  const nt = B.i.length / 3, dx = dois('x'), dy = dois('y'), dz = dois('z'), I = B.i, E = B.ie, cor = new Uint8Array(nt); for (let i = 0, k = 0; i < B.c.length; i += 3) { const n = B.c[i + 1] | B.c[i + 2] << 8; cor.fill(B.c[i], k, k += n); }
  // um vértice por ponta: x y z (un metros) e cor, mais a normal
  const V = new Int16Array(nt * 12), N = new Int8Array(nt * 12), P = [], X = new Int16Array(dx.length), Y = new Int16Array(dx.length), Z = new Int16Array(dx.length); let t = 0, d = 0, e = 0;
  for (let q = 0; q < J.pt.length; q += 2) {
    const fim = t + J.pt[q], longe = q / 2 >= J.n, un = longe ? J.uh : J.un, O = longe ? [0, 0, 0] : J.o, b0 = d, a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; let n = 0, x = 0, y = 0, z = 0; const t0 = t;
    for (; t < fim; t++) {
      const id = [0, 0, 0]; for (let k = 0; k < 3; k++) { let c = I[t * 3 + k]; if (c === 255) { c = E[e] | E[e + 1] << 8 | E[e + 2] << 16; e += 3; } if (!c) { x = X[d] = x + dx[d]; y = Y[d] = y + dy[d]; z = Z[d] = z + dz[d]; id[k] = d++; n++; } else id[k] = b0 + n - c; }
      const [i, j, m] = id, ux = X[j] - X[i], uy = Y[j] - Y[i], uz = Z[j] - Z[i], vx = X[m] - X[i], vy = Y[m] - Y[i], vz = Z[m] - Z[i]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const k = 127 / (hypot(nx, ny, nz) || 1);
      for (let g = 0; g < 3; g++) { const w = id[g], p = t * 12 + g * 4; V[p] = X[w]; V[p + 1] = Y[w]; V[p + 2] = -Z[w]; V[p + 3] = cor[t]; N[p] = nx * k; N[p + 1] = ny * k; N[p + 2] = -nz * k; const A = X[w] * un + O[0], H = Y[w] * un + O[1], C = -(Z[w] * un + O[2]); if (A < a[0]) a[0] = A; if (A > b[0]) b[0] = A; if (H < a[1]) a[1] = H; if (H > b[1]) b[1] = H; if (C < a[2]) a[2] = C; if (C > b[2]) b[2] = C; }
    }
    P.push({ i: t0 * 3, n: (fim - t0) * 3, a, b, longe });
  }
  // o que se repete: um bloco de instâncias por tipo
  const ne = J.ne, F = new Float32Array(ne * 10), tipos = [], c1 = dois('e1'), c2 = dois('e2'), c3 = dois('e3'), s = v => v << 24 >> 24; let x = 0, z = 0, y = 0;
  for (let i = 0; i < ne; i++) { const k = B.e0[i]; x = x + c1[i] << 16 >> 16; z = z + c2[i] << 16 >> 16; y = y + c3[i] << 16 >> 16; F.set([x * .05, y * .05, -z * .05, B.e4[i] * .1, B.e5[i] * .1, B.e6[i] * .1, B.e7[i] / 128 * PI, B.e8[i], s(B.e9[i]) * .1, -s(B.e10[i]) * .1], i * 10); (tipos[k] ||= { i, n: 0 }).n++; }
  return { J, V, N, P, F, tipos, areia: B.g, n: nt * 3 };
}

/* ---------- desenho nosso do que se repete ---------- */
// ponto: x y z normal cor curva (quanto acompanha a inclinação) tinta (1 = pega a cor da instância)
class Peca {
  v = [];
  tri(a, b, c, cr, t = 0, ns) { const n = norma(cruz(sub(b, a), sub(c, a))); [a, b, c].forEach((p, i) => this.v.push(p[0], p[1], p[2], ...(ns ? ns[i] : n), ...cr.map(x => x / 255), p[3] || 0, t)); }
  quad(a, b, c, d, cr, t, ns) { this.tri(a, b, c, cr, t, ns && [ns[0], ns[1], ns[2]]); this.tri(a, c, d, cr, t, ns && [ns[0], ns[2], ns[3]]); }
  caixa(x, y, z, l, h, p, cr, t, topo = cr) { const q = (i, j, k) => [x + (i - .5) * l, y + j * h, z + (k - .5) * p]; this.quad(q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1), cr, t); this.quad(q(1, 0, 0), q(0, 0, 0), q(0, 1, 0), q(1, 1, 0), cr, t); this.quad(q(1, 0, 1), q(1, 0, 0), q(1, 1, 0), q(1, 1, 1), cr, t); this.quad(q(0, 0, 0), q(0, 0, 1), q(0, 1, 1), q(0, 1, 0), cr, t); this.quad(q(0, 1, 1), q(1, 1, 1), q(1, 1, 0), q(0, 1, 0), topo, t); }
  tubo(pts, n, cr) { for (let k = 1; k < pts.length; k++) for (let i = 0; i < n; i++) { const q = (o, j) => { const [x, y, z, r, c] = pts[o], a = -2 * PI * j / n; return [x + cos(a) * r, y, z + sin(a) * r, c]; }, w = j => [cos(-2 * PI * j / n), .1, sin(-2 * PI * j / n)]; this.quad(q(k - 1, i), q(k - 1, i + 1), q(k, i + 1), q(k, i), cr, 0, [w(i), w(i + 1), w(i + 1), w(i)]); } }
  copa(x, y, z, rx, ry, cr, cr2, n = 7, m = 4, b = 0, sd = 1) { const q = (i, j) => { const a = -2 * PI * ((i % n) + (j & 1) * .5) / n, u = PI * (j / m) - PI / 2, k = 1 + .16 * sin((i % n) * 2.7 + j * 1.9 + sd); return [x + cos(a) * cos(u) * rx * k, y + sin(u) * ry * k, z + sin(a) * cos(u) * rx * k, b]; }, nn = p => norma([(p[0] - x) / rx, (p[1] - y) / ry + .25, (p[2] - z) / rx]); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const l = [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)], c = j < m / 2 ? cr : cr2; this.quad(...l, c, 0, l.map(nn)); } }
  folhas(y, n, r, sobe, cai, lar, cr, cr2, b, g0 = 0) { for (let i = 0; i < n; i++) { const a = g0 + 2 * PI * i / n + .35 * sin(i * 5.1), c = cos(a), s = sin(a), p = (d, h, w) => [c * d - s * w, h, s * d + c * w, b], R = r * (.86 + .14 * sin(i * 3.3)), A = [p(0, y, 0), p(R * .42, y + sobe, lar), p(R * .42, y + sobe * 1.25, 0), p(R * .42, y + sobe, -lar), p(R * .8, y + sobe * .2 - cai * .35, lar * .7), p(R * .8, y + sobe * .42 - cai * .35, 0), p(R * .8, y + sobe * .2 - cai * .35, -lar * .7), p(R, y - cai, 0)], up = [c * .25, .95, s * .25], ns = [up, up, up]; for (const [u, v, w, k] of [[0, 1, 2, 0], [0, 2, 3, 1], [1, 4, 5, 0], [1, 5, 2, 0], [2, 5, 6, 1], [2, 6, 3, 1], [4, 7, 5, 0], [5, 7, 6, 1]]) this.tri(A[u], A[v], A[w], k ? cr2 : cr, 0, ns); } }
}
const TRONCO = [132, 112, 88], FOLHA = [92, 128, 58], FOLHA2 = [120, 152, 72], ACO = [120, 124, 128];
const PECAS = [
  p => { p.tubo([[0, 0, 0, .05, 0], [0, .3, 0, .034, .09], [0, .62, 0, .028, .42], [0, .88, 0, .026, .92]], 5, TRONCO); p.folhas(.885, 9, .56, .055, .1, .055, FOLHA, FOLHA2, .95); p.folhas(.875, 6, .46, .0, .17, .05, [104, 122, 60], FOLHA, .95, .4); },
  p => { p.tubo([[0, 0, 0, .05, 0], [0, .12, 0, .05, 0]], 5, TRONCO); p.copa(0, .4, 0, .44, .36, [58, 88, 52], [72, 104, 60], 7, 4); p.copa(0, .7, 0, .28, .3, [66, 98, 56], [82, 116, 66], 6, 4, 0, 3); },
  p => { p.tubo([[0, 0, 0, .035, 0], [0, .45, 0, .025, .4]], 5, [110, 90, 70]); p.copa(0, .66, 0, .42, .26, [84, 116, 56], [112, 144, 70], 8, 4, .6); p.copa(.2, .56, .14, .26, .19, [78, 110, 54], [104, 136, 66], 7, 4, .6, 2); p.copa(-.2, .6, -.12, .28, .2, [88, 120, 58], [116, 148, 72], 7, 4, .6, 5); p.copa(-.04, .84, .05, .24, .16, [98, 130, 62], [126, 156, 78], 7, 3, .6, 7); },
  p => { p.folhas(.1, 9, .52, .62, -.1, .07, FOLHA, FOLHA2, 0); p.folhas(.08, 7, .38, .9, -.62, .06, [104, 138, 64], [128, 160, 78], 0, .5); },
  p => { p.copa(0, .36, 0, .5, .5, [84, 116, 58], [112, 142, 70], 8, 4); p.copa(.16, .55, -.1, .3, .42, [92, 124, 62], [122, 150, 76], 7, 4, 0, 4); },
  p => p.caixa(0, 0, 0, .96, 1, 1, [84, 116, 56], 0, [110, 142, 68]),
  p => { const b = [255, 255, 255], v = [34, 44, 52], q = (x, y, z) => [x, y, z]; p.caixa(0, .2, 0, .94, .36, 1, b, 1); // carro: caixa, cabine e rodas
    const a = [[-.42, .56, -.34], [.42, .56, -.34], [.42, .56, .3], [-.42, .56, .3]], c = [[-.36, 1, -.22], [.36, 1, -.22], [.36, 1, .12], [-.36, 1, .12]].map(k => q(...k)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; p.quad(a[j], a[i], c[i], c[j], v, 0); } p.quad(c[3], c[2], c[1], c[0], b, 1); for (const x of [-.43, .43]) for (const z of [-.31, .31]) p.caixa(x, 0, z, .12, .36, .15, [26, 28, 31], 0); p.caixa(0, .36, -.495, .8, .1, .03, [235, 232, 214], 0); p.caixa(0, .36, .495, .8, .1, .03, [168, 44, 40], 0); },
  p => { p.tubo([[0, 0, 0, .012, 0], [0, .97, 0, .008, 0]].map(k => [k[0], k[1], k[2], k[3] * 1, k[4]]), 5, ACO); haste(p, .97, .018, 2, ACO); },
  p => { p.tubo([[0, 0, 0, .014, 0], [0, .86, 0, .011, 0]], 5, ACO); haste(p, .84, .022, 2, ACO); for (const b of [1.15, 1.85]) for (const k of [0, 1]) { const s = k ? .016 : -.016, q = (x, y) => [x, y, s, b]; p.quad(q(-.02, .72), q(.02, .72), q(.02, .84), q(-.02, .84), [44, 50, 40], 0); } },
  p => { p.tubo([[0, 0, 0, .012, 0], [0, .9, 0, .012, 0]], 4, [214, 210, 200]); for (let i = 0; i < 10; i++) { const q = j => { const a = -2 * PI * j / 10; return [cos(a) * .5, .68, sin(a) * .5]; }; p.tri([0, 1, 0], q(i), q(i + 1), i % 2 ? [236, 232, 220] : [255, 255, 255], i % 2 ? 0 : 1); } },
  p => { p.caixa(0, .3, .1, .86, .12, .78, [236, 232, 222], 0); p.quad([-.43, .42, -.28], [.43, .42, -.28], [.43, 1, -.5], [-.43, 1, -.5], [236, 232, 222], 0); },
];
function haste(p, y, r, b, cr) { const q = (k, i) => [(i & 1 ? 1 : -1) * r * (k ? .6 : 1), y + (i & 2 ? r * .7 : 0), 0, k * b], z = (k, i) => [0, y + (i & 2 ? r * .7 : 0), (i & 1 ? 1 : -1) * r * (k ? .6 : 1), k * b]; for (const f of [q, z]) p.quad(f(0, 0), f(1, 0), f(1, 1), f(0, 1), cr, 0, Array(4).fill([0, 1, 0])); }
const TINTA = [[204, 206, 208], [46, 49, 54], [158, 52, 46], [56, 92, 140], [214, 172, 74], [108, 114, 120], [230, 230, 226], [84, 112, 88], [182, 108, 62]];

/* ---------- placa (shaders) ---------- */
const LUZ = norma([-.5, .74, .52]), MAR = -.9, TEMPO = 6000; // a água se mexe com o mapa em uso e descansa depois
const CAB = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n';
const COMUM = `uniform vec3 L,olho,nev;uniform sampler2DShadow S;uniform mat4 LM;uniform vec2 tx;uniform sampler2D H,G;
float ac(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ac(i),ac(i+vec2(1,0)),f.x),mix(ac(i+vec2(0,1)),ac(i+vec2(1,1)),f.x),f.y);}
float sombra(vec3 p,vec3 n){vec4 q=LM*vec4(p+n*tx.y,1.);vec3 c=q.xyz*.5+.5;if(c.x<0.||c.y<0.||c.x>1.||c.y>1.||c.z>1.)return 1.;float s=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++)s+=texture(S,vec3(c.xy+vec2(i,j)*tx.x,c.z-.0007));return s/9.;}
vec2 uvm(vec2 p){return vec2((p.x+800.)/1600.,(800.-p.y)/1600.);}
vec3 ceu(vec3 d){float h=max(d.y,0.),s=max(dot(d,L),0.);return mix(vec3(.60,.72,.80),vec3(.13,.33,.60),pow(h,.5))+vec3(1.,.82,.58)*(pow(s,420.)*5.+pow(s,7.)*.10);}
vec3 nevoa(vec3 c,vec3 P){vec3 d=P-olho;float k=length(d);return mix(c,ceu(normalize(vec3(d.x,max(d.y,k*.02),d.z)))*.97,1.-exp(-max(0.,k-nev.x)*nev.y));}
vec4 sai(vec3 c,float a){c*=1.02;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),a);}
vec3 luz(vec3 C,vec3 P,vec3 n){float k=max(dot(n,L),0.),s=k>0.?sombra(P,n):0.;vec4 h=texture(H,uvm(P.xz+n.xz*5.));float o=1.-.52*clamp((h.r*170.-22.-P.y)/11.,0.,1.)-.22*clamp((h.b*170.-22.-P.y)/34.,0.,1.);
return C*(mix(vec3(.17,.17,.16),vec3(.30,.39,.50),n.y*.5+.5)*o+vec3(1.34,1.19,.97)*k*s*mix(1.,o,.35));}`;
const GLSL = {
  cidade: [`layout(location=0) in ivec4 a;layout(location=1) in vec3 n;uniform mat4 VP;uniform vec4 Q;uniform vec3 olho;uniform sampler2D pal;out vec3 P;flat out vec3 N;flat out vec4 C;flat out float R;void main(){P=vec3(a.xyz)*Q.w+Q.xyz;N=n;vec4 c=texelFetch(pal,ivec2(a.w,0),0);C=vec4(pow(c.rgb,vec3(2.2)),c.a*255.);R=step(.1,Q.w);gl_Position=VP*vec4(P,1.);vec3 d=P-olho;float k=length(d),f=abs(C.a-4.)<.5?.5+k*.0008:abs(C.a-7.)<.5?-.07-k*.0003:abs(C.a-1.)<.5?.012+k*.00003:C.a>8.5?-.012-k*.00003:0.;if(f!=0.){vec4 q=VP*vec4(P+d/k*f,1.);gl_Position.z=q.z/q.w*gl_Position.w;}}`,
    `in vec3 P;flat in vec3 N;flat in vec4 C;flat in float R;uniform float t;out vec4 o;${COMUM}
void main(){vec3 n=normalize(N),V=normalize(olho-P),c=C.rgb;if(dot(n,V)<0.)n=-n;int k=int(C.a+.5);float al=1.,px=length(fwidth(P));
if(k==4){vec2 q=P.xz;float m=texture(G,uvm(q)).r,r1=ru(q*.05),r2=ru(q*.31),fi=1.-smoothstep(.4,2.5,px);m=smoothstep(.46,.90,m+(r1-.5)*.25+(r2-.5)*.2);
vec3 gr=mix(vec3(.150,.215,.062),vec3(.235,.290,.098),r1)*(.86+.28*r2*fi+.1*ru(q*1.7)*fi),ar=mix(vec3(.62,.53,.37),vec3(.70,.62,.46),r1)*(.94+.10*r2*fi);c=mix(gr,ar,m);c=mix(c,vec3(.27,.245,.20)*(.8+.4*r2),smoothstep(.80,.62,n.y));
c*=mix(1.,.62,smoothstep(1.1,-.6,P.y)*m);}
else if(k==5)c*=.90+.16*ru(P.xz*.13)+.07*(ru(P.xz*1.9)-.5)*(1.-smoothstep(.3,1.5,px));
else if(k==6){vec2 g=abs(fract(P.xz/1.6)-.5);c*=mix(1.,.90,step(.47,max(g.x,g.y))*(1.-smoothstep(.10,.35,px)))*(.95+.1*ru(P.xz*.2));}
else if(k==0)c*=.96+.08*ru(P.xz*.11+P.y*.13);
else if(k==3)al=.5;
if(k==1||k==9){vec3 r=reflect(-V,n);vec2 w=abs(n.y)>.7?P.xz:vec2(dot(P.xz,vec2(-n.z,n.x)),P.y);float cel=ac(floor(w/vec2(2.6,3.4))),f=.16+.74*pow(1.-max(dot(n,V),0.),4.);vec3 b=luz(c*.55,P,n)*(.72+.5*cel*(1.-smoothstep(1.,4.,px)));r.y=abs(r.y)*.9+.05;c=mix(b,ceu(normalize(r))*(.62+.1*cel),f);}
else if(k==2){vec3 r=reflect(-V,vec3(0,1,0));float z=ru(P.xz*1.1+t*.5)+ru(P.xz*1.9-t*.4);c=mix(luz(c*(.85+.18*z),P,vec3(0,1,0)),ceu(r),.06+.6*pow(1.-max(V.y,0.),5.));}
else c=luz(c,P,n);
if(R>.5){al=1.-smoothstep(.12,.20,V.y);c=mix(c,vec3(.34,.47,.56),.52);}else al*=1.-smoothstep(860.,985.,abs(P.x-30.))*smoothstep(.12,.20,V.y);o=sai(nevoa(c,P),al);}`],
  prof: [`layout(location=0) in ivec4 a;uniform mat4 VP;uniform vec4 Q;uniform sampler2D pal;flat out float K;void main(){K=texelFetch(pal,ivec2(a.w,0),0).a*255.;gl_Position=VP*vec4(vec3(a.xyz)*Q.w+Q.xyz,1.);}`, `flat in float K;uniform float so;out vec4 o;void main(){if(so>0.&&abs(K-4.)>.5)discard;if(so==0.&&abs(K-3.)<.5&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y),2.)>.5)discard;o=vec4(1.);}`],
  enfeite: [`layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in vec2 f;layout(location=4) in vec3 i;layout(location=5) in vec4 m;layout(location=6) in vec3 w;uniform mat4 VP;uniform vec3 tin[9];uniform float esc;out vec3 P,N,C;
void main(){float s=sin(m.w),k=cos(m.w),v=.9+.2*fract(sin(dot(i.xz,vec2(12.9,78.2)))*437.5);vec3 q=vec3(p.x*m.y,p.y*m.x,p.z*m.z)*esc;P=i+vec3(q.x*k+q.z*s,q.y,q.x*s-q.z*k)+vec3(w.y,0.,w.z)*f.x;N=vec3(n.x*k+n.z*s,n.y,n.x*s-n.z*k);vec3 h=c;if(c.g>max(c.r,c.b)*1.04)h=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.82)*vec3(.84,.86,.90);C=pow(mix(h*mix(v,1.,f.y),h*tin[int(w.x+.5)],f.y),vec3(2.2));gl_Position=VP*vec4(P,1.);}`,
    `in vec3 P,N,C;out vec4 o;${COMUM}void main(){vec3 n=normalize(N);o=sai(nevoa(luz(C,P,n),P),1.);}`],
  mar: [`layout(location=0) in vec2 p;uniform mat4 VP;uniform vec3 olho;out vec3 P;void main(){P=vec3(p.x*14e3+olho.x,${MAR.toFixed(2)},p.y*14e3+olho.z);gl_Position=VP*vec4(P,1.);}`,
    `in vec3 P;uniform float t;out vec4 o;${COMUM}
vec2 onda(vec2 p,float e){const float d=.35;float a=ru(p),b=ru(p+vec2(d,0)),c=ru(p+vec2(0,d));return vec2(a-b,a-c)*e;}
void main(){vec2 q=P.xz;vec3 V=normalize(olho-P);float px=length(fwidth(q)),dist=length(olho-P);vec2 uv=uvm(q);float fu=8.;if(uv.x>0.&&uv.y>0.&&uv.x<1.&&uv.y<1.)fu=clamp(${(MAR + 8).toFixed(2)}-texture(H,uv).g*8.,0.,8.);
vec2 g=onda(q*.035+t*vec2(.05,.03),.55)*(1.-smoothstep(14.,40.,px))+onda(q*.11-t*vec2(.10,-.07),.50)*(1.-smoothstep(4.,14.,px))+onda(q*.37+t*vec2(-.2,.26),.34)*(1.-smoothstep(1.1,4.,px))+onda(q*1.3+t*vec2(.5,.3),.16)*(1.-smoothstep(.3,1.2,px));
g*=.25+.75/(1.+dist*dist*6e-6);vec3 n=normalize(vec3(g.x,1.,g.y)),r=reflect(-V,n);r.y=abs(r.y)*.75+.16;float s=sombra(P,vec3(0,1,0)),fr=.02+.5*pow(1.-max(dot(normalize(vec3(g.x*.5,1.,g.y*.5)),V),0.),5.),ve=ru(q*.006+t*.01);
vec3 c=mix(vec3(.085,.40,.42),vec3(.010,.088,.155),1.-exp(-fu*.42))*(.84+.24*ve);c*=mix(.62,1.,s);vec3 rf=ceu(normalize(r))*mix(.55,1.,s);
float a=1.-exp(-fu*1.05),on=fu+.55*ru(q*.16+t*.12)-.28+.10*sin(t*.9+q.x*.05+q.y*.03),es=smoothstep(.62,.18,on)*(.55+.45*ru(q*.9-t*.3))*smoothstep(6.,1.5,px)+.35*smoothstep(.09,.0,abs(on-1.05))*ru(q*.3)*smoothstep(4.,1.,px);es=clamp(es,0.,1.)*step(fu,7.9);
c=mix(c,rf,fr);c=mix(c,vec3(.86,.90,.90)*mix(.55,1.,s),es*.8);o=sai(mix(c,nevoa(c,P),.62),clamp(max(a,fr)+es,0.,1.));}`],
  fundo: [`layout(location=0) in vec2 p;uniform vec3 X,Y,Z;out vec3 D;void main(){D=X*p.x+Y*p.y+Z;gl_Position=vec4(p,.99999,1.);}`, `in vec3 D;out vec4 o;${COMUM}void main(){vec3 d=normalize(D);o=sai(ceu(vec3(d.x,max(d.y,.0),d.z)),1.);}`],
  // altura do chão e dos prédios vista de cima: faz a sombra de canto (r perto, b longe) e a fundura do mar (g)
  altura: [`layout(location=0) in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`, `in vec2 u;uniform sampler2D T,B;out vec4 o;float h(vec2 p){return 140.-texture(T,p).r*162.;}void main(){float a=0.,b=0.,w=0.;for(int i=-4;i<=4;i++)for(int j=-4;j<=4;j++){vec2 d=vec2(i,j);float k=exp(-dot(d,d)*.09);a+=max(h(u+d*.0016),-4.)*k;b+=max(h(u+d*.0062),-4.)*k;w+=k;}o=vec4((a/w+22.)/170.,clamp((140.-texture(B,u).r*162.+8.)/8.,0.,1.),(b/w+22.)/170.,1.);}`],
  mascara: [`layout(location=0) in ivec4 a;uniform mat4 VP;uniform vec4 Q;void main(){gl_Position=VP*vec4(vec3(a.xyz)*Q.w+Q.xyz,1.);}`, `out vec4 o;void main(){o=vec4(1.);}`],
  contorno: [`layout(location=0) in vec2 p;out vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}`, `in vec2 u;uniform sampler2D T;uniform vec2 d;uniform float f;out vec4 o;void main(){float c=texture(T,u).r,m=0.,q=0.;for(int i=0;i<12;i++){float a=float(i)*.5236,b=texture(T,u+vec2(cos(a),sin(a))*d).r;m=max(m,b);q+=b;}float e=m*(1.-c)*step(q,8.5);o=vec4(.765,.976,.188,max(e,c*.025)*f);}`],
  linha: [`layout(location=0) in vec3 A;layout(location=1) in vec3 B;uniform mat4 VP;uniform vec2 tela;uniform float esp;out float s;
void main(){vec4 a=VP*vec4(A,1.),b=VP*vec4(B,1.);const float w=1.;if(a.w<w)a=mix(a,b,clamp((w-a.w)/(b.w-a.w),0.,1.));else if(b.w<w)b=mix(b,a,clamp((w-b.w)/(a.w-b.w),0.,1.));
vec2 d=(b.xy/b.w-a.xy/a.w)*tela;d=length(d)<1e-6?vec2(1,0):normalize(d);bool f=(gl_VertexID&1)==1;vec4 p=f?b:a;s=f?distance(A,B):0.;p.xy+=vec2(-d.y,d.x)*((gl_VertexID&2)==2?1.:-1.)*esp/tela*p.w;gl_Position=p;}`,
    `in float s;uniform vec4 cor;uniform float trac;out vec4 o;void main(){if(trac>0.&&fract(s/trac)>.62)discard;o=cor;}`],
};

/* ---------- mapa ---------- */
const FOV = .5, GIRO = -.16, H0 = 6, LINGUA = { en: 0, es: 1, pt: 2 };
const PALAVRA = { portas: ['Entrances', 'Entradas', 'Entradas'], tunel: ['Tunnel', 'Túnel', 'Túnel'], saida: ['City exit', 'Salida de la ciudad', 'Saída da cidade'], garagem: ['Garage', 'Garaje', 'Garagem'], porta: ['Entrance', 'Entrada', 'Entrada'] };
const SINAL = { porta: 'M7 20V5h10v15M4 20h16M14 12.5v.5', garagem: 'M4 20V10l8-5 8 5v10M8 20v-7h8v7M8 16.5h8', tunel: 'M3 19v-6a9 9 0 0 1 18 0v6M8 19v-5a4 4 0 0 1 8 0v5', saida: 'M4 12h15M13 6l6 6-6 6' };
const svg = d => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
let lembra = null; // a mesma vista ao voltar da página de um lugar
const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

// el: onde entra. lugares: [{slug,name,type,lat,lng,n,valor}]. ficha(slug): html do cartão. txt: textos dos botões.
export function mapa3d(el, { lugares, ficha, txt, falhou }) {
  const pal = k => PALAVRA[k][LINGUA[document.documentElement.lang.slice(0, 2)] ?? 0], v = document.createElement('div'); v.className = 'm3-v';
  v.innerHTML = `<canvas></canvas><div class="m3-r"></div><div class="m3-c" hidden></div><p class="m3-d" hidden></p><div class="m3-b"><button data-b="portas" aria-pressed="false" aria-label="${pal('portas')}" title="${pal('portas')}">${svg(SINAL.porta)}</button>${[['mais', 'M12 5v14M5 12h14'], ['menos', 'M5 12h14'], ['centro', 'M12 2l4.5 10h-9z"/><path d="M12 22l-4.5-10h9z'], ['cheia', 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5']].map(([k, d]) => `<button data-b="${k}" aria-label="${txt[k]}" title="${txt[k]}">${svg(d)}</button>`).join('')}</div><div class="m3-f"><i></i></div>`;
  const tela = v.firstChild, [, rot, cart, dica, bts, fio] = v.children, agulha = bts.querySelector('[data-b=centro] svg');
  let gl, fimRestos = [];
  try { gl = tela.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl || !('DecompressionStream' in window)) return null; } catch { return null; }

  const prog = {}, LS = lugares.map(y => ({ ...y, x: y.lng, z: -y.lat, y: 8, h: 8, l: 16, p: 16, ent: [], pt: [], fora: false })), por = Object.fromEntries(LS.map(y => [y.slug, y]));
  const tampao = (d, tipo = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(tipo, b); gl.bufferData(tipo, d, gl.STATIC_DRAW); return b; };
  const usa = k => {
    if (!prog[k]) { const p = gl.createProgram(); GLSL[k].forEach((s, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, CAB + s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(k + ': ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(k + ': ' + gl.getProgramInfoLog(p)); const u = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name.replace('[0]', ''); u[n] = gl.getUniformLocation(p, n); } prog[k] = { p, u }; }
    gl.useProgram(prog[k].p); return prog[k].u;
  };
  const textura = (l, a, f, dado, filtro = gl.LINEAR, formato = gl.RGBA, tipo = gl.UNSIGNED_BYTE) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, f, l, a, 0, formato, tipo, dado); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filtro); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; };
  const fundura = n => textura(n, n, gl.DEPTH_COMPONENT24, null, gl.NEAREST, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT);
  const alvoFB = (cor, prof) => { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); if (cor) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cor, 0); else { gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); } if (prof) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, prof, 0); return f; };

  /* cidade na placa de vídeo: uma vez só, com a luz já calculada */
  let C = null, vaoC, quadro, enf = [], TP, TG, TS, TH, LM, SM, mask = null, rota = null, nRota = 0, marcas = [];
  const QC = () => [...C.J.o.slice(0, 2), -C.J.o[2], C.J.un], poe = (i, n, t, norm, passo, pos, div) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norm, passo, pos); if (div) gl.vertexAttribDivisor(i, 1); };
  const todas = (so, u) => { gl.uniform4f(u.Q, ...QC()); gl.bindVertexArray(vaoC); const f = C.P.find(p => p.longe)?.i ?? C.n; gl.drawArrays(gl.TRIANGLES, 0, f); };
  const monta = c => {
    for (const k in GLSL) usa(k); // erro aqui cai no catch lá embaixo e a página usa o mapa plano
    C = c; const lado = min(gl.getParameter(gl.MAX_TEXTURE_SIZE), L < 700 ? 2048 : 4096);
    vaoC = gl.createVertexArray(); gl.bindVertexArray(vaoC); tampao(c.V); gl.enableVertexAttribArray(0); gl.vertexAttribIPointer(0, 4, gl.SHORT, 8, 0); tampao(c.N); poe(1, 3, gl.BYTE, true, 4, 0);
    quadro = gl.createVertexArray(); gl.bindVertexArray(quadro); tampao(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1])); poe(0, 2, gl.FLOAT, false, 0, 0);
    const p = new Uint8Array(1024); c.J.pal.forEach((x, i) => { p[i] = x; }); TP = textura(256, 1, gl.RGBA, p, gl.NEAREST); TG = textura(512, 512, gl.R8, c.areia, gl.LINEAR, gl.RED);
    const inst = tampao(c.F); c.tipos.forEach((t, k) => { const q = new Peca(); PECAS[k](q); const o = { n: q.v.length / 11, q: t.n, k, vao: gl.createVertexArray() }; gl.bindVertexArray(o.vao); tampao(new Float32Array(q.v)); poe(0, 3, gl.FLOAT, false, 44, 0); poe(1, 3, gl.FLOAT, false, 44, 12); poe(2, 3, gl.FLOAT, false, 44, 24); poe(3, 2, gl.FLOAT, false, 44, 36); gl.bindBuffer(gl.ARRAY_BUFFER, inst); poe(4, 3, gl.FLOAT, false, 40, t.i * 40, 1); poe(5, 4, gl.FLOAT, false, 40, t.i * 40 + 12, 1); poe(6, 3, gl.FLOAT, false, 40, t.i * 40 + 28, 1); enf.push(o); });
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true); gl.disable(gl.CULL_FACE); gl.activeTexture(gl.TEXTURE0);
    // de cima: altura de tudo e fundo do mar
    const n = 1024, t1 = fundura(n), t2 = fundura(n), cima = vezes(caixaM(-800, 800, -800, 800, 0, 162), olha([0, 140, 0], [0, 0, 0], [0, 0, -1]));
    for (const [t, so] of [[t1, 0], [t2, 1]]) { const f = alvoFB(null, t); gl.viewport(0, 0, n, n); gl.clear(gl.DEPTH_BUFFER_BIT); const u = usa('prof'); gl.uniformMatrix4fv(u.VP, false, cima); gl.uniform1i(u.pal, 0); gl.uniform1f(u.so, so); gl.bindTexture(gl.TEXTURE_2D, TP); todas(so, u); gl.deleteFramebuffer(f); }
    TH = textura(n, n, gl.RGBA, null); { const f = alvoFB(TH), u = usa('altura'); gl.disable(gl.DEPTH_TEST); gl.uniform1i(u.T, 0); gl.uniform1i(u.B, 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, t2); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t1); gl.bindVertexArray(quadro); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.DEPTH_TEST); gl.deleteFramebuffer(f); gl.deleteTexture(t1); gl.deleteTexture(t2); }
    // sombra do sol, parada
    SM = lado; TS = fundura(SM); gl.bindTexture(gl.TEXTURE_2D, TS); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    const LV = olha(LUZ.map(x => x * 1500), [0, 0, 0], [0, 1, 0]), q = []; for (const x of [-700, 620]) for (const y of [-3, 128]) for (const z of [-720, 290]) q.push([0, 1, 2].map(i => LV[i] * x + LV[4 + i] * y + LV[8 + i] * z + LV[12 + i])); const lim = i => [min(...q.map(k => k[i])), max(...q.map(k => k[i]))], [a0, a1] = lim(0), [b0, b1] = lim(1), [e0, e1] = lim(2); LM = vezes(caixaM(a0, a1, b0, b1, -e1 - 5, -e0 + 5), LV); SM = [1.1 / SM, 1.5 * max(a1 - a0, b1 - b0) / SM];
    { const f = alvoFB(null, TS); gl.viewport(0, 0, lado, lado); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.4, 2); let u = usa('prof'); gl.uniformMatrix4fv(u.VP, false, LM); gl.uniform1i(u.pal, 0); gl.uniform1f(u.so, 0); gl.bindTexture(gl.TEXTURE_2D, TP); todas(0, u); u = usa('enfeite'); gl.uniformMatrix4fv(u.VP, false, LM); gl.uniform1f(u.esc, 1); texturas(u, true); for (const o of enf) { gl.bindVertexArray(o.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, o.n, o.q); } gl.disable(gl.POLYGON_OFFSET_FILL); gl.deleteFramebuffer(f); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null);
    // onde fica cada lugar, com as entradas dele
    for (const y of LS) { const g = c.J.lug[y.slug]; if (!g) continue; const [x0, y0, z0, x1, y1, z1] = g.c; Object.assign(y, { x: (x0 + x1) / 2, z: -(z0 + z1) / 2, y: max(y0, 1), h: y1 - max(y0, 1), l: x1 - x0, p: z1 - z0, pt: g.p.map(i => c.P[i]), topo: { x: (x0 + x1) / 2, y: y1 + 1, z: -(z0 + z1) / 2 }, valor: g.s ? '' : y.valor, ent: g.e.map(([k, a, b, d]) => ({ k: k ? 'garagem' : 'porta', x: a, y: b, z: -d })) }); if (g.s) { y.a.lastChild.textContent = ''; y.a.setAttribute('aria-label', y.name); } }
    casas = c.P.filter(p => !p.longe && p.b[1] - p.a[1] > 9 && p.b[0] - p.a[0] < 130 && p.b[2] - p.a[2] < 130);
    marca();
  };
  let casas = [];
  const texturas = (u, escuro) => { gl.uniform1i(u.S, 1); gl.uniform1i(u.H, 2); if (u.G) gl.uniform1i(u.G, 3); if (u.pal) gl.uniform1i(u.pal, 0); [[0, TP], [1, escuro ? null : TS], [2, TH], [3, TG]].forEach(([i, t]) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.activeTexture(gl.TEXTURE0); gl.uniformMatrix4fv(u.LM, false, LM); gl.uniform2f(u.tx, ...SM); gl.uniform3f(u.L, ...LUZ); if (u.tin) gl.uniform3fv(u.tin, TINTA.flat().map(x => x / 255)); };

  const solta = () => { fimRestos.forEach(f => f()); fimRestos = []; gl.getExtension('WEBGL_lose_context')?.loseContext(); v.remove(); };
  el.prepend(v);

  /* câmera */
  let L = 0, A = 0, dpr = 1, nit = 1, cam = { x: 0, y: H0, z: -200, d: 1600, g: GIRO, i: .62 }, VP, olho, pxu = 1, longe = 2600, voo = null, pedido = 0, avista = true, morto = false;
  let alvo = null, sob = null, foco = null, plano = [], primeira = true, portas = false, ate = 0, soneca = 0, rapido = null, antes = 0; const passos = [];
  const incl = () => (L < 700 ? .95 : .66);
  const base = c => [c.x + sin(c.g) * cos(c.i) * c.d, c.y + sin(c.i) * c.d, c.z + cos(c.g) * cos(c.i) * c.d];
  const lente = c => {
    const o = base(c), t = tan(FOV / 2), n = max(1.5, c.d * .06), f = 15e3, as = L / A, pr = new Float32Array([1 / (t * as), 0, 0, 0, 0, 1 / t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]), V = olha(o, [c.x, c.y, c.z], c.i > 1.55 ? [-sin(c.g), 0, -cos(c.g)] : [0, 1, 0]);
    return { o, V, VP: vezes(pr, V), t, as };
  };
  const naTela = (m, x, y, z) => { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * L, (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5) * A, w]; };
  const raio = (c, px, py) => { const { o, V, t, as } = lente(c), a = (px / L * 2 - 1) * t * as, b = (1 - py / A * 2) * t; return [o, norma([V[0] * a + V[1] * b - V[2], V[4] * a + V[5] * b - V[6], V[8] * a + V[9] * b - V[10]])]; };
  const noChao = (c, px, py) => { const [o, d] = raio(c, px, py), k = d[1] < -.02 ? (c.y - o[1]) / d[1] : 1e9; return k < c.d * 6 ? [o[0] + d[0] * k, o[2] + d[2] * k] : null; };
  const TERRA = [[-610, 0, -40], [-560, 0, 90], [-330, 0, 270], [-180, 0, 180], [60, 0, 190], [240, 0, 120], [560, 0, 190], [590, 0, -120], [560, 0, -560], [330, 97, -400], [-160, 0, -650], [-330, 20, -700], [-560, 15, -560], [450, 130, -5]], LIM = [-660, 620, -720, 300];
  const prende = c => { c.d = entre(c.d, 70, longe); c.i = entre(c.i, .2, 1.5); c.x = entre(c.x, LIM[0], LIM[1]); c.z = entre(c.z, LIM[2], LIM[3]); return c; };
  const folga = () => { const q = v.getBoundingClientRect(), m = L < 700, r = { e: m ? 8 : 30, d: m ? 8 : 70, c: m ? 20 : 34, b: m ? 16 : 24 }, p = el.querySelector('.plano')?.getBoundingClientRect(); if (p && p.width && p.right < q.left + L * .5 && p.top < q.bottom && p.bottom > q.top) r.e = p.right - q.left + 20; return r; };
  const cantos = y => { const r = []; for (const i of [-.5, .5]) for (const j of [0, 1]) for (const k of [-.5, .5]) r.push([y.x + y.l * i, y.y + y.h * j, y.z + y.p * k]); return r; };
  // vista que mostra todos os pontos pedidos dentro da área livre
  const enquadra = (pts, g = cam.g, i = cam.i) => {
    const c = { x: 0, y: H0, z: 0, d: 1400, g, i }, f = folga(); c.x = pts.reduce((s, y) => s + y[0], 0) / pts.length; c.z = pts.reduce((s, y) => s + y[2], 0) / pts.length;
    for (let n = 0; n < 26; n++) {
      const m = lente(c).VP, p = pts.map(q => naTela(m, ...q)), [a, b, e, h] = [min(...p.map(q => q[0])), max(...p.map(q => q[0])), min(...p.map(q => q[1])), max(...p.map(q => q[1]))];
      const k = max((b - a) / (L - f.e - f.d), (h - e) / (A - f.c - f.b)), de = noChao(c, (a + b) / 2, (e + h) / 2), para = noChao(c, (f.e + L - f.d) / 2, (f.c + A - f.b) / 2); if (de && para) { c.x += de[0] - para[0]; c.z += de[1] - para[1]; } c.d = entre(c.d * (1 + (k - 1) * .8), 90, 6e3);
    }
    return c;
  };
  const rumo = () => (A > L * 1.35 ? -1.3 : GIRO), inteira = () => enquadra(TERRA, rumo(), incl()), daRota = () => { const c = enquadra(plano.flatMap(k => cantos(por[k])), rumo(), incl()); c.d = max(c.d * 1.12, 260); return c; };
  // de perto: a câmera olha a entrada principal pelo lado mais livre de prédio na frente
  const cruza = (o, d, a, b) => { let t0 = 0, t1 = 1e9; for (let i = 0; i < 3; i++) { const u = (a[i] - o[i]) / d[i], w = (b[i] - o[i]) / d[i]; t0 = max(t0, min(u, w)); t1 = min(t1, max(u, w)); } return t0 < t1 ? t0 : -1; };
  const perto = y => {
    const e = y.ent[0], g0 = e ? Math.atan2(e.x - y.x, e.z - y.z) : cam.g, d = entre(max(hypot(y.l, y.p) * 2.3, y.h * 3.3), L < 700 ? 210 : 150, 420), ty = y.y + min(y.h * .42, 40); let m = null;
    for (const k of [0, .35, -.35, .7, -.7, 1.1, -1.1]) for (const i of [.42, .62]) { const c = { x: y.x, y: ty, z: y.z, d, g: g0 + k, i }, o = base(c); let n = abs(k) * .9 + (i > .5 ? .5 : 0); for (const q of [[y.x, ty, y.z], e ? [e.x, e.y + 1, e.z] : [y.x, y.y + 2, y.z]]) { const r = sub(q, o), t = hypot(...r), s = norma(r); for (const p of casas) { if (y.pt.includes(p) || (y.x > p.a[0] && y.x < p.b[0] && y.z > p.a[2] && y.z < p.b[2])) continue; const u = cruza(o, s, p.a, p.b); if (u >= 0 && u < t - 2) n += 1; } } if (!m || n < m.n) m = { n, c }; }
    return m.c;
  };
  const voa = (c, ms = 420) => { if (calmo() || !avista || !ms) { cam = { ...c }; voo = null; return pede(); } voo = { de: { ...cam }, para: { ...c, g: cam.g + giro(cam.g, c.g) }, t0: performance.now(), ms, alto: max(0, hypot(c.x - cam.x, c.z - cam.z) - 250) * .35 }; pede(); };
  const aproxima = (k, px = L / 2, py = A / 2, leve) => { const c = { ...(voo?.para || cam) }, a = noChao(c, px, py); c.d = entre(c.d * k, 70, longe); const b = noChao(c, px, py); if (a && b) { c.x += a[0] - b[0]; c.z += a[1] - b[1]; } prende(c); if (leve) { cam = c; voo = null; pede(); } else voa(c, 220); };

  /* nomes por cima: nunca um sobre o outro; quem vale mais escolhe primeiro */
  for (const y of LS) { const a = document.createElement('a'); a.className = 'm3-n'; a.href = '#heists/' + y.slug; a.draggable = false; a.dataset.k = y.slug; a.dataset.m = 0; a.append(Object.assign(document.createElement('i'), { className: 'n' }), Object.assign(document.createElement('span'), { textContent: y.name }), Object.assign(document.createElement('b'), { className: 'n', textContent: y.valor })); a.setAttribute('aria-label', `${y.name} · ${y.valor}`); y.a = a; rot.append(a); }
  // bairro, ponto conhecido, túnel, saída e porta: só enfeitam, não recebem clique
  const marca = () => {
    const li = LINGUA[document.documentElement.lang.slice(0, 2)] ?? 0, novo = (cl, h, o) => { const a = document.createElement('span'); a.className = 'm3-m ' + cl; a.innerHTML = h; a.hidden = true; rot.prepend(a); marcas.push({ a, cl, ...o }); };
    for (const [t, x, y, z, ...n] of C.J.nomes) novo(t === 'a' ? 'bairro' : 'marco', n[li], { x, y, z: -z });
    for (const t of C.J.tun) { const cx = t.reduce((s, q) => s + q[0], 0) / t.length, cz = t.reduce((s, q) => s + q[2], 0) / t.length; for (const [x, y, z] of t) { const f = norma([x - cx, 0, cz - z]); novo('tunel', `${svg(SINAL.tunel)}<b>${pal('tunel')}</b>`, { x: x + f[0] * 6, y: y + 2, z: -z + f[2] * 6, f }); } }
    for (const [x, y, z] of C.J.sai) novo('saida', `${svg(SINAL.saida)}<b>${pal('saida')}</b>`, { x: entre(x, -640, 640), y: y + 3, z: -z, lado: x < 0 ? -60 : 60 });
    for (const y of LS) for (const e of y.ent) novo('porta', svg(SINAL[e.k]), { x: e.x, y: e.y + 1, z: e.z, dono: y, nome: pal(e.k) });
    mede(); numera();
  };
  const mede = () => { for (const k of [1, 2, 3]) { LS.forEach(y => { y.a.dataset.m = k; }); LS.forEach(y => { (y.w ||= [0])[k] = y.a.offsetWidth; y.ah = y.a.offsetHeight; }); } LS.forEach(y => { y.a.dataset.m = y.m || 0; }); for (const m of marcas) m.a.hidden = false; for (const m of marcas) { m.w = m.a.offsetWidth; m.h = m.a.offsetHeight; } for (const m of marcas) m.a.hidden = true; };
  const numera = () => LS.forEach(y => { const i = plano.indexOf(y.slug); y.a.firstChild.textContent = plano.length ? (i < 0 ? '' : i + 1) : y.n; y.a.classList.toggle('vai', i >= 0); });
  const apagado = y => y.fora || (plano.length > 0 && !plano.includes(y.slug) && y.slug !== alvo && y.slug !== sob && y.slug !== foco);
  // o que está atrás de prédio não mostra nome: raio contra os triângulos, só uns milésimos por quadro
  let vez = 0, prazo = 0, faltou = false, vista = '';
  const fura = (p, o, [a, b, c], lim) => {
    const V = C.V, u = C.J.un, X = (o[0] - C.J.o[0]) / u, Y = (o[1] - C.J.o[1]) / u, Z = (o[2] + C.J.o[2]) / u;
    for (let i = p.i * 4, f = i + p.n * 4; i < f; i += 12) {
      const x = V[i], y = V[i + 1], z = V[i + 2], x1 = V[i + 4] - x, y1 = V[i + 5] - y, z1 = V[i + 6] - z, x2 = V[i + 8] - x, y2 = V[i + 9] - y, z2 = V[i + 10] - z, hx = b * z2 - c * y2, hy = c * x2 - a * z2, hz = a * y2 - b * x2, det = x1 * hx + y1 * hy + z1 * hz; if (abs(det) < 1e-6) continue;
      const sx = X - x, sy = Y - y, sz = Z - z, q = (sx * hx + sy * hy + sz * hz) / det; if (q < 0 || q > 1) continue;
      const jx = sy * z1 - sz * y1, jy = sz * x1 - sx * z1, jz = sx * y1 - sy * x1, w = (a * jx + b * jy + c * jz) / det; if (w < 0 || q + w > 1) continue;
      const t = (x2 * jx + y2 * jy + z2 * jz) / det; if (t > 0 && t < lim / u) return true;
    }
    return false;
  };
  const tampado = (m, pt) => { if (m.vez === vez) return m.tapa; if (performance.now() > prazo) { faltou = true; return m.tapa; } const r = sub([m.x, m.y, m.z], olho), t = hypot(...r) - 1.5, s = norma(r); m.vez = vez; return m.tapa = casas.some(p => { if (pt?.includes(p)) return false; const u = cruza(olho, s, p.a, p.b); return u >= 0 && u < t && fura(p, olho, s, t); }); };
  const poeNomes = () => {
    const qual = Object.values(cam).join(); if (qual !== vista) { vista = qual; vez++; } faltou = false; prazo = performance.now() + 4;
    const ocup = [], q = v.getBoundingClientRect(); for (const o of [bts, cart, el.querySelector('.plano')]) { const r = o && !o.hidden && o.getBoundingClientRect(); if (r && r.width && r.top < q.bottom && r.bottom > q.top) ocup.push([r.left - q.left, r.top - q.top, r.right - q.left, r.bottom - q.top]); }
    const bate = (r, d = 3) => ocup.some(o => r[0] < o[2] + d && r[2] > o[0] - d && r[1] < o[3] + d && r[3] > o[1] - d), pri = y => (y.slug === foco ? 4 : y.slug === alvo ? 3 : y.slug === sob ? 2 : plano.includes(y.slug) ? 1 : 0);
    const l = [...LS].sort((a, b) => pri(b) - pri(a) || a.n - b.n), cabe = [], h = LS[0]?.ah || 26;
    // primeiro todos ganham o número; depois, onde sobra espaço, o nome e o valor
    for (const y of l) {
      y.m = 0; y.r = null; if (apagado(y)) continue; const t = naTela(VP, y.x, y.y + y.h, y.z), b = naTela(VP, y.x, y.y, y.z); if (t[2] < 1 || b[0] < -4 || b[0] > L + 4 || b[1] < 0 || t[1] > A - 4) continue;
      const w = y.w[1], cy = max(t[1] - h - 4, 4); let melhor = null; for (const [dx, dy] of VOLTAS) { const x = entre(b[0] - w / 2 + dx * (w + 4), 4, L - w - 4), yy = entre(cy + dy * (h + 4), 4, A - h - 4), r = [x, yy, x + w, yy + h]; if (!bate(r)) { melhor = r; break; } }
      if (!melhor && pri(y) > 1) melhor = [entre(b[0] - w / 2, 4, L - w - 4), cy, entre(b[0] - w / 2, 4, L - w - 4) + w, cy + h]; if (!melhor) continue; y.r = melhor; y.m = 1; ocup.push(melhor); cabe.push(y);
    }
    // bairro procura um vao perto do meio dele, antes de os nomes se abrirem
    for (const m of marcas) { if (m.cl !== 'bairro') continue; const p = naTela(VP, m.x, m.y, m.z); let r = null; if (cam.d > 520 && p[2] > 1) for (const [dx, dy] of VOLTAS) { const x = p[0] - m.w / 2 + dx * m.w * .5, y = p[1] - m.h / 2 + dy * m.h * 1.6, k = [x, y, x + m.w, y + m.h]; if (hypot(dx * m.w * .5, dy * m.h * 1.6) < max(130 * pxu, 75) && x > 6 && k[2] < L - 6 && y > 6 && k[3] < A - 6 && !bate(k, 7)) { r = k; break; } } if (r) { ocup.push(r); m.a.style.transform = `translate(${r[0].toFixed(1)}px,${r[1].toFixed(1)}px)`; } if (m.a.hidden === !!r) m.a.hidden = !r; }
    for (const m of [2, 3]) for (const y of cabe) { if (y.m !== m - 1 || (m === 3 && !y.valor) || (pri(y) < 2 && tampado(y.topo, y.pt))) continue; const i = ocup.indexOf(y.r), w = y.w[m], x = entre(y.r[0], 4, L - w - 4), r = [x, y.r[1], x + w, y.r[3]]; ocup[i] = [-9e3, -9e3, -9e3, -9e3]; if (bate(r) && !(m === 2 && pri(y) > 1)) ocup[i] = y.r; else { ocup[i] = y.r = r; y.m = m; } }
    for (const y of LS) { const d = y.a.dataset; if (d.m !== String(y.m)) d.m = y.m; if (y.r) y.a.style.transform = `translate(${y.r[0].toFixed(1)}px,${y.r[1].toFixed(1)}px)`; y.a.classList.toggle('on', y.slug === alvo || y.slug === sob); y.a.classList.toggle('tras', y.m > 0 && !!tampado(y.topo, y.pt)); }
    const ordem = { bairro: 0, saida: 1, porta: 2, tunel: 3, marco: 4 };
    for (const m of marcas.sort((a, b) => ordem[a.cl] - ordem[b.cl])) {
      if (m.cl === 'bairro') continue;
      const dono = m.dono, seu = dono && (dono.slug === alvo || dono.slug === sob); let ve = m.cl === 'marco' ? cam.d < (L < 700 ? 900 : 2300) : m.cl === 'tunel' ? (portas || cam.d < 900) && m.f[0] * (olho[0] - m.x) + m.f[2] * (olho[2] - m.z) > 0 : m.cl === 'saida' ? true : !dono.fora && (seu || ((portas || cam.d < 220) && cam.d < 950)), tras = dono && (m.x - dono.x) * (olho[0] - m.x) + (m.z - dono.z) * (olho[2] - m.z) < 0; if (ve && !seu && m.cl !== 'saida' && (tras || tampado(m, dono?.pt))) ve = false;
      if (ve) { const p = naTela(VP, m.x, m.y, m.z), x = p[0] - m.w / 2, y = p[1] - (m.cl === 'porta' ? m.h + 5 : m.h / 2), r = [x, y, x + m.w, y + m.h]; ve = p[2] > 1 && x > 2 && r[2] < L - 2 && y > 2 && r[3] < A - 2 && (!bate(r, 1) || (seu && dono.slug === alvo && !ocup.slice(0, 2).some(o => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1])));
        if (ve) { ocup.push(r); m.a.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; if (dono) m.a.classList.toggle('tras', tras); if (m.lado) { const s = naTela(VP, m.x + m.lado, m.y, m.z); m.a.firstChild.style.transform = `rotate(${Math.atan2(s[1] - p[1], s[0] - p[0]).toFixed(2)}rad)`; } } }
      if (m.a.hidden === ve) m.a.hidden = !ve;
    }
    if (faltou) pede();
  };

  /* desenho */
  const faixas = m => { // só o que aparece; partes vizinhas vão num pedido só
    const pl = [[3, 0, 1], [3, 0, -1], [3, 1, 1], [3, 1, -1]].map(([w, i, s]) => [0, 1, 2, 3].map(k => m[k * 4 + w] + s * m[k * 4 + i])), r = []; let u = null;
    for (const p of C.P) { let ok = true; for (const q of pl) if (q[0] * (q[0] > 0 ? p.b[0] : p.a[0]) + q[1] * (q[1] > 0 ? p.b[1] : p.a[1]) + q[2] * (q[2] > 0 ? p.b[2] : p.a[2]) + q[3] < 0) { ok = false; break; } if (!ok) continue; if (!p.longe) { const s = hypot(p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]), x = (p.a[0] + p.b[0]) / 2 - olho[0], y = p.a[1] - olho[1], z = (p.a[2] + p.b[2]) / 2 - olho[2]; if (s * A / (hypot(x, y, z) * .5) < 1.6) continue; } if (u && !p.longe && u.i + u.n === p.i) u.n += p.n; else r.push(u = { i: p.i, n: p.n, longe: p.longe }); }
    return r;
  };
  const desenha = agora => {
    pedido = 0; if (morto || !L || !avista) return;
    if (voo) { const k = min(1, (agora - voo.t0) / voo.ms), e = k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, s = voo.ms < 300 ? 1 - (1 - k) ** 3 : e, { de, para } = voo; for (const q of ['x', 'y', 'z', 'g', 'i']) cam[q] = de[q] + (para[q] - de[q]) * s; cam.d = de.d * (para.d / de.d) ** s + voo.alto * sin(PI * k) ** 2; if (k >= 1) voo = null; else pede(); }
    lembra = { ...cam }; ({ VP, o: olho } = lente(cam)); pxu = A / 2 / tan(FOV / 2) / cam.d; agulha.style.transform = `rotate(${(cam.g * 180) / PI}deg)`;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(.078, .086, .086, 1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); if (!C) return;
    poeNomes(); const t = (agora / 1000) % 3600, nev = [cam.d * 1.15 + 900, 1 / 4200, 0], comum = u => { texturas(u); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform3f(u.olho, ...olho); gl.uniform3f(u.nev, ...nev); if (u.t) gl.uniform1f(u.t, t); };
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    let u = usa('cidade'); comum(u); gl.bindVertexArray(vaoC); gl.uniform4f(u.Q, ...QC()); for (const f of faixas(VP)) { if (f.longe) gl.uniform4f(u.Q, 0, 0, 0, C.J.uh); gl.drawArrays(gl.TRIANGLES, f.i, f.n); } gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    u = usa('enfeite'); comum(u); gl.uniform1f(u.esc, 1); for (const o of enf) { if (o.k > 6 && cam.d > 1100) continue; gl.bindVertexArray(o.vao); gl.drawArraysInstanced(gl.TRIANGLES, 0, o.n, o.q); }
    gl.bindVertexArray(quadro); gl.depthMask(false); u = usa('fundo'); { const { V, t: k, as } = lente(cam); texturas(u); gl.uniform3f(u.X, V[0] * k * as, V[4] * k * as, V[8] * k * as); gl.uniform3f(u.Y, V[1] * k, V[5] * k, V[9] * k); gl.uniform3f(u.Z, -V[2], -V[6], -V[10]); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); u = usa('mar'); comum(u); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.disable(gl.DEPTH_TEST);
    if (nRota) { u = usa('linha'); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform2f(u.tela, L, A); gl.uniform1f(u.esp, 5); gl.uniform1f(u.trac, 0); gl.uniform4f(u.cor, .05, .06, .04, .55); gl.bindVertexArray(rota.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nRota); gl.uniform1f(u.esp, 2.8); gl.uniform1f(u.trac, 20 / pxu); gl.uniform4f(u.cor, .765, .976, .188, 1); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nRota); }
    // contorno verde do lugar escolhido, visto até por trás dos outros prédios
    const acesos = [alvo || foco, sob !== alvo && sob].map(k => k && por[k]).filter(y => y && y.pt.length);
    for (const y of acesos) {
      if (!mask || mask.l !== tela.width || mask.a !== tela.height) { if (mask) { gl.deleteTexture(mask.t); gl.deleteFramebuffer(mask.f); } const k = textura(tela.width, tela.height, gl.R8, null, gl.LINEAR, gl.RED); mask = { l: tela.width, a: tela.height, t: k, f: alvoFB(k) }; }
      gl.bindFramebuffer(gl.FRAMEBUFFER, mask.f); gl.disable(gl.BLEND); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); u = usa('mascara'); gl.uniformMatrix4fv(u.VP, false, VP); gl.uniform4f(u.Q, ...QC()); gl.bindVertexArray(vaoC); for (const p of y.pt) gl.drawArrays(gl.TRIANGLES, p.i, p.n);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.enable(gl.BLEND); u = usa('contorno'); gl.bindTexture(gl.TEXTURE_2D, mask.t); gl.uniform1i(u.T, 0); gl.uniform2f(u.d, 2.4 * dpr * nit / tela.width, 2.4 * dpr * nit / tela.height); gl.uniform1f(u.f, y.slug === sob && y.slug !== alvo ? .8 : 1); gl.bindVertexArray(quadro); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.depthMask(true); gl.bindVertexArray(null);
    // mede a máquina nos movimentos seguidos: lenta perde nitidez e não gasta com a água parada
    const d = agora - antes; antes = agora; if (voo && d > 0 && d < 1500) { passos.push(d); if (passos.length === 14) { const m = passos.splice(0).sort((a, b) => a - b)[7]; rapido = m < 26; if (m > 45 && nit > .6) { nit = nit > .8 ? .75 : .6; dpr = 0; setTimeout(ajusta); } } }
    clearTimeout(soneca); if (!voo && rapido && agora < ate && !calmo()) soneca = setTimeout(pede, 24);
  };
  function pede() { if (!pedido && !morto && avista) pedido = requestAnimationFrame(desenha); }
  const mexeu = () => { ate = performance.now() + TEMPO; if (rapido) pede(); };

  /* clique: raio contra a caixa de cada lugar */
  const pega = (px, py) => { const [o, d] = raio(cam, px, py); let r = null, p = 1e9; for (const y of LS) { if (y.fora) continue; const k = max(0, 9 - min(y.l, y.p) * pxu / 2) / pxu, t = cruza(o, d, [y.x - y.l / 2 - k, y.y, y.z - y.p / 2 - k], [y.x + y.l / 2 + k, y.y + y.h, y.z + y.p / 2 + k]); if (t >= 0 && t < p) { p = t; r = y.slug; } } return r; };
  const enche = () => { cart.innerHTML = `<button class="m3-x" aria-label="${txt.fecha}">${svg('M6 6l12 12M18 6L6 18')}</button>${ficha(alvo)}`; };
  const abre = (k, teclado) => {
    alvo = k && por[k] ? k : null; cart.hidden = !alvo; if (!alvo) { cart.innerHTML = ''; return pede(); }
    enche(); if (teclado) cart.querySelector('a')?.focus({ preventScroll: true }); vai(k); mexeu(); pede();
  };
  // voa até o lugar e o deixa no meio da área que o cartão não cobre
  const vai = k => { if (!C || !L) return; const y = por[k], c = perto(y), q = v.getBoundingClientRect(), r = !cart.hidden && cart.getBoundingClientRect(); if (r && r.width) { const m = L / 2, n = A / 2, a = noChao(c, m, n), b = r.width > L * .7 ? noChao(c, m, (r.top - q.top) / 2) : noChao(c, (r.left - q.left) / 2, n); if (a && b) { c.x += a[0] - b[0]; c.z += a[1] - b[1]; } } voa(c, entre(hypot(c.x - cam.x, c.z - cam.z) * 1.1 + abs(c.d - cam.d) * .5, 500, 1400)); };
  const mostra = k => { const y = por[k], p = naTela(lente(voo?.para || cam).VP, y.x, y.y, y.z); if (p[2] > 1 && p[0] > 40 && p[0] < L - 80 && p[1] > 40 && p[1] < A - 30) return; const c = { ...(voo?.para || cam), x: y.x, z: y.z }; voa(prende(c), 320); };

  /* mouse, toque e teclado */
  let ativo = false, gesto = null, tDica = 0; const dedos = new Map();
  const xy = ev => { const q = v.getBoundingClientRect(); return [ev.clientX - q.left, ev.clientY - q.top]; }, cheia = () => document.fullscreenElement === el || el.classList.contains('cheia');
  const par = () => { const [a, b] = [...dedos.values()]; return { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, d: hypot(a[0] - b[0], a[1] - b[1]) || 1, g: Math.atan2(b[1] - a[1], b[0] - a[0]) }; };
  const arrasta = (c, de, para) => { const a = noChao(c, ...de), b = noChao(c, ...para); if (a && b) { const k = min(1, (c.d * .25) / (hypot(a[0] - b[0], a[1] - b[1]) || 1)); c.x += (a[0] - b[0]) * k; c.z += (a[1] - b[1]) * k; } };
  v.addEventListener('pointerdown', ev => { if (ev.target.closest('.m3-b,.m3-c')) return; ativo = true; voo = null; const p = xy(ev); dedos.set(ev.pointerId, p); if (dedos.size === 1) gesto = { de: p, ult: p, gira: ev.button > 0 || ev.shiftKey, andou: false, k: ev.target.closest('.m3-n')?.dataset.k, limpo: ev.button === 0 && !ev.ctrlKey && !ev.metaKey }; else if (dedos.size === 2 && gesto) { gesto.andou = true; gesto.par = par(); } });
  v.addEventListener('pointermove', ev => {
    const p = xy(ev); mexeu();
    if (!dedos.has(ev.pointerId) || !gesto) { if (ev.pointerType === 'touch' || !C) return; const k = ev.target.closest('.m3-b,.m3-c') ? null : ev.target.closest('.m3-n')?.dataset.k || pega(...p); if (k !== sob) { sob = k; v.classList.toggle('mao', !!k); pede(); } return; }
    dedos.set(ev.pointerId, p); if (!gesto.andou && hypot(p[0] - gesto.de[0], p[1] - gesto.de[1]) < 5) return; if (!gesto.andou) { gesto.andou = true; v.classList.add('pega'); } if (!v.hasPointerCapture(ev.pointerId)) v.setPointerCapture(ev.pointerId);
    const c = { ...cam }; if (dedos.size === 2 && gesto.par) { const a = gesto.par, b = par(); arrasta(c, [a.x, a.y], [b.x, b.y]); const u = noChao(c, b.x, b.y); c.d = entre((c.d * a.d) / b.d, 70, longe); c.g += giro(a.g, b.g); const w = noChao(c, b.x, b.y); if (u && w) { c.x += u[0] - w[0]; c.z += u[1] - w[1]; } gesto.par = b; }
    else if (dedos.size === 1) { if (gesto.gira) { c.g -= (p[0] - gesto.ult[0]) * .006; c.i += (p[1] - gesto.ult[1]) * .005; } else arrasta(c, gesto.ult, p); } gesto.ult = p; cam = prende(c); pede();
  });
  const larga = ev => { if (!dedos.delete(ev.pointerId)) return; if (dedos.size) { gesto.par = null; gesto.ult = [...dedos.values()][0]; return; } const g = gesto; gesto = null; v.classList.remove('pega'); if (ev.type === 'pointerup' && g && !g.andou && g.limpo && C) { const k = g.k || pega(...g.de); if (k || alvo) abre(k === alvo ? null : k); } };
  v.addEventListener('pointerup', larga); v.addEventListener('pointercancel', larga);
  v.addEventListener('pointerleave', ev => { if (ev.pointerType !== 'touch') { ativo = false; if (sob) { sob = null; pede(); } } });
  v.addEventListener('contextmenu', ev => { if (!ev.target.closest('.m3-c')) ev.preventDefault(); }); v.addEventListener('dragstart', ev => ev.preventDefault());
  v.addEventListener('wheel', ev => {
    if (ev.target.closest('.m3-c') && !ev.ctrlKey) return; if (!ativo && !ev.ctrlKey && !cheia()) { dica.textContent = txt.roda; dica.hidden = false; clearTimeout(tDica); tDica = setTimeout(() => { dica.hidden = true; }, 1300); return; }
    ev.preventDefault(); dica.hidden = true; mexeu(); aproxima(Math.exp(entre(ev.deltaY * (ev.deltaMode ? 30 : 1) * (ev.ctrlKey && abs(ev.deltaY) < 40 ? .01 : .0017), -.5, .5)), ...xy(ev), true);
  }, { passive: false });
  v.addEventListener('click', ev => {
    const q = ev.target.closest('[data-b]'), b = q?.dataset.b; if (b) mexeu(); if (b === 'mais') aproxima(.62); if (b === 'menos') aproxima(1.6); if (b === 'centro') voa(plano.length ? daRota() : inteira(), 700);
    if (b === 'portas') { portas = !portas; q.setAttribute('aria-pressed', portas); pede(); }
    if (b === 'cheia') { if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => el.classList.toggle('cheia')); else el.classList.toggle('cheia'); }
    if (ev.target.closest('.m3-x')) { const k = alvo; abre(null); por[k]?.a.focus({ preventScroll: true }); }
    const n = ev.target.closest('.m3-n'); if (n && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey) { ev.preventDefault(); if (!ev.detail) abre(n.dataset.k, true); }
  });
  v.addEventListener('focusin', ev => { const n = ev.target.closest('.m3-n'); foco = n?.matches(':focus-visible') ? n.dataset.k : null; if (foco && C) mostra(foco); pede(); }); v.addEventListener('focusout', () => { if (foco) { foco = null; pede(); } });
  v.addEventListener('keydown', ev => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === '+' || ev.key === '=') aproxima(.7); else if (ev.key === '-') aproxima(1.43); else if (/^Arrow/.test(ev.key) && !ev.target.closest('.m3-c')) { const s = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key], c = { ...(voo?.para || cam) }; if (ev.shiftKey) { c.g += s[0] * .3; c.i -= s[1] * .15; } else { const k = c.d * .14; c.x += (s[0] * cos(c.g) + s[1] * sin(c.g)) * k; c.z += (-s[0] * sin(c.g) + s[1] * cos(c.g)) * k; } voa(prende(c), 180); } else return; ev.preventDefault();
  });

  /* tamanho, sair da tela, sair da página */
  const ajusta = () => {
    const l = v.clientWidth, a = v.clientHeight; if (!v.isConnected) return fim(); if (!l || !a) return; const d = min(2, devicePixelRatio || 1); if (l === L && a === A && d === dpr) return; L = l; A = a; dpr = d; tela.width = Math.round(L * d * nit); tela.height = Math.round(A * d * nit); mede();
    const c = inteira(); longe = c.d * 1.3; if (primeira) { primeira = false; cam = prende(lembra && C ? { ...lembra } : plano.length ? daRota() : c); } else prende(cam); cancelAnimationFrame(pedido); pedido = 0; desenha(performance.now());
  };
  const RO = new ResizeObserver(ajusta), IO = new IntersectionObserver(l => { avista = l.at(-1).isIntersecting; el.classList.toggle('longe3', !avista); if (avista) pede(); });
  const perdeu = ev => { ev.preventDefault(); fim(); falhou?.(); }, tecla = ev => { if (ev.key !== 'Escape' || ev.target.closest?.('input,select')) return; if (alvo) { const k = alvo, f = v.contains(document.activeElement); abre(null); if (f) por[k].a.focus({ preventScroll: true }); } else el.classList.remove('cheia'); };
  tela.addEventListener('webglcontextlost', perdeu); addEventListener('keydown', tecla); fimRestos.push(() => { RO.disconnect(); IO.disconnect(); tela.removeEventListener('webglcontextlost', perdeu); removeEventListener('keydown', tecla); cancelAnimationFrame(pedido); clearTimeout(tDica); clearTimeout(soneca); el.classList.remove('cheia', 'longe3'); });
  function fim() { if (morto) return; morto = true; solta(); }
  const caminho = () => { const p = plano.map(k => por[k]), f = []; for (let i = 1; i < p.length; i++) f.push(p[i - 1].x, p[i - 1].y + 2, p[i - 1].z, p[i].x, p[i].y + 2, p[i].z); nRota = f.length / 6; if (!rota) { rota = { vao: gl.createVertexArray() }; gl.bindVertexArray(rota.vao); rota.b = tampao(new Float32Array(6)); for (const i of [0, 1]) poe(i, 3, gl.FLOAT, false, 24, i * 12, 1); } gl.bindBuffer(gl.ARRAY_BUFFER, rota.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(f), gl.DYNAMIC_DRAW); };
  numera(); RO.observe(v); IO.observe(v); document.fonts?.ready.then(() => { if (!morto && L) { mede(); pede(); } });
  const volta = lembra && { ...lembra };
  cidade(k => { fio.firstChild.style.width = k * 100 + '%'; }).then(c => {
    if (morto) return; if (!L) ajusta(); monta(c); fio.remove(); if (plano.length) caminho(); v.dataset.pronto = 1; mexeu(); const c1 = prende(volta || (plano.length ? daRota() : inteira()));
    if (volta) { cam = c1; pede(); } else { cam = { ...c1, d: c1.d * 1.12, g: c1.g + .22, i: c1.i + .1 }; voa(c1, 1500); }
  }).catch(e => { if (morto) return; console.warn(e); fim(); falhou?.(); });
  return {
    fim,
    filtra(s) { for (const y of LS) y.fora = !s.has(y.slug); if (alvo && por[alvo].fora) abre(null); pede(); },
    plano(l) { plano = l.filter(k => por[k]); caminho(); numera(); if (L) mede(); if (alvo) { const f = cart.contains(document.activeElement); enche(); if (f) cart.querySelector('[data-plano]')?.focus({ preventScroll: true }); } pede(); },
    realca(k) { if (k !== sob) { sob = k && por[k] ? k : null; pede(); } },
    abre,
  };
}
// onde tentar pôr o número, do mais perto do prédio ao mais longe
const VOLTAS = (() => { const r = []; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) r.push([x * .55, y * .55]); return r.sort((a, b) => hypot(...a) - hypot(...b) || a[1] - b[1]); })();
