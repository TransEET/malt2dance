// Copyright 2023 The MediaPipe Authors.
// Licensed under the Apache License, Version 2.0 (the "License");
// you may not use this file except in compliance with the License.
// You may obtain a copy of the License at
//      http://www.apache.org/licenses/LICENSE-2.0
// Unless required by applicable law or agreed to in writing, software
// distributed under the License is distributed on an "AS IS" BASIS,
// WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
// See the License for the specific language governing permissions and
// limitations under the License.
import {
  HandLandmarker,
  FilesetResolver
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0"
const demosSection = document.getElementById("demos")
let handLandmarker = undefined
let runningMode = "IMAGE"
let enableWebcamButton
let webcamRunning = false
// Before we can use HandLandmarker class we must wait for it to finish
// loading. Machine Learning models can be large and take a moment to
// get everything needed to run.
const createHandLandmarker = async () => {
  const vision = await FilesetResolver.forVisionTasks(
    "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.0/wasm"
  )
  handLandmarker = await HandLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: `https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
      delegate: "GPU"
    },
    runningMode: runningMode,
    numHands: 2
  })
}
createHandLandmarker()

const video = document.getElementById("webcam")
video.width = window.innerWidth;
video.height = window.innerHeight;
video.style.objectFit = "cover";
const canvasElement = document.getElementById("output_canvas")
const canvasCtx = canvasElement.getContext("2d")
// Check if webcam access is supported.
const hasGetUserMedia = () => {
  var _a
  return !!((_a = navigator.mediaDevices) === null || _a === void 0
    ? void 0
    : _a.getUserMedia)
}
// If webcam supported, add event listener to button for when user
// wants to activate it.
if (hasGetUserMedia()) {
  // enableWebcamButton = document.getElementById("webcamButton")
  // enableWebcamButton.addEventListener("click", enableCam)
  setTimeout(enableCam, 5000);
} else {
  console.warn("getUserMedia() is not supported by your browser")
}

function getAllSliders() {
  return $('.ui-slider');
}

function convertValue(value, fromRange, toRange) {
  // Convert the original value to the new range
  const minValue = toRange.min;
  const maxValue = toRange.max;
  const originalMinValue = fromRange.min;
  const originalMaxValue = fromRange.max;
  const originalStep = fromRange.step;

  // Calculate the new value using linear mapping
  const newValue = minValue + ((value - originalMinValue) / (originalMaxValue - originalMinValue)) * (maxValue - minValue);;

  // Round the new value to the nearest integer
  const roundedValue = Math.round(newValue);

  return roundedValue;
}

// Enable the live webcam view and start detection.
function enableCam(event) {
  console.log(">>>camera activated<<<");
  if (!handLandmarker) {
    console.log("Wait! objectDetector not loaded yet.")
    return
  }

  $(document).keydown(function (e) {
    if (e.ctrlKey && e.shiftKey && e.key === 'S') {
      if (webcamRunning === true) {
        webcamRunning = false
      } else {
        webcamRunning = true
      }
      // getUsermedia parameters.
      const constraints = {
        video: true
      }
      // Activate the webcam stream.
      navigator.mediaDevices.getUserMedia(constraints).then(stream => {
        video.srcObject = stream
        video.addEventListener("loadeddata", predictWebcam)
      })
    }
  });
}

let lastVideoTime = -1
let results = undefined
console.log(video)

async function predictWebcam() {
  canvasElement.style.width = video.width + "px";
  canvasElement.style.height = video.height + "px";
  canvasElement.width = video.videoWidth
  canvasElement.height = video.videoHeight
  // Now let's start detecting the stream.
  if (runningMode === "IMAGE") {
    runningMode = "VIDEO"
    await handLandmarker.setOptions({ runningMode: "VIDEO" })
  }
  let startTimeMs = performance.now()
  if (lastVideoTime !== video.currentTime) {
    lastVideoTime = video.currentTime
    results = handLandmarker.detectForVideo(video, startTimeMs)
  }
  canvasCtx.save()
  canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height)

  if (results.landmarks) {
    if (results.landmarks.length !== 0) {
      if (results.landmarks[0][8]) {
        console.log(results.landmarks[0][8]);
        const point = results.landmarks[0][8];
        // const absoluteX = point.x * video.width + video.getBoundingClientRect().left;
        // const absoluteY = point.y * video.height + video.getBoundingClientRect().top;
        // const newpoint = { x: absoluteX, y: absoluteY }
        const slidersAfterKeyCombination = getAllSliders();
        let fromRange = {
          min: 0,
          max: 1,
          step: 0.1
        }
        const firstSlider = slidersAfterKeyCombination.first();
        if (firstSlider.length !== 0) {
          let toRange = {
            min: firstSlider.slider("option", "min"),
            max: firstSlider.slider("option", "max")
          }

          let val = convertValue(1 - point.x, fromRange, toRange);
          firstSlider.slider("option", "value", val);
        }
      }
      for (const landmarks of results.landmarks) {
        drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, {
          color: "#00FF00",
          lineWidth: 5
        })
        drawLandmarks(canvasCtx, landmarks, { color: "#FF0000", lineWidth: 2 })
      }
    }
    canvasCtx.restore()
    // Call this function again to keep predicting when the browser is ready.
    if (webcamRunning === true) {
      window.requestAnimationFrame(predictWebcam)
    }
  }
}
