export default function script() {
const startBtn = document.getElementById("startBtn")
const captureBtn = document.getElementById("captureBtn")
const shareBtn = document.getElementById("share")

const startScreen = document.getElementById("startScreen")
const cameraScreen = document.getElementById("cameraScreen")
const creadScreen = document.getElementById("cread")
const creadImg = document.getElementById("creadImg")

const video = document.getElementById("video")
const frameImg = document.getElementById("frameOverlay")
const content = document.getElementById("creadsContent")

/* CAMERA */
async function openCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: "user" },
    audio: false
  })
  video.srcObject = stream
}

startBtn.onclick = async () => {
  startScreen.style.display = "none"
  cameraScreen.style.display = "flex"
  await openCamera()
}

// ✅ ADJUSTED FOR YOUR FRAME
const FRAME_X = 120;
const FRAME_Y = 300;
const FRAME_W = 840;
const FRAME_H = 1150;


/* CAPTURE */
captureBtn.addEventListener("click", () => {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
 const vw = video.videoWidth;
  const vh = video.videoHeight;

  // ---- FORCE 9:16 ----
  const targetRatio = 9 / 16;
  let sw, sh, sx, sy;

  if (vw / vh > targetRatio) {
    // video too wide → crop sides
    sh = vh;
    sw = vh * targetRatio;
    sx = (vw - sw) / 2;
    sy = 0;
  } else {
    // video too tall → crop top/bottom
    sw = vw;
    sh = vw / targetRatio;
    sx = 0;
    sy = (vh - sh) / 2;
  }

  // Output size (1080x1920 recommended)
  canvas.width = 1080;
  canvas.height = 1920;

  ctx.drawImage(
    video,
    sx, sy, sw, sh,
    0, 0, canvas.width, canvas.height
  );
  /* 2️⃣ draw overlay frame */
  ctx.drawImage(frameImg, 0, 0, canvas.width, canvas.height);

  /* 3️⃣ final image */
  const finalImage = canvas.toDataURL("image/png");

  creadImg.src = finalImage;

  cameraScreen.style.display = "none";
  creadScreen.style.display = "block";
});

/* SHARE */
shareBtn.onclick = async () => {
  const canvas = await html2canvas(creadImg, {
    useCORS: true,
    backgroundColor: null,
    scale: 2
  })

  canvas.toBlob(async (blob) => {
    const file = new File([blob], "Happy-Vishu-card.png", {
      type: "image/png"
    })

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: "Happy Vishu"
      })
    } else {
      const link = document.createElement("a")
      link.href = URL.createObjectURL(blob)
      link.download = "Happy-Vishu-card.png"
      link.click()
    }
  })
}
}