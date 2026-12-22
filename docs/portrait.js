// Portrait coordinates in a 400 × 200 reference frame. Each pose has its own
// head and ribcage volumes, muzzle, eye centres, and two root-to-tip bones.
const Portrait = (() => {
  const poses = {
    evening: [
      [
        [181, 78, 50, 37],
        [151, 136, 74, 49],
        [207, 84],
        [185, 78, 8, 211, 72, 4],
        [126, 154, 43, 118, 39],
        [165, 93, 125, 42, 24],
      ],
      [
        [209, 82, 59, 45],
        [184, 146, 61, 38],
        [238, 98],
        [207, 89, 11, 246, 73, 9],
        [166, 140, 77, 83, 53],
        [186, 70, 149, 39, 21],
      ],
      [
        [232, 63, 48, 44],
        [246, 128, 57, 54],
        [249, 79],
        [228, 69, 7, 255, 60, 6],
        [213, 150, 99, 57, 69],
        [261, 142, 323, 52, 50],
      ],
    ],
    dragon: [
      [
        [194, 75, 53, 38],
        [162, 123, 70, 33],
        [222, 82],
        [199, 70, 9],
        [123, 128, 62, 76, 27],
        [208, 131, 251, 96, 18],
      ],
      [
        [245, 62, 48, 40],
        [215, 131, 57, 46],
        [265, 74],
        [236, 62, 10, 271, 50, 6],
        [124, 109, 64, 98, 37],
        [218, 66, 159, 66, 28],
      ],
      [
        [274, 61, 47, 26],
        [262, 125, 43, 55],
        [296, 74],
        [269, 57, 6],
        [148, 118, 58, 77, 44],
        [236, 55, 144, 34, 35],
      ],
    ],
    deer: [
      [
        [181, 76, 40, 36],
        [150, 137, 78, 38],
        [203, 82],
        [182, 67, 7, 207, 63, 3],
        [162, 84, 116, 69, 19],
        [108, 133, 79, 100, 18],
      ],
      [
        [237, 65, 45, 38],
        [198, 126, 58, 40],
        [253, 79],
        [225, 71, 10, 261, 59, 8],
        [220, 68, 170, 52, 21],
        [177, 121, 152, 82, 20],
      ],
      [
        [277, 43, 33, 22],
        [243, 110, 59, 39],
        [299, 35],
        [280, 34, 4],
        [265, 41, 169, 23, 30],
        [209, 112, 86, 135, 36],
      ],
    ],
    phoenix: [
      [
        [194, 73, 55, 36],
        [195, 129, 52, 35],
        [196, 83],
        [175, 75, 8, 213, 71, 7],
        [218, 137, 313, 139, 35],
        [154, 105, 126, 141, 20],
      ],
      [
        [206, 60, 46, 44],
        [206, 110, 47, 35],
        [231, 70],
        [206, 64, 10, 241, 53, 7],
        [180, 108, 74, 29, 42],
        [228, 110, 299, 66, 31],
      ],
      [
        [245, 36, 35, 23],
        [217, 92, 48, 42],
        [264, 27],
        [248, 27, 4],
        [194, 96, 55, 25, 48],
        [243, 93, 362, 19, 52],
      ],
    ],
    tiger: [
      [
        [199, 68, 79, 65],
        [187, 140, 96, 50],
        [220, 90],
        [183, 69, 12, 233, 56, 10],
        [113, 148, 91, 74, 21],
        [165, 128, 180, 180, 34],
      ],
      [
        [249, 73, 79, 58],
        [197, 114, 93, 56],
        [273, 97],
        [241, 74, 12, 287, 61, 11],
        [162, 85, 103, 45, 24],
        [189, 111, 227, 172, 36],
      ],
      [
        [252, 57, 50, 44],
        [212, 111, 76, 49],
        [263, 65],
        [243, 43, 6, 269, 38, 6],
        [191, 103, 58, 29, 41],
        [262, 94, 350, 27, 42],
      ],
    ],
    rabbit: [
      [
        [202, 71, 65, 52],
        [201, 151, 70, 45],
        [217, 87],
        [183, 66, 10, 232, 53, 9],
        [155, 55, 105, 135, 23],
        [244, 61, 276, 124, 22],
      ],
      [
        [218, 79, 57, 47],
        [211, 147, 78, 45],
        [232, 93],
        [197, 78, 12, 247, 59, 9],
        [165, 51, 101, 120, 23],
        [214, 33, 253, 10, 18],
      ],
      [
        [221, 67, 50, 41],
        [226, 136, 55, 48],
        [224, 70],
        [203, 61, 8, 241, 57, 7],
        [192, 43, 151, 8, 20],
        [243, 40, 273, 8, 20],
      ],
    ],
    turtle: [
      [
        [233, 55, 60, 56],
        [168, 91, 79, 55],
        [247, 76],
        [209, 59, 13, 269, 42, 10],
        [188, 107, 126, 169, 31],
        [246, 105, 320, 121, 23],
      ],
      [
        [266, 66, 49, 47],
        [190, 100, 82, 51],
        [287, 80],
        [251, 69, 13, 303, 51, 8],
        [214, 121, 151, 177, 28],
        [259, 119, 292, 143, 21],
      ],
      [
        [313, 47, 54, 37],
        [231, 104, 90, 55],
        [345, 52],
        [306, 49, 10],
        [217, 117, 161, 184, 37],
        [294, 108, 327, 137, 24],
      ],
    ],
    lion: [
      [
        [204, 71, 83, 65],
        [185, 138, 91, 43],
        [230, 95],
        [198, 75, 12, 251, 62, 9],
        [135, 126, 83, 89, 27],
        [160, 132, 184, 177, 24],
      ],
      [
        [218, 78, 81, 64],
        [176, 128, 88, 40],
        [248, 98],
        [214, 84, 12, 265, 66, 10],
        [121, 119, 78, 54, 29],
        [231, 118, 295, 125, 25],
      ],
      [
        [281, 43, 66, 41],
        [223, 108, 72, 56],
        [304, 54],
        [279, 42, 9, 314, 32, 5],
        [177, 88, 83, 93, 37],
        [257, 97, 286, 153, 25],
      ],
    ],
  };
  // Back-project the reference pose onto rounded volumes, rotate joints in
  // camera space and project again. Static scenery stays on the far plane.
  const vertex = `
attribute vec2 uv;
varying vec2 tex;
uniform vec4 head,chest,eye1,eye2,bone1,bone2,pose,move,flex;
uniform vec3 mouth,limbs;
float volume(vec2 p,vec4 b){
 float d=length((p-b.xy)/b.zw);
 return 1.-smoothstep(.56,1.26,d);
}
float bone(vec2 p,vec4 b,float r){
 vec2 axis=b.zw-b.xy;
 float f=clamp(dot(p-b.xy,axis)/dot(axis,axis),0.,1.);
 return (1.-smoothstep(.48,1.46,length(p-b.xy-f*axis)/r))*smoothstep(.0,.53,f);
}
vec3 turn(vec3 p,vec3 a){
 float x=cos(a.x),y=cos(a.y),z=cos(a.z);
 p.yz=mat2(x,sin(a.x),-sin(a.x),x)*p.yz;
 p.xz=mat2(y,sin(a.y),-sin(a.y),y)*p.xz;
 p.xy=mat2(z,sin(a.z),-sin(a.z),z)*p.xy;
 return p;
}
vec3 joint(vec3 p,vec2 pivot,vec3 a){
 vec3 q=vec3(pivot,0.);
 return turn(p-q,a)-(p-q);
}
void main(){
 tex=uv;
 vec2 p=uv*vec2(400.,200.);
 float h=volume(p,head),b=volume(p,chest);
 float l=bone(p,bone1,limbs.x),r=bone(p,bone2,limbs.y);
 float body=max(h,max(b,max(l,r)));
 float edge=smoothstep(0.,24.,min(min(p.x,400.-p.x),min(p.y,200.-p.y)));
 vec2 hd=(p-head.xy)/head.zw;
 float depth=limbs.z*sqrt(max(0.,1.-dot(hd,hd)))*h+14.*b;
 vec3 q=vec3(p,depth);
 vec3 d=joint(q,vec2(head.x,head.y+head.w*.57),pose.xyz)*h;
 d+=joint(q,bone1.xy,vec3(flex.x,0.,flex.y))*l*(1.-h);
 d+=joint(q,bone2.xy,vec3(flex.z,0.,flex.w))*r*(1.-h);
 d.y-=b*(1.-h)*move.w;
 d.xy+=move.xy*body;
 d.z+=move.z*body;
 // Blink each eye about its own lid line; leave catchlights intact at rest.
 d.y-=pose.w*((p.y-eye1.y)*volume(p,eye1)+(p.y-eye2.y)*volume(p,eye2));
 d.y+=mouth.z*volume(p,vec4(mouth.xy,12.,8.));
 vec3 rest=vec3((p-vec2(200.,100.))*(1.-depth/620.),depth);
 vec3 world=rest+edge*d;
 float distanceScale=1.-world.z/620.;
 gl_Position=vec4(world.xy/vec2(200.,-100.),-world.z/620.,distanceScale);
}`;
  const fragment = `precision mediump float;
varying vec2 tex;
uniform sampler2D art;
void main(){gl_FragColor=texture2D(art,tex);}`;
  function create(canvas) {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [kind, src] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const sh = gl.createShader(kind);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program, sh);
      gl.deleteShader(sh);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const cols = 160,
      rows = 80,
      verts = [],
      indices = [];
    for (let y = 0; y <= rows; y++)
      for (let x = 0; x <= cols; x++) {
        verts.push(x / cols, y / rows);
        const i = y * (cols + 1) + x,
          j = i + cols + 1;
        if (x < cols && y < rows) indices.push(i, i + 1, j, j, i + 1, j + 1);
      }
    const buffers = [gl.createBuffer(), gl.createBuffer()];
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, "uv");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW,
    );
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.DEPTH_TEST);
    const uni = {};
    for (const key of "head chest eye1 eye2 bone1 bone2 pose move flex mouth limbs".split(
      " ",
    ))
      uni[key] = gl.getUniformLocation(program, key);
    const set = (key, values) => gl.uniform4f(uni[key], ...values);
    const textures = new Map();
    function art(img) {
      if (!textures.has(img)) {
        const texture = gl.createTexture();
        textures.set(img, texture);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
          gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          img,
        );
      } else gl.bindTexture(gl.TEXTURE_2D, textures.get(img));
    }
    function draw(img, id, stage, t, action, age) {
      const [head, chest, mouth, eyes, left, right] = poses[id][stage - 1];
      const { sin, cos, PI } = Math,
        u = Math.min(1, age / 1.9),
        envelope = sin(u * PI);
      const pat = action === "pat" ? envelope : 0,
        feed = action === "feed" ? envelope : 0;
      const performing = ["play", "signature", "star", "start"].includes(
        action,
      );
      const rise = action === "evolve" && age < 4 ? sin((age * PI) / 4) : 0;
      const power = performing ? envelope : rise;
      const phase = age * PI * (stage + 1),
        wave = power * sin(phase),
        breath = sin(t * 2.65),
        flutter = sin(t * 3.3);
      const [amplitude, roll, first, second] = {
        evening: [2, 0.078, 0.15, -0.085],
        dragon: [6, 0.07, 0.21, -0.19],
        deer: [4, 0.11, 0.12, -0.13],
        phoenix: [5, 0.055, 0.15, -0.15],
        tiger: [6, 0.04, 0.16, 0.12],
        rabbit: [7, 0.085, -0.16, 0.16],
        turtle: [4, 0.06, -0.2, 0.19],
        lion: [4, 0.104, 0.2, 0.14],
      }[id];
      const flap = id === "phoenix" || (id === "tiger" && stage === 3);
      const nod = feed * (0.7 + 0.3 * sin(phase * 2)) + pat * 0.72;
      const blink = Math.max(0, 1 - Math.abs((t % 3.95) - 2) * 9);
      const hop = power * (0.5 - 0.5 * cos(phase));
      const tip = wave + flutter * 0.18 + pat * 0.52;
      const eye = (x = -50, y = -50, r = 1) => [x, y, r * 1.56, r * 1.47];
      art(img);
      set("head", head);
      set("chest", chest);
      set("eye1", eye(...eyes));
      set("eye2", eye(...eyes.slice(3)));
      set("bone1", left.slice(0, 4));
      set("bone2", right.slice(0, 4));
      gl.uniform3f(uni.limbs, left[4], right[4], head[3] * 0.43);
      gl.uniform3f(uni.mouth, ...mouth, 2.4 * feed * sin(phase * 2));
      set("pose", [
        -0.024 * breath - 0.14 * nod + 0.05 * wave,
        0.035 * flutter + 0.12 * wave,
        0.015 * flutter + roll * wave + 0.076 * pat + 0.036 * feed,
        Math.max(0.65 * blink, 0.52 * pat),
      ]);
      set("move", [
        power * sin(phase * 0.5) * (id === "turtle" ? 8 : 3),
        1.45 * breath - amplitude * hop + 2 * nod,
        2 * breath + power * (id === "tiger" ? 24 : 9) + pat * 9,
        1.45 * breath,
      ]);
      set("flex", [
        flap ? tip * 0.56 : tip * 0.15,
        first * tip,
        flap ? tip * 0.56 : -tip * 0.12,
        second * (flap ? tip : tip + 0.19 * cos(t * 3)),
      ]);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    }
    return {
      draw,
      dispose() {
        for (const texture of textures.values()) gl.deleteTexture(texture);
        for (const b of buffers) gl.deleteBuffer(b);
        gl.deleteProgram(program);
      },
    };
  }
  return { create, poses };
})();
if (typeof module !== "undefined") module.exports = Portrait;
