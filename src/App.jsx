import { useEffect } from 'react';
import * as THREE from 'three';
import "./App.css";
import Experience from "./Experience/Experience";
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

function App() {
    useEffect(() => {
        const canvas = document.querySelector("#experience-canvas");
        if (!canvas) return;

        const sizes = {
            height: window.innerHeight,
            width: window.innerWidth
        };

        // Loaders
        const textureLoader = new THREE.TextureLoader();

        // Model Loader
        const dracoLoader = new DRACOLoader();
        dracoLoader.setDecoderPath('/draco/');

        const loader = new GLTFLoader();
        loader.setDRACOLoader(dracoLoader);

        const environmentMap = new THREE.CubeTextureLoader()
            .setPath("/textures/skybox/")
            .load([
                "px.webp",
                "py.webp",
                "pz.webp",
                "nx.webp",
                "ny.webp",
                "nz.webp",
            ]);

        const textureMap = {
            First: {
                day: "/textures/room/day/first_texture_set_day.webp",
                night: "/textures/room/night/first_texture_set_night.webp",
            },
            Second: {
                day: "/textures/room/day/second_texture_set_day.webp",
                night: "/textures/room/night/second_texture_set_night.webp",
            },
            Third: {
                day: "/textures/room/day/third_texture_set_day.webp",
                night: "/textures/room/night/third_texture_set_night.webp",
            },
            Fourth: {
                day: "/textures/room/day/fourth_texture_set_day.webp",
                night: "/textures/room/night/fourth_texture_set_night.webp",
            },
        };

        const loadedTextures = {
            day: {
            },
            night: {
            },
        };

        Object.entries(textureMap).forEach(([key, paths]) => {
            const dayTexture = textureLoader.load(paths.day);
            dayTexture.flipY = false;
            dayTexture.colorSpace = THREE.SRGBColorSpace;
            loadedTextures.day[key] = dayTexture;

            const nightTexture = textureLoader.load(paths.night);
            nightTexture.flipY = false;
            nightTexture.colorSpace = THREE.SRGBColorSpace;
            loadedTextures.night[key] = nightTexture;
        });

        const glassMaterial = new THREE.MeshPhysicalMaterial({
            transmission: 1,
            opacity: 1,
            metalness: 0,
            roughness: 0,
            thickness: 0.01,
            ior: 1.5,
            specularIntensity: 1,
            envMap: environmentMap,
            envMapIntensity: 1,
            depthWrite: false,
        });

        const whiteMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
        });

        const videoElement = document.createElement("video");
        videoElement.src = "/textures/video/Screen.mp4";
        videoElement.loop = true;
        videoElement.muted = true;
        videoElement.autoplay = true;
        videoElement.play();

        const videoTexture = new THREE.VideoTexture(videoElement);
        videoTexture.colorSpace = THREE.SRGBColorSpace;
        videoTexture.flipY = false;

        loader.load(
            "/models/Room_Portfolio.glb",
            (glb) => {
                // console.log(glb);
                glb.scene.traverse((child) => {
                    if (child.isMesh) {
                        if (child.name.includes("Water")) {
                            child.material = new THREE.MeshBasicMaterial({
                                color: 0x558bc8,
                                transparent: true,
                                opacity: 0.66,
                                depthWrite: false,
                            });
                        }

                        else if (child.name.includes("Glass")) {
                            child.material = glassMaterial;
                        } else if (child.name.includes("Bubble")) {
                            child.material = whiteMaterial;
                        } else if (child.name.includes("Screen")) {
                            child.material = new THREE.MeshBasicMaterial({
                                map: videoTexture,
                            });
                        } else {
                            Object.keys(textureMap).forEach(key => {
                                if (child.name.includes(key)) {
                                    const material = new THREE.MeshBasicMaterial({
                                        map: loadedTextures.day[key],
                                    });

                                    child.material = material;

                                    if (child.material.map) {
                                        child.material.map.minFilter = THREE.LinearFilter;
                                    }
                                }
                            });

                        }

                    }
                });
                scene.add(glb.scene);
            });

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(
            45, sizes.width / sizes.height, 0.1, 1000
        );

        const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
        renderer.setSize(sizes.width, sizes.height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshBasicMaterial({ color: 0x00ff00 });
        const cube = new THREE.Mesh(geometry, material);
        scene.add(cube);

        camera.position.set(17.49173098423395, 9.108969527553887, 17.850992894238058);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.update();
        controls.target.set(
            0.4624746759408973,
            1.9719940043010387,
            -0.8300979125494505
        );

        // Event Listeners

        window.addEventListener("resize", () => {
            sizes.width = window.innerWidth;
            sizes.height = window.innerHeight;

            // Update renderer
            renderer.setSize(sizes.width, sizes.height);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

            // update Camera 
            camera.aspect = sizes.width / sizes.height;
            camera.updateProjectionMatrix();
        });

        let reqId;
        const render = (time) => {
            controls.update();

            // console.log(camera.position);
            // console.log('-----------------------------------------');
            // console.log(controls.target);

            cube.rotation.x = time / 2000;
            cube.rotation.y = time / 1000;

            renderer.render(scene, camera);

            reqId = window.requestAnimationFrame(render);
        };
        reqId = window.requestAnimationFrame(render);

        return () => {
            window.cancelAnimationFrame(reqId);
            renderer.dispose();
            geometry.dispose();
            material.dispose();
        };
    }, []);

    return (
        <>
            <Experience />
        </>
    );
}

export default App;