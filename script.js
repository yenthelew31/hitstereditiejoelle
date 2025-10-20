const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-scan');
const backBtn = document.getElementById('back-btn');
const playBtn = document.getElementById('play-song');
const screens = document.querySelectorAll('.screen');

let html5QrCode;
let spotifyUrl = "";
let delayTimer = null;

function showScreen(id) {
  screens.forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// Achtercamera selecteren
async function getBackCameraId() {
  const devices = await Html5Qrcode.getCameras();
  if (!devices || devices.length === 0) throw new Error("Geen camera gevonden");
  const backCam = devices.find(d => /back|rear|environment/i.test(d.label));
  return backCam ? backCam.id : devices[0].id;
}

// Start scan
startBtn.addEventListener('click', async () => {
  showScreen('scan-screen');
  try {
    const cameraId = await getBackCameraId();
    html5QrCode = new Html5Qrcode("reader");

    await html5QrCode.start(
      cameraId,
      { fps: 10, qrbox: { width: 250, height: 250 } },
      qrCodeMessage => {
        if (qrCodeMessage.includes("spotify.com/track")) {
          spotifyUrl = qrCodeMessage;
          html5QrCode.stop().then(() => showScreen('mystery-screen'));
        } else {
          alert("Geen geldige Spotify QR-code!");
        }
      },
      () => {}
    );
  } catch (err) {
    alert("Kan camera niet starten: " + err.message);
    showScreen('start-screen');
  }
});

// Stop scan
stopBtn.addEventListener('click', () => {
  if (html5QrCode) html5QrCode.stop();
  showScreen('start-screen');
});

// Terug naar start
backBtn.addEventListener('click', () => {
  spotifyUrl = "";
  clearTimeout(delayTimer);
  showScreen('start-screen');
});

// Open Spotify met 5 seconden delay
playBtn.addEventListener('click', () => {
  if (!spotifyUrl) return;

  playBtn.disabled = true;
  playBtn.textContent = "🕐 Even wachten...";

  // 5 seconden delay
  delayTimer = setTimeout(() => {
    window.location.href = spotifyUrl; // oude manier, werkt zoals voorheen
    playBtn.disabled = false;
    playBtn.textContent = "Open in Spotify";
  }, 5000);
});
