// ---------------------------------------------------------------- G-buffer targets
const IW = W * SS, IH = H * SS;
const mkRT = (type, filter) => new THREE.WebGLRenderTarget(IW, IH, { type, minFilter: filter, magFilter: filter, depthBuffer: true, generateMipmaps: false });
const rtA = mkRT(THREE.HalfFloatType, THREE.NearestFilter), rtL = mkRT(THREE.HalfFloatType, THREE.NearestFilter), rtD = mkRT(THREE.HalfFloatType, THREE.NearestFilter);
const rtR = mkRT(THREE.FloatType, THREE.NearestFilter);      // anchor pixel (full float: values up to ~3000 px) + reveal time
const rtP1 = mkRT(THREE.UnsignedByteType, THREE.LinearFilter), rtP2 = mkRT(THREE.UnsignedByteType, THREE.LinearFilter), rtC = mkRT(THREE.UnsignedByteType, THREE.LinearFilter);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.02, 400);
const refCam = new THREE.PerspectiveCamera(34, W / H, 0.02, 400);
const PITCH = -0.06;                          // fixed orientation everywhere: inside a shot the camera only translates (strokes stay anchored)
const CQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(PITCH, 0, 0, 'YXZ'));
const TANP = Math.tan(-PITCH);

