import * as THREE from "three";

const {
  System,
  ParticleSystem,
  Alpha, //
  Body,
  Color,
  CrossZone,
  Emitter,
  Force,
  Life,
  Mass,
  RadialVelocity,
  Radius,
  Rate,
  Scale,
  Span,
  Vector3D,
  SphereZone,
  Position,
  Gravity,
  RandomDrift,
  ease,
  SpriteRenderer,
} = window.Nebula;

import { TrackballControls } from "three/addons/controls/TrackballControls.js";

let trackball;
// let backFilter;
let canvasFrame;
let _nebula;
const box_l = 200;
const duration = 200;

//////////////////////////////////////////////
// common
//////////////////////////////////////////////

window.addEventListener("resize", function () {
  resize();
});

function resize() {
  var w = document.documentElement.clientWidth;
  var h = document.documentElement.clientHeight;

  //   backFilter.style.height = h;

  canvasFrame.style.width = w;
  canvasFrame.style.height = h;
  canvasFrame.style.left = 0;
  canvasFrame.style.top = 0;

  _camera.aspect = w / h;
  _renderer.setSize(w, h);
  _renderer.setPixelRatio(window.devicePixelRatio);
  _renderer.setSize(w, h);
  _camera.updateProjectionMatrix();
}

let sec_initLight;

function initLight(scene) {
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0, 0);

  directionalLight.position.set(50, 20, 100);
  directionalLight.castShadow = true;

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);

  scene.add(ambientLight);

  scene.add(directionalLight);

  const helper = new THREE.DirectionalLightHelper(directionalLight);
  // scene.add(helper);

  const pointLight = new THREE.PointLight(0xffffff, 1, 100);
  pointLight.position.set(-20, -60, 70);
  scene.add(pointLight);

  const sphereSize = 10;
  const pointLightHelper = new THREE.PointLightHelper(pointLight, sphereSize);
  // scene.add(pointLightHelper);

  const pointLight2 = new THREE.PointLight(0x0000ff, 0.5, 1000);
  pointLight2.position.set(20, 60, -70);
  scene.add(pointLight2);

  const pointLightHelper2 = new THREE.PointLightHelper(pointLight2, sphereSize);
  // scene.add(pointLightHelper2);

  const pointLight3 = new THREE.PointLight(0xff00ff, 0.3, 100);
  pointLight3.position.set(20, -100, -50);
  scene.add(pointLight3);

  const pointLightHelper3 = new THREE.PointLightHelper(pointLight3, sphereSize);
  // scene.add(pointLightHelper3);
}

/////////////////////////////////////////////////////////////////
// animate
/////////////////////////////////////////////////////////////////
let sec_animate;

const rSpeed = 0.005;
function animate() {
  requestAnimationFrame(() => animate());

  if (trackball) {
    trackball.update();
  }

  _scene.rotation.x += rSpeed;
  _scene.rotation.z += rSpeed;

  if (_nebula) _nebula.update();

  _renderer.render(_scene, _camera);
}

/////////////////////////////////////////////////////////////////
// initSystem
/////////////////////////////////////////////////////////////////
let sec_initSystem;

let _scene;
let _camera;
let _renderer;
let _spheres = [];

const interval = 200;
const explosion = () => {
  for (let i = 0; i < _spheres.length; i++) {
    const s = _spheres[i];
    const pos = s.position;
    setTimeout(function () {
      fire(pos, s);
    }, interval * i);
  }
};

const fire = (pos, sphere) => {
  const e = createEmitter();
  e.totalEmitTimes = 1.0;

  //   e.setTotalEmitTimes(1.1);
  e.position = pos;
  _nebula.addEmitter(e);

  _scene.remove(sphere);
  sphere.material.dispose();
  sphere.geometry.dispose();
};

// 非同期で読み込み
(async () => {
  // ここで作成する
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100000);
  const renderer = new THREE.WebGLRenderer();

  _scene = scene;
  _camera = camera;
  _renderer = renderer;

  canvasFrame = _renderer.domElement;
  //   backFilter = document.getElementById('back-filter');

  document.body.appendChild(canvasFrame); // 🌟🌟🌟🌟🌟

  _camera.position.x = 350;
  _camera.position.y = 500;
  _camera.position.z = 700;

  resize();

  initLight(_scene);

  const count = 70;
  const Len = 800;
  const radius = 20;
  for (let i = 0; i < count; i++) {
    const a = 5;
    // const geo = new THREE.BoxGeometry(box_l, box_l, box_l);
    const geo = new THREE.SphereGeometry(radius, 10, 10);
    const material = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.1,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      visible: true,
    });
    const boxObject = new THREE.Mesh(geo, material);
    const x = Math.random() * Len - Len / 2;
    const y = Math.random() * Len - Len / 2;
    const z = Math.random() * Len - Len / 2;
    boxObject.position.set(x, y, z);

    scene.add(boxObject);
    _spheres.push(boxObject);
  }

  initTrackball();
  initObject(_scene);

  // 非同期関数の呼び出しでないとうまくいかない！
  //   const system = await System(THREE, { scene, camera, renderer });

  const system = new System();
  system.addRenderer(new SpriteRenderer(_scene, THREE));

  _nebula = system;

  animate();

  explosion();
})();

//////////////////////////////////////////////
// Emitter sub
//////////////////////////////////////////////
let sec_Emitter_sub;

const createEmitter = () => {
  const emitter = new Emitter();

  // desktopアプリのjsonでEmitterは生成できない！！
  const str0 = "#" + Math.random().toString(16).slice(-6);
  const str1 = "#" + Math.random().toString(16).slice(-6);
  const str2 = "#" + Math.random().toString(16).slice(-6);

  return emitter
    .setRate(
      new Rate(
        new Span(10, 50), //
        new Span(0.05, 0.1)
      )
    )
    .setInitializers([
      new Body(createSprite()), //
      new Mass(1),
      new Life(0.5, 2),
      new Position(new SphereZone(20)),
      new RadialVelocity(new Span(500, 1600), new Vector3D(0, 0, 0), 100),
    ])
    .setBehaviours([
      new RandomDrift(100, 100, 100, 0.05), //
      new Scale(new Span(1, 3.5), 0),
      // new Scale(new Span(1, 2), 0),
      // new Gravity(6),
      new Color(str0, [str1, str2], Infinity, ease.easeOutSine),
    ])
    .emit();
};

const createSprite = () => {
  var map = new THREE.TextureLoader().load("../../src/img/dot.png");
  var material = new THREE.SpriteMaterial({
    map: map,
    color: 0xff0000,
    blending: THREE.AdditiveBlending,
    fog: true,
  });
  return new THREE.Sprite(material);
};

function initObject(scene) {
  const axes = new THREE.AxesHelper(200);
  axes.position.set(0, 0, 0);
  // scene.add(axes);
}

function initTrackball() {
  // const canvasFrame = document.getElementById('canvas-frame');
  const _body = document.body;
  trackball = new TrackballControls(_camera, document.body);
  //トラックボール動作範囲のサイズとオフセットの設定
  trackball.screen.width = _body.clientWidth; //横幅
  trackball.screen.height = _body.clientHeight; //縦幅
  trackball.screen.offsetLeft = _body.getBoundingClientRect().left; //左オフセット
  trackball.screen.offsetTop = _body.getBoundingClientRect().top; //右オフセット

  //トラックボールの回転無効化と回転速度の設定np
  trackball.noRotate = false;
  trackball.rotateSpeed = 20.0;

  //トラックボールの拡大無効化と拡大速度の設定
  trackball.noZoom = false;
  trackball.zoomSpeed = 4.0;

  //トラックボールのカメラ中心移動の無効化と中心速度の設定
  trackball.noPan = true;
  trackball.panSpeed = 1.0;
  trackball.target = new THREE.Vector3(0, 0, 0);

  //トラックボールのスタティックムーブの有効化
  // trackball.staticMoving = false;
  //トラックボールのダイナミックムーブ時の減衰定数
  trackball.dynamicDampingFactor = 0.2;

  trackball.minDistance = 5; // 250
  trackball.maxDistance = 1500; // 1200
}

//////////////////////////////////////////////
// misc
//////////////////////////////////////////////
let sec_misc;

const setStats = () => {
  // Stats.js の初期化
  stats = new Stats();
  stats.showPanel(0); // 0: FPS, 1: ms (フレームごとの描画時間)
  document.body.appendChild(stats.dom);
  stats.dom.style.zIndex = 100000;

  // タップ/クリックイベントでパネルを切り替える  　！trackballのため、効かない！
  stats.dom.addEventListener("click", () => {
    var currentPanel = stats.getMode();
    var nextPanel = (currentPanel + 1) % 3; // 0, 1, 2 のパネルをループ
    stats.showPanel(nextPanel);
  });
};
