const vertexSource = `
  attribute vec2 aPosition;
  varying vec2 vUV;

  void main() {
    vUV = aPosition * vec2(.5, -.5) + .5;
    gl_Position = vec4(aPosition, 0., 1.);
  }
`;

const fragmentSource = `
  #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
  #else
    precision mediump float;
  #endif

  varying vec2 vUV;
  uniform sampler2D uPaper;
  uniform vec3 uPaperGrid;
  uniform float uPaperShift;
  uniform vec2 uAspect;
  uniform float uProgress;
  uniform float uTime;

  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * .1031);
    q += dot(q, q.yzx + 19.19);
    return fract((q.x + q.y) * q.z);
  }

  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(
      mix(hash(cell), hash(cell + vec2(1., 0.)), f.x),
      mix(hash(cell + vec2(0., 1.)), hash(cell + vec2(1.)), f.x),
      f.y
    );
  }

  void main() {
    float grain = hash(gl_FragCoord.xy);
    float fiber = noise(gl_FragCoord.xy * vec2(.13, .34));
    float middle = step(uPaperGrid.x, vUV.x) - step(uPaperGrid.y, vUV.x);
    float direction = middle * 2. - 1.;
    float inkY = fract(vUV.y - direction * uPaperShift * uPaperGrid.z);
    float ink = 1. - texture2D(uPaper, vec2(vUV.x, inkY)).r;
    ink *= .93 + .07 * fiber;
    ink *= 1. - smoothstep(.931, .986, grain) * (.30 + .43 * fiber);
    vec3 paper = vec3(.97, .963, .946) + (grain - .5) * .043 + (fiber - .5) * .041;
    vec3 printedPaper = mix(paper, vec3(.035, .031, .036), ink);
    if (uProgress <= 0.) {
      gl_FragColor = vec4(printedPaper, 1.);
      return;
    }

    vec2 p = (vUV - .5) * uAspect;
    float d = length(p);
    float radius = mix(-.075, length(uAspect * .5) + .30, pow(uProgress, 1.34));
    // Stationary noise makes the tear uneven without jittering the paper.
    float roughness = (noise(p * 4.7 + 2.6) - .5) * .23
                    + (noise(p * 15. + 7.1) - .5) * .085
                    + (noise(p * 43.) - .5) * .031;
    float edge = d - radius + roughness * smoothstep(.015, .22, d);
    float paperAlpha = smoothstep(-.002, .004, edge);

    float heat = noise(p * 24. + vec2(uTime * 1.6, -uTime * 3.));
    float charWidth = .040 + .043 * noise(p * 17. + .7);
    float scorch = 1. - smoothstep(charWidth * .58, charWidth + .032, edge);
    float coal = 1. - smoothstep(.009, .028 + heat * .014, edge);
    vec3 surface = mix(printedPaper, vec3(.13, .049, .025) * (.83 + grain * .3), scorch);
    vec3 emberColor = mix(vec3(.62, .075, .012), vec3(1., .64, .20), heat);
    surface = mix(surface, emberColor, coal);
    surface = mix(surface, vec3(1., .82, .43), (1. - smoothstep(0., .008, edge)) * heat);

    // A translucent warm glow sits inside the hole, above the live landing page.
    float glow = .48 * exp(min(0., edge) * 24.) * (1. - paperAlpha);
    float ignition = exp(-d * 42.) * sin(3.14159 * clamp(uProgress * 5., 0., 1.));
    surface = mix(surface, vec3(.69, .15, .025), ignition * .78);

    vec2 sparks = p * 44. + vec2(0., uTime * 6.);
    float seed = hash(floor(sparks));
    vec2 sparkCenter = .18 + .64 * vec2(seed, fract(seed * 19.73));
    float spark = (1. - smoothstep(.025, .17, length(fract(sparks) - sparkCenter)))
                * step(.953, seed) * (1. - smoothstep(.018, .15, abs(edge + .068)));
    float fade = 1. - smoothstep(.92, 1., uProgress);
    float hotAlpha = min(1. - paperAlpha, glow + spark * .7) * fade;
    vec3 hotColor = mix(vec3(1., .19, .024), vec3(1., .69, .22), spark);
    gl_FragColor = vec4(surface * paperAlpha + hotColor * hotAlpha, paperAlpha + hotAlpha);
  }
`;

function rasterScale(width, height) {
  return Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(880_000 / (width * height)), 1536 / Math.max(width, height));
}

export function paperRowOffset(elapsed) {
  const stepMs = 900;
  const slideMs = 540;
  const time = Math.max(0, elapsed - 120);
  const completed = Math.floor(time / stepMs);
  const fraction = Math.min(1, (time % stepMs) / slideMs);
  return completed + fraction * fraction * (3 - 2 * fraction);
}

export function drawPaper(canvas, width, height) {
  const scale = rasterScale(width, height);
  const portrait = width / height < 1.07;
  const columns = 3;
  const rows = portrait ? 8 : 7;
  const marginRatio = .031;
  const left = marginRatio + (1 - marginRatio * 2) / columns;
  const grid = { rows, left, right: 1 - left };
  const pixelWidth = Math.max(1, Math.round(width * scale));
  const pixelHeight = Math.max(1, Math.round(height * scale));
  if (canvas.width === pixelWidth && canvas.height === pixelHeight && canvas.dataset.painted === String(rows)) return grid;

  canvas.width = pixelWidth;
  canvas.height = pixelHeight;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return grid;

  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, pixelWidth, pixelHeight);

  const margin = pixelWidth * marginRatio;
  const cell = (pixelWidth - margin * 2) / columns;
  const line = pixelHeight / rows;
  const offsets = [0, .022, -.016, .014, -.021, .016, -.006, .008];
  const fontSize = Math.min(line * 1.04, cell * .66);
  ctx.font = "900 " + fontSize + 'px "Arial Black", Arial, sans-serif';
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#0c0b0d";
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineWidth = fontSize * .0375;

  const metrics = ctx.measureText("ORBIT");
  const wordWidth = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
  const stretch = cell * .937 / wordWidth;
  const baseline = (line + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2;

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const left = margin + cell * (column + offsets[row]) + (cell - wordWidth * stretch) / 2;
      ctx.save();
      ctx.translate(left + metrics.actualBoundingBoxLeft * stretch, line * row + baseline);
      ctx.scale(stretch, 1);
      ctx.strokeText("ORBIT", 0, 0);
      ctx.fillText("ORBIT", 0, 0);
      ctx.restore();
    }
  }
  canvas.dataset.painted = String(rows);
  return grid;
}

export function drawPaperFrame(canvas, poster, grid, rowOffset) {
  const { width, height } = poster;
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;

  ctx.drawImage(poster, 0, 0);
  const shift = (rowOffset % grid.rows) * height / grid.rows;
  if (!shift) return;

  const edges = [0, Math.round(width * grid.left), Math.round(width * grid.right), width];
  for (let column = 0; column < edges.length - 1; column += 1) {
    const left = edges[column];
    const columnWidth = edges[column + 1] - left;
    const direction = column === 1 ? 1 : -1;
    const offset = direction * shift;
    ctx.drawImage(poster, left, 0, columnWidth, height, left, offset, columnWidth, height);
    ctx.drawImage(poster, left, 0, columnWidth, height, left, offset - direction * height, columnWidth, height);
  }
}

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

export function createBurnRenderer(canvas, paper) {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  });
  if (!gl || gl.isContextLost()) return null;

  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  const triangle = gl.createBuffer();
  const poster = gl.createTexture();

  function dispose() {
    gl.deleteProgram(program);
    gl.deleteBuffer(triangle);
    gl.deleteTexture(poster);
  }

  if (program && vertex && fragment) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!program || !triangle || !poster || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, triangle);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, poster);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(program, "uPaper"), 0);

  const aspect = gl.getUniformLocation(program, "uAspect");
  const progress = gl.getUniformLocation(program, "uProgress");
  const time = gl.getUniformLocation(program, "uTime");
  const paperGrid = gl.getUniformLocation(program, "uPaperGrid");
  const paperShift = gl.getUniformLocation(program, "uPaperShift");
  let uploadedWidth = 0;
  let uploadedHeight = 0;
  let uploadedRows = 0;

  return {
    resize(width, height, grid) {
      if (uploadedWidth !== paper.width || uploadedHeight !== paper.height || uploadedRows !== grid.rows) {
        uploadedWidth = canvas.width = paper.width;
        uploadedHeight = canvas.height = paper.height;
        uploadedRows = grid.rows;
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paper);
      }
      const shortSide = Math.min(width, height);
      gl.uniform2f(aspect, width / shortSide, height / shortSide);
      gl.uniform3f(paperGrid, grid.left, grid.right, 1 / grid.rows);
    },
    draw(amount, seconds, rowOffset) {
      gl.uniform1f(progress, amount);
      gl.uniform1f(time, seconds);
      gl.uniform1f(paperShift, rowOffset);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose,
  };
}
