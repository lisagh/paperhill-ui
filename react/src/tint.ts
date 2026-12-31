/**
 * Gives a scene another main color while it plays. Every pixel near the scene's own main hue, and every almost gray one,
 * moves to the new hue; the light and the shadows stay, and so do the accents: a fire, lit windows, a red roof.
 */
export type Main = { /** The scene's own main hue in degrees (OKLCH). */ hue: number; /** How far from it still counts. */ reach: number; /** How strong it usually is. */ chroma: number };

const vertex = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x+1.,1.-p.y)*.5;gl_Position=vec4(p,0.,1.);}';
const fragment = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 goal;uniform vec3 own;uniform float alpha;
vec3 toLinear(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}
vec3 toScreen(vec3 c){return mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c));}
vec3 toLab(vec3 c){vec3 q=pow(max(vec3(dot(c,vec3(.4122214708,.5363325363,.0514459)),dot(c,vec3(.2119034982,.6806995451,.1073969566)),dot(c,vec3(.0883024619,.2817188376,.6299787005))),0.),vec3(1./3.));
return vec3(dot(q,vec3(.2104542553,.793617785,-.0040720468)),dot(q,vec3(1.9779984951,-2.428592205,.4505937099)),dot(q,vec3(.0259040371,.7827717662,-.808675766)));}
vec3 toRgb(vec3 c){vec3 q=vec3(c.x+.3963377774*c.y+.2158037573*c.z,c.x-.1055613458*c.y-.0638541728*c.z,c.x-.0894841775*c.y-1.291485548*c.z);q=q*q*q;
return vec3(dot(q,vec3(4.0767416621,-3.3077115913,.2309699292)),dot(q,vec3(-1.2684380046,2.6097574011,-.3413193965)),dot(q,vec3(-.0041960863,-.7034186147,1.707614701)));}
void main(){vec3 c=toLab(toLinear(texture2D(t,v).rgb));float C=length(c.yz),h=atan(c.z,c.y),d=h-own.x;d=atan(sin(d),cos(d));
float near=1.-smoothstep(own.y,own.y+.4,abs(d)),gray=1.-smoothstep(.03,.065,C),lit=smoothstep(.1,.14,C)*smoothstep(.74,.84,c.x);
float w=max(near*(1.-lit),gray),a=goal.x+clamp(d,-1.,1.)*.3*(1.-gray),k=goal.y*(.5+.5*min(C/own.z,2.4))*(1.-.75*smoothstep(.86,.98,c.x));
vec2 ab=mix(c.yz,k*vec2(cos(a),sin(a)),w);vec3 o=toRgb(vec3(c.x,ab));
for(int i=0;i<6;i++){if(min(o.r,min(o.g,o.b))<-.002||max(o.r,max(o.g,o.b))>1.002){ab*=.86;o=toRgb(vec3(c.x,ab));}}
gl_FragColor=vec4(toScreen(clamp(o,0.,1.))*alpha,alpha);}`;

/** The hue (radians) and strength of a color such as #2c5f4a. */
export function hueOf(color: string): [number, number] {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((i) => { const c = parseInt(color.slice(i, i + 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [Math.atan2(y, x), Math.hypot(x, y)];
}

export type Tint = { color: (color: string) => void; stop: () => void };

/** Draws the picture and the films of `host` again in a new color, on a canvas above them. Null where that is not possible. */
export function createTint(host: HTMLElement, main: Main, failed: () => void): Tint | null {
  const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false });
  if (!gl) return null;
  const program = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) { const shader = gl.createShader(type)!; gl.shaderSource(shader, code); gl.compileShader(shader); gl.attachShader(program, shader); }
  gl.bindAttribLocation(program, 0, 'p');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [key, value] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]] as const) gl.texParameteri(gl.TEXTURE_2D, key, value);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const at = (name: string) => gl.getUniformLocation(program, name), goal = at('goal'), alpha = at('alpha');
  gl.uniform3f(at('own'), (main.hue * Math.PI) / 180, (main.reach * Math.PI) / 180, main.chroma);
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:inherit;pointer-events:none;z-index:1';
  host.append(canvas);

  let frame = 0, last = 0, drawn = '', changed = true;
  const picture = host.querySelector('img')!;
  const paint = (source: HTMLImageElement | HTMLVideoElement, strength: number) => {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.uniform1f(alpha, strength);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const draw = (time = 0) => {
    frame = requestAnimationFrame(draw);
    if (time - last < 30 && !changed) return;   // the films have 30 pictures a second
    // The films are above each other; the last one that shows is the one on top.
    const film = [...host.querySelectorAll('video')].reverse().find((video) => video.style.opacity === '1' && video.readyState > 1);
    const strength = film ? Math.min(1, Number(getComputedStyle(film).opacity)) : 0, whole = picture.complete && picture.naturalWidth > 0;
    const now = `${film?.currentSrc} ${film?.currentTime} ${strength} ${canvas.clientWidth} ${canvas.clientHeight} ${whole && picture.currentSrc}`;
    if ((now === drawn && !changed) || (!film && !whole)) return;
    drawn = now; changed = false; last = time;
    const [wide, high] = film ? [film.videoWidth, film.videoHeight] : [picture.naturalWidth, picture.naturalHeight];
    // No more pixels than the screen shows, but at least half of the source, or fine lines would flicker.
    const needed = Math.max(canvas.clientWidth / wide, canvas.clientHeight / high) * (devicePixelRatio || 1), size = needed >= 1 ? 1 : Math.max(0.5, Math.ceil(needed * 8) / 8);
    const width = Math.round(wide * size), height = Math.round(high * size);
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; gl.viewport(0, 0, width, height); }
    try { if (strength < 1 && whole) paint(picture, 1); if (film) paint(film, strength); } catch { stop(); failed(); return; }   // files from another site
  };
  const stop = () => { cancelAnimationFrame(frame); canvas.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  canvas.addEventListener('webglcontextlost', () => { if (canvas.isConnected) { stop(); failed(); } });
  draw();
  return { color: (color) => { const [hue, chroma] = hueOf(color); gl.uniform2f(goal, hue, Math.min(chroma, 0.17) * 0.62); changed = true; }, stop };
}
