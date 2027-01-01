import * as T from 'three';

/** 描く準備。空、太陽、地面の影とカメラを置く。grand は、風景の写真に重ねるとき */
export function createStage(canvas: HTMLCanvasElement, small: boolean, grand: boolean) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 0.98;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFShadowMap;
  gl.shadowMap.autoUpdate = false;
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(grand ? 30 : 26, 1, 5, 120);
  // 金属とガラスに映る、明るい空
  const sky = new T.Scene(),
    dome = new T.Mesh(
      new T.SphereGeometry(10, 32, 16),
      new T.ShaderMaterial({
        side: T.BackSide,
        vertexShader:
          'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec3 p;void main(){vec3 d=normalize(p);float h=d.y;vec3 c=mix(vec3(.95,.93,.9),vec3(.60,.77,.95),smoothstep(-.05,.7,h));c=mix(vec3(.72,.70,.66),c,smoothstep(-.12,.03,h));c+=vec3(1.2,1.1,.9)*pow(max(dot(d,normalize(vec3(-.5,.62,.6))),0.),24.);gl_FragColor=vec4(c,1.);}',
      }),
    );
  sky.add(dome);
  const pm = new T.PMREMGenerator(gl);
  scene.environment = pm.fromScene(sky, 0.02).texture;
  scene.environmentIntensity = 0.5;
  pm.dispose();
  dome.geometry.dispose();
  dome.material.dispose();
  const sun = new T.DirectionalLight(0xffeed6, 3.3);
  sun.position.set(-9, 17, 13);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1536 : 2560);
  sun.shadow.radius = 3.2;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.025;
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -10, near: 4, far: 42 });
  if (grand) {
    sun.color.set(0xffdfb0);
    sun.intensity = 3.9;
    sun.position.set(-14, 17, 11);
    sun.shadow.mapSize.setScalar(small ? 2048 : 3072);
    scene.environmentIntensity = 0.44;
    Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 17, bottom: -17, near: 1, far: 60 });
  }
  scene.add(sun, new T.HemisphereLight(0xeaf3ff, 0xcbb9a2, 0.38));

  // 地面に落ちる影だけを受ける板
  const floor = new T.Mesh(
    new T.PlaneGeometry(90, 90),
    new T.ShadowMaterial({ opacity: grand ? 0.42 : 0.2, color: grand ? 0x16240c : 0x3a3a48 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = grand ? 0 : -0.42;
  floor.receiveShadow = true;
  scene.add(floor);

  return { gl, scene, cam };
}
