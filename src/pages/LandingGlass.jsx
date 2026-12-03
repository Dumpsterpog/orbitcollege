import { useEffect, useId, useRef } from "react";

const displacementScale = 32;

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
  uniform sampler2D uPhoto;
  uniform vec2 uSize;
  uniform float uRadius;
  uniform vec4 uHero;
  uniform vec4 uPhotoBounds;
  uniform bool uLight;
  uniform float uMapScale;

  vec3 samplePhoto(vec2 p) {
    vec2 uv = (p - uPhotoBounds.xy) / uPhotoBounds.zw;
    // The hero's centered, contained image sits on a black field.
    vec2 inside = step(vec2(0.), uv) * step(uv, vec2(1.));
    return texture2D(uPhoto, uv).rgb * inside.x * inside.y;
  }

  void main() {
    vec2 p = vUV * uSize;
    float radius = min(uRadius, min(uSize.x, uSize.y) * .5);
    vec2 q = p - uSize * .5;
    vec2 inset = uSize * .5 - radius;
    vec2 nearest = clamp(q, -inset, inset);
    vec2 radial = q - nearest;
    float lengthFromAxis = length(radial);
    vec2 normal = radial / max(lengthFromAxis, .01);
    float depth = radius - lengthFromAxis;
    float coverage = smoothstep(0., 1., depth);
    float bevel = 1. - smoothstep(1., 18., depth);

    // A curved bevel bends the light most strongly at the edge.
    vec2 offset = -normal * (bevel * (7. + 5. * bevel));
    if (uMapScale > 0.) {
      // SVG's displacement filter reads signed X/Y offsets from red and green.
      gl_FragColor = vec4(.5 + offset / uMapScale, .5, 1.);
      return;
    }

    float facing = dot(normal, vec2(-.57, -.82));
    float shine = pow(max(facing, 0.), 3.) * .46 + pow(max(-facing, 0.), 6.) * .22;
    float highlight = (.065 + shine) * (1. - smoothstep(.4, 2.6, depth))
                    + .035 * bevel;
    vec3 rim = vec3(.93, .97, 1.);

    if (uLight) {
      // Pale scattering through the face, with a shadow just inside the bevel.
      float haze = .26 + .06 * (1. - vUV.y);
      float innerShadow = smoothstep(1., 5., depth) * (1. - smoothstep(5., 12., depth));
      float shadow = innerShadow * (.025 + .11 * max(-facing, 0.));
      vec3 tint = vec3(.98, .99, 1.) * haze * (1. - shadow);
      tint += vec3(.30, .36, .44) * shadow;
      float alpha = haze + shadow * (1. - haze);
      gl_FragColor = vec4(mix(tint, vec3(1.), highlight), mix(alpha, 1., highlight)) * coverage;
      return;
    }

    vec2 bent = p + offset - q * .012;
    vec2 frost = vec2(3.8, 2.3);
    vec3 photo = samplePhoto(bent) * .36;
    photo += (samplePhoto(bent + frost) + samplePhoto(bent - frost)
           +  samplePhoto(bent + vec2(-frost.x, frost.y))
           +  samplePhoto(bent + vec2(frost.x, -frost.y))) * .16;

    float luma = dot(photo, vec3(.2126, .7152, .0722));
    photo *= min(.93, .40 / max(luma, .01));
    photo += vec3(.026, .030, .036);

    vec2 inHero = step(uHero.xy, p) * step(p, uHero.zw);
    float photoAlpha = inHero.x * inHero.y * .90;
    float alpha = highlight + photoAlpha * (1. - highlight);
    vec3 color = rim * highlight + photo * photoAlpha * (1. - highlight);
    gl_FragColor = vec4(color, alpha) * coverage;
  }
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function createRenderer(gl) {
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  const texture = gl.createTexture();
  const dispose = () => {
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
    gl.deleteTexture(texture);
  };

  if (program && vertex && fragment) {
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
  }
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!program || !buffer || !texture || !gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));

  return {
    size: gl.getUniformLocation(program, "uSize"),
    radius: gl.getUniformLocation(program, "uRadius"),
    hero: gl.getUniformLocation(program, "uHero"),
    photoBounds: gl.getUniformLocation(program, "uPhotoBounds"),
    light: gl.getUniformLocation(program, "uLight"),
    mapScale: gl.getUniformLocation(program, "uMapScale"),
    dispose,
  };
}

export default function LandingGlass({ heroImageRef, headerRef }) {
  const canvasRef = useRef(null);
  const mapRef = useRef(null);
  const filterId = useId();

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = heroImageRef.current;
    const header = headerRef.current;
    const nav = canvas.parentElement;
    const map = mapRef.current;
    const solid = window.matchMedia("(prefers-reduced-transparency: reduce), (forced-colors: active)");
    // Parsing url() alone does not establish support for backdrop displacement.
    const supportsLiveRefraction = navigator.userAgentData?.brands.some(({ brand }) => brand === "Chromium")
      && CSS.supports("backdrop-filter", 'url("#lens")');
    let gl;
    let renderer;
    let frame = 0;
    let moving = false;
    let uploaded = false;
    let attemptedSource;
    let mapGeometry = "";
    let mapTimer = 0;
    let mapDirty = false;

    function updateMap(width, height, radius, navWidth, navHeight) {
      const geometry = [width, height, radius, navWidth, navHeight].join(":");
      if (geometry !== mapGeometry) {
        mapGeometry = geometry;
        mapDirty = false;
        delete nav.dataset.liveRefraction;
        clearTimeout(mapTimer);
        // Wait for menu and viewport resizes to settle before reading GPU pixels.
        mapTimer = setTimeout(() => {
          mapDirty = true;
          schedule();
        }, 120);
      }
      if (!mapDirty) return;
      mapDirty = false;

      gl.uniform1f(renderer.mapScale, displacementScale);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      try {
        map.setAttribute("width", navWidth);
        map.setAttribute("height", navHeight);
        const pixels = canvas.toDataURL();
        if (pixels === "data:,") return;
        map.setAttribute("href", pixels);
        nav.style.setProperty("--orbit-live-refraction", `url("#${filterId}")`);
        nav.dataset.liveRefraction = "";
      } catch {
        // The frosted backdrop remains active if the browser blocks canvas readback.
      } finally {
        gl.uniform1f(renderer.mapScale, 0);
      }
    }

    function draw() {
      frame = 0;
      if (!renderer || document.hidden) return;
      if (moving) schedule();

      const { left, top, width, height, bottom } = canvas.getBoundingClientRect();
      if (bottom <= 0 || !width || !height) return;

      if (image.complete && image.naturalWidth && image.currentSrc !== attemptedSource) {
        attemptedSource = image.currentSrc;
        try {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
          uploaded = gl.getError() === gl.NO_ERROR;
        } catch {
          uploaded = false;
        }
      }

      const scale = Math.min(window.devicePixelRatio || 1, 1.5);
      const pixelWidth = Math.round(width * scale);
      const pixelHeight = Math.round(height * scale);
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(renderer.size, width, height);
      const navStyle = getComputedStyle(nav);
      const radius = parseFloat(navStyle.borderTopLeftRadius) - parseFloat(navStyle.borderTopWidth);
      gl.uniform1f(renderer.radius, Math.max(0, radius));
      const light = !nav.hasAttribute("data-glass");
      gl.uniform1i(renderer.light, Number(light));
      if (light && supportsLiveRefraction) {
        const navBounds = nav.getBoundingClientRect();
        updateMap(width, height, radius, navBounds.width, navBounds.height);
      }

      const hero = image.getBoundingClientRect();
      if (uploaded && top < hero.bottom && bottom > hero.top) {
        // Match the hero's CSS object-fit: contain and centered object-position.
        const fit = Math.min(hero.width / image.naturalWidth, hero.height / image.naturalHeight);
        const photoWidth = image.naturalWidth * fit;
        const photoHeight = image.naturalHeight * fit;
        gl.uniform4f(renderer.hero, hero.left - left, hero.top - top, hero.right - left, hero.bottom - top);
        gl.uniform4f(renderer.photoBounds, hero.left - left + (hero.width - photoWidth) / 2,
          hero.top - top + (hero.height - photoHeight) / 2, photoWidth, photoHeight);
      } else {
        gl.uniform4f(renderer.hero, -2, -2, -1, -1);
        gl.uniform4f(renderer.photoBounds, 0, 0, 1, 1);
      }

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      canvas.dataset.renderer = "webgl";
    }

    function schedule() {
      if (renderer && !frame && !document.hidden) frame = requestAnimationFrame(draw);
    }

    function stop() {
      cancelAnimationFrame(frame);
      clearTimeout(mapTimer);
      frame = 0;
      mapGeometry = "";
      mapDirty = false;
      renderer?.dispose();
      renderer = null;
      uploaded = false;
      attemptedSource = undefined;
      delete canvas.dataset.renderer;
      delete nav.dataset.liveRefraction;
      nav.style.removeProperty("--orbit-live-refraction");
      map.removeAttribute("href");
    }

    function start() {
      if (solid.matches || renderer) return;
      gl = canvas.getContext("webgl", {
        antialias: false, depth: false, stencil: false, powerPreference: "low-power",
      });
      if (!gl || gl.isContextLost()) return;
      renderer = createRenderer(gl);
      schedule();
    }

    function onContextLost(event) {
      event.preventDefault();
      stop();
    }

    function onPreferenceChange() {
      if (solid.matches) stop();
      else start();
    }

    function onTransition(event) {
      if (event.target !== header || event.propertyName !== "transform") return;
      moving = event.type === "transitionrun";
      schedule();
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(canvas);
    observer.observe(image);
    const listeners = [
      [window, "scroll", schedule], [window, "resize", schedule],
      [document, "visibilitychange", schedule], [image, "load", schedule],
      [header, "transitionrun", onTransition], [header, "transitionend", onTransition],
      [header, "transitioncancel", onTransition], [solid, "change", onPreferenceChange],
      [canvas, "webglcontextlost", onContextLost], [canvas, "webglcontextrestored", start],
    ];
    for (const [target, event, callback] of listeners) {
      target.addEventListener(event, callback, { passive: event === "scroll" });
    }
    start();

    return () => {
      stop();
      observer.disconnect();
      for (const [target, event, callback] of listeners) target.removeEventListener(event, callback);
    };
  }, [filterId, headerRef, heroImageRef]);

  return (
    <>
      <canvas ref={canvasRef} className="orbit-nav-lens" aria-hidden="true" />
      <svg className="orbit-nav-filter" width="0" height="0" aria-hidden="true">
        <filter id={filterId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feImage ref={mapRef} x="0" y="0" preserveAspectRatio="none" result="lensMap" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" edgeMode="duplicate" result="frost" />
          <feDisplacementMap in="frost" in2="lensMap" scale={displacementScale} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </>
  );
}
