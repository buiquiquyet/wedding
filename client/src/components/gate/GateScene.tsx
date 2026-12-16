import { useEffect, useRef } from "react";
import * as THREE from "three";

export type GatePhase = "closed" | "opening";

interface GateSceneProps {
  opened: boolean;
  onReady?: () => void;
  onTransitionComplete?: () => void;
}

const CLOUD_VERTEX = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix *
      modelViewMatrix * vec4(position, 1.0);
  }
`;

const CLOUD_FRAGMENT = `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)),
          hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;

    for (int i = 0; i < 5; i++) {
      value += noise(p) * amplitude;
      p *= 2.0;
      amplitude *= 0.5;
    }

    return value;
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.045;

    vec2 p = uv * vec2(3.5, 2.0);
    p.x += t;
    p.y += sin(t + uv.x * 5.0) * 0.1;

    float n1 = fbm(p * 2.0);
    float n2 = fbm(p * 3.0 + vec2(-t, t));

    float cloud = n1 * 0.6 + n2 * 0.4;

    float density = smoothstep(0.28, 0.7, cloud);

    float bottom = 1.0 - smoothstep(0.05, 0.95, uv.y);

    float edges =
      smoothstep(0.0, 0.12, uv.x) *
      smoothstep(0.0, 0.12, 1.0 - uv.x);

    float alpha = density * bottom * edges * uOpacity;

    vec3 color = mix(
      vec3(0.25, 0.17, 0.15),
      vec3(0.83, 0.73, 0.65),
      density
    );

    gl_FragColor = vec4(color, alpha);
  }
`;

const INTERIOR_CLOUD_VERTEX = `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const INTERIOR_CLOUD_FRAGMENT = `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);

    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;

    for (int i = 0; i < 5; i++) {
      value += noise(p) * amplitude;
      p *= 2.0;
      amplitude *= 0.5;
    }

    return value;
  }

  void main() {
    vec2 p = vUv * vec2(3.2, 2.2);
    p.x += uTime * 0.018;
    p.y += sin(uTime * 0.12 + vUv.x * 4.0) * 0.035;

    float broad = fbm(p * 1.15);
    float detail = fbm(p * 2.5 + vec2(-uTime * 0.012, uTime * 0.008));
    float density = broad * 0.72 + detail * 0.28;

    // Rìa mềm, tránh cảm giác một tấm plane hình chữ nhật.
    float cloud = smoothstep(0.37, 0.69, density);
    float vignette = smoothstep(0.0, 0.16, vUv.x)
                   * smoothstep(0.0, 0.16, 1.0 - vUv.x)
                   * smoothstep(0.0, 0.12, vUv.y)
                   * smoothstep(0.0, 0.12, 1.0 - vUv.y);

    float alpha = cloud * vignette * uOpacity;
    vec3 color = mix(vec3(0.88, 0.91, 0.94), vec3(1.0), smoothstep(0.48, 0.78, density));

    gl_FragColor = vec4(color, alpha);
  }
`;

export default function GateScene({
  opened,
  onReady,
  onTransitionComplete,
}: GateSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const openedRef = useRef(opened);
  const completeRef = useRef(false);

  useEffect(() => {
    openedRef.current = opened;

    if (!opened) completeRef.current = false;
  }, [opened]);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;

    let disposed = false;
    let raf = 0;

    const scene = new THREE.Scene();

    const aspect = host.clientWidth / host.clientHeight;
    const viewHeight = 9;

    // PerspectiveCamera cho phép camera thực sự đi xuyên qua mặt phẳng cổng.
    // FOV được tính để khung hình ban đầu gần bằng camera orthographic cũ.
    const cameraStartZ = 20;
    const gatePlaneZ = 0;
    const initialDistance = cameraStartZ - gatePlaneZ;
    const initialFov = THREE.MathUtils.radToDeg(
      2 * Math.atan(viewHeight / 2 / initialDistance),
    );

    const camera = new THREE.PerspectiveCamera(initialFov, aspect, 0.1, 160);

    camera.position.set(0, 0, cameraStartZ);
    camera.lookAt(0, 0, gatePlaneZ);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));

    renderer.setSize(host.clientWidth, host.clientHeight);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);

    host.appendChild(renderer.domElement);

    const loader = new THREE.TextureLoader();

    const loadTexture = async (path: string) => {
      const texture = await loader.loadAsync(path);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = true;
      return texture;
    };

    const init = async () => {
      const [backgroundTexture, leftTexture, rightTexture] = await Promise.all([
        loadTexture("/images/gate/gate-background.webp"),
        loadTexture("/images/gate/door.webp"),
        loadTexture("/images/gate/door.webp"),
      ]);

      if (disposed) {
        backgroundTexture.dispose();
        leftTexture.dispose();
        rightTexture.dispose();
        return;
      }

      // Kích thước ảnh gốc
      const IMAGE_W = 1344;
      const IMAGE_H = 756;
      const IMAGE_RATIO = IMAGE_W / IMAGE_H;

      // Cover toàn màn hình, giữ cùng tỷ lệ cho cả 3 lớp
      const viewW = viewHeight * aspect;

      const planeW = Math.max(viewW, viewHeight * IMAGE_RATIO);

      const planeH = planeW / IMAGE_RATIO;

      const xWorld = (px: number) => (px / IMAGE_W - 0.5) * planeW;

      const yWorld = (py: number) => (0.5 - py / IMAGE_H) * planeH;

      // Nền cổng
      const backgroundMaterial = new THREE.MeshBasicMaterial({
        map: backgroundTexture,
        transparent: true,
        opacity: 1,
        toneMapped: false,
        depthWrite: false,
      });

      const background = new THREE.Mesh(
        new THREE.PlaneGeometry(planeW, planeH),
        backgroundMaterial,
      );

      background.position.z = -0.08;
      scene.add(background);

      // Tạo một cánh cửa có bản lề riêng

      const createDoor = (
        texture: THREE.Texture,
        bounds: {
          left: number;
          right: number;
          top: number;
          bottom: number;
        },
        hingeX: number,
        direction: number,
      ) => {
        const width = bounds.right - bounds.left;
        const height = bounds.bottom - bounds.top;

        const hinge = new THREE.Group();

        // Vị trí bản lề
        hinge.position.set(xWorld(hingeX), 0, 0);

        const geometry = new THREE.PlaneGeometry(
          (width / IMAGE_W) * planeW,
          (height / IMAGE_H) * planeH,
        );

        const material = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: false,
          side: THREE.DoubleSide,
          toneMapped: false,
        });

        const door = new THREE.Mesh(geometry, material);

        // Đặt cánh cửa sát đường giữa
        const centerX = (bounds.left + bounds.right) / 2;
        const centerY = (bounds.top + bounds.bottom) / 2;

        door.position.set(xWorld(centerX) - xWorld(hingeX), yWorld(centerY), 0);

        hinge.add(door);
        scene.add(hinge);

        return {
          group: hinge,
          direction,
        };
      };

      // Cánh trái: bản lề ngoài cùng bên trái
      // Cánh trái
      const leftDoor = createDoor(
        leftTexture,
        {
          left: 492,
          right: 675,
          top: 235,
          bottom: 690,
        },
        492,
        -1,
      );

      // Cánh phải
      const rightDoor = createDoor(
        rightTexture,
        {
          left: 675,
          right: 852,
          top: 235,
          bottom: 690,
        },
        852,
        1,
      );

      // Không gian mây phía sau cổng: nhiều lớp ở các độ sâu khác nhau.
      // Camera sẽ đi xuyên qua các lớp này sau khi hai cánh cổng mở hoàn toàn.
      const interiorClouds: THREE.Mesh[] = [];
      const interiorCloudMaterials: THREE.ShaderMaterial[] = [];

      // Hành lang mây nhiều lớp nằm sâu phía sau cổng.
      const cloudLayerCount = 9;

      for (let layer = 0; layer < cloudLayerCount; layer++) {
        const material = new THREE.ShaderMaterial({
          vertexShader: INTERIOR_CLOUD_VERTEX,
          fragmentShader: INTERIOR_CLOUD_FRAGMENT,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
          uniforms: {
            uTime: { value: 0 },
            uOpacity: { value: 0 },
          },
        });

        const cloudPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(planeW * 1.9, planeH * 1.9),
          material,
        );

        cloudPlane.position.set(
          Math.sin(layer * 1.7) * 0.65,
          Math.cos(layer * 1.3) * 0.3,
          -5 - layer * 5.5,
        );

        scene.add(cloudPlane);
        interiorClouds.push(cloudPlane);
        interiorCloudMaterials.push(material);
      }

      // Ánh sáng vàng trong cổng
      const light = new THREE.PointLight(0xffd28a, 0, 12);

      light.position.set(0, -0.4, 3);
      scene.add(light);

      // Mây mềm ở chân cổng
      const cloudMaterial = new THREE.ShaderMaterial({
        vertexShader: CLOUD_VERTEX,
        fragmentShader: CLOUD_FRAGMENT,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uOpacity: { value: 0.45 },
        },
      });

      const clouds = new THREE.Mesh(
        new THREE.PlaneGeometry(planeW, 3.1),
        cloudMaterial,
      );

      clouds.position.set(0, -3.15, 2);
      scene.add(clouds);

      // Lớp mây thứ hai để tăng chiều sâu
      const cloudMaterial2 = cloudMaterial.clone();

      const clouds2 = new THREE.Mesh(
        new THREE.PlaneGeometry(planeW * 0.9, 2.5),
        cloudMaterial2,
      );

      clouds2.position.set(0.2, -3.35, 2.1);
      scene.add(clouds2);

      // Bụi sáng vàng
      const particleCount = 130;
      const positions = new Float32Array(particleCount * 3);

      const speeds = new Float32Array(particleCount);

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * planeW;

        positions[i * 3 + 1] = Math.random() * 4 - 2;

        positions[i * 3 + 2] = 2.5;

        speeds[i] = 0.1 + Math.random() * 0.2;
      }

      const particleGeometry = new THREE.BufferGeometry();

      particleGeometry.setAttribute(
        "position",
        new THREE.BufferAttribute(positions, 3),
      );

      const particleMaterial = new THREE.PointsMaterial({
        color: 0xffd28a,
        size: 0.035,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

      const particles = new THREE.Points(particleGeometry, particleMaterial);

      scene.add(particles);

      // Animation
      const clock = new THREE.Clock();

      // Hai animation chạy đồng thời:
      // - Cổng mở chậm trong 4.5 giây.
      // - Camera bắt đầu tiến vào ngay từ frame đầu tiên khi opened = true.
      let progress = 0;
      let journeyProgress = 0;
      let journeyStarted = false;

      const cameraEndZ = -39;
      const journeyDuration = 3.5;

      const resize = () => {
        const width = host.clientWidth;
        const height = host.clientHeight;
        const newAspect = width / height;

        camera.aspect = newAspect;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
      };

      const observer = new ResizeObserver(resize);
      observer.observe(host);

      onReady?.();

      const animate = () => {
        raf = requestAnimationFrame(animate);

        const delta = Math.min(clock.getDelta(), 0.04);
        const elapsed = clock.elapsedTime;

        const isOpening = openedRef.current;

        // Giữ nguyên cách mở hai cánh cửa từ code cũ:
        // progress đuổi theo target bằng hệ số delta * 1.15.
        const target = openedRef.current ? 1 : 0;

        progress += (target - progress) * Math.min(1, delta * 1.15);

        const eased = THREE.MathUtils.smoothstep(progress, 0, 1);

        // Mở hai cánh quanh bản lề
        const doorAngle = eased * Math.PI * 0.48;

        leftDoor.group.rotation.y = leftDoor.direction * doorAngle;
        rightDoor.group.rotation.y = rightDoor.direction * doorAngle;

        // Ánh sáng phía sau cổng
        light.intensity = eased * 4.5;

        // Giữ thời điểm bắt đầu camera như logic cũ: đợi cổng gần mở hết.
        // Camera vẫn đi xuyên qua cổng theo hành trình PerspectiveCamera hiện tại.
        if (isOpening && progress > 0.585 && !journeyStarted) {
          journeyStarted = true;
          journeyProgress = 0;
        }

        // Nếu đóng/reset cổng, đưa camera và các lớp mây về trạng thái ban đầu.
        if (!isOpening) {
          journeyStarted = false;
          journeyProgress = 0;
          camera.position.set(0, 0, cameraStartZ);
          camera.lookAt(0, 0, gatePlaneZ);
          backgroundMaterial.opacity = 1;

          interiorCloudMaterials.forEach((material) => {
            material.uniforms.uOpacity.value = 0;
          });
        }

        if (journeyStarted) {
          journeyProgress = Math.min(
            journeyProgress + delta / journeyDuration,
            1,
          );

          const travel = THREE.MathUtils.smoothstep(journeyProgress, 0, 1);

          // Di chuyển camera thực sự theo trục Z: đi qua mặt phẳng
          // hai cánh cửa (z = 0), rồi tiến sâu vào hành lang mây.
          camera.position.z = THREE.MathUtils.lerp(
            cameraStartZ,
            cameraEndZ,
            travel,
          );

          camera.position.x = THREE.MathUtils.lerp(0, 0.08, travel);
          camera.position.y = THREE.MathUtils.lerp(0, 0.18, travel);

          // Giữ hướng nhìn thẳng về phía trước, không dùng camera.zoom.
          camera.lookAt(
            camera.position.x,
            camera.position.y,
            camera.position.z - 12,
          );

          // Ảnh nền cổng mờ đi trước khi camera chạm vào mặt phẳng ảnh.
          const backgroundFade = THREE.MathUtils.smoothstep(
            journeyProgress,
            0.3,
            0.4,
          );
          backgroundMaterial.opacity = 1 - backgroundFade;

          // Mây phía trong hiện dần rồi giữ ổn định để camera đi xuyên qua.
          const cloudReveal = THREE.MathUtils.smoothstep(
            journeyProgress,
            0.02,
            0.3,
          );

          interiorCloudMaterials.forEach((material, index) => {
            const depthVariation = 0.34 + (index % 3) * 0.055;
            material.uniforms.uOpacity.value = cloudReveal * depthVariation;
          });
        }

        // Cập nhật shader mây ở phía trong.
        interiorCloudMaterials.forEach((material, index) => {
          material.uniforms.uTime.value = elapsed * (0.8 + index * 0.09);
        });

        // Mây tràn ra khi mở
        cloudMaterial.uniforms.uTime.value = elapsed;
        cloudMaterial2.uniforms.uTime.value = elapsed * 0.72;

        cloudMaterial.uniforms.uOpacity.value = 0.35 + eased * 0.42;

        cloudMaterial2.uniforms.uOpacity.value = 0.18 + eased * 0.3;

        clouds.position.x = Math.sin(elapsed * 0.18) * 0.2;

        clouds2.position.x = Math.cos(elapsed * 0.15) * 0.3;

        // Hạt sáng bay
        const particlePositions = particleGeometry.attributes.position
          .array as Float32Array;

        for (let i = 0; i < particleCount; i++) {
          particlePositions[i * 3 + 1] += speeds[i] * delta;

          particlePositions[i * 3] += Math.sin(elapsed + i) * delta * 0.025;

          if (particlePositions[i * 3 + 1] > 3) {
            particlePositions[i * 3 + 1] = -3;
          }
        }

        particleGeometry.attributes.position.needsUpdate = true;

        renderer.render(scene, camera);

        if (journeyStarted && journeyProgress >= 1 && !completeRef.current) {
          completeRef.current = true;
          // Giữ journeyStarted = true để camera không khởi động lại
          // ở frame kế tiếp khi opened vẫn đang là true.
          onTransitionComplete?.();
        }
      };

      animate();

      return () => {
        observer.disconnect();

        backgroundTexture.dispose();
        leftTexture.dispose();
        rightTexture.dispose();

        background.geometry.dispose();
        (background.material as THREE.Material).dispose();

        clouds.geometry.dispose();
        cloudMaterial.dispose();

        clouds2.geometry.dispose();
        cloudMaterial2.dispose();

        interiorClouds.forEach((cloud) => {
          cloud.geometry.dispose();
        });
        interiorCloudMaterials.forEach((material) => material.dispose());

        particleGeometry.dispose();
        particleMaterial.dispose();

        leftDoor.group.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            object.material.dispose();
          }
        });

        rightDoor.group.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            object.geometry.dispose();
            object.material.dispose();
          }
        });
      };
    };

    let cleanup: (() => void) | undefined;

    init()
      .then((result) => {
        cleanup = result;
      })
      .catch((error) => {
        console.error("Không tải được ảnh cổng:", error);
      });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cleanup?.();
      renderer.dispose();

      if (host.contains(renderer.domElement)) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="gate-scene" />;
}
