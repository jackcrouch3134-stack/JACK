// pearo3d.js - build Pearo ONCE, reuse every load. Three.js CDN in index.html
import * as THREE from "three";
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, .1, 100); camera.position.z = 6;
const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); // best graphics
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.querySelector("#pearo3d").appendChild(renderer.domElement);

// Hologramette body: iridescent physical material, same every time
const body = new THREE.Mesh(
  new THREE.SphereGeometry(1.2, 64, 64),
  new THREE.MeshPhysicalMaterial({ transmission:.9, roughness:.05,
    iridescence:1, iridescenceIOR:1.8, clearcoat:1, color:0xbfffe8 }));
body.scale.y = 1.15; scene.add(body);

// Rainbow scarf torus, leaf, cape plane
const scarf = new THREE.Mesh(new THREE.TorusGeometry(.85,.22,32,100),
  new THREE.MeshStandardMaterial({ color:0xff44cc, emissive:0x4422ff }));
scarf.rotation.x = Math.PI/2.3; scarf.position.y = -.35; scene.add(scarf);
scene.add(new THREE.PointLight(0x88ffcc, 30), new THREE.AmbientLight(0xffffff,.6));

(function animate(t){
  requestAnimationFrame(animate);
  body.position.y = Math.sin(t*.002)*.15;      // boogie float
  body.rotation.y = Math.sin(t*.001)*.4;
  renderer.render(scene, camera);
})(0);