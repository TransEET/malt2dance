var handcamera;


$(document).ready(function () {
  //camera
  handcamera = new Camera(videoElement, {
    onFrame: async () => {
      await hands.send({image: videoElement});

    },
    width: 1280,
    height: 720
  });
});



 //hand detection setup

 const hands = new Hands({locateFile: (file) => {
    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
  }});
  hands.setOptions({
    maxNumHands: 2,
    modelComplexity: 1,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5
  });

  $("#camera").change(() => {
    localStorage.setItem("camera", useCamera=$("#camera").prop("checked") );
    if (game.playing) useCamera? handcamera.start():handcamera.stop();
});

var useCamera = localStorage.getItem("camera") =="true"?true:false;

/*function redrawHand(ctx, landmarks)
{
  // **  you want drawn in the background all the time here **
  if(landmarks){
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    landmarks.map(lm=>{
      drawConnectors(ctx, lm, HAND_CONNECTIONS, {
          color: '#e0e0e0',
          lineWidth: 5
      });
      drawLandmarks(ctx, lm, {
          color: '#ababab',
          lineWidth: 2
      })
  })
  }

}*/
function redrawHand(ctx, input) {
  // Clear the canvas
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

  // Handle both input formats (full results or just landmarks)
  const results = {
      multiHandLandmarks: input.multiHandLandmarks || input,
      multiHandedness: input.multiHandedness || []
  };

  // Check if we have landmarks
  if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) return;

  // Hand style settings with transparency
  const handStyles = {
      right: {
          landmarkColor: 'rgba(255, 160, 0, 0.6)',  // Orange, 60% opacity
          connectorColor: 'rgba(255, 200, 0, 0.4)', // Lighter orange
          landmarkSize: 0.8,
          connectorWidth: 3
      },
      left: {
          landmarkColor: 'rgba(160, 32, 240, 0.6)', // Purple, 60% opacity
          connectorColor: 'rgba(200, 100, 255, 0.4)', // Lighter purple
          landmarkSize: 0.8,
          connectorWidth: 3
      }
  };

  function scaleLandmarks(landmarks, factor = 0.8) {
    const center = landmarks[0]; // usually the wrist
    return landmarks.map(pt => ({
      x: center.x + (pt.x - center.x) * factor,
      y: center.y + (pt.y - center.y) * factor,
      z: pt.z
    }));
  }
  

  // Process each hand
  results.multiHandLandmarks.forEach((landmarks, index) => {
      // Default to right hand if handedness info isn't available
      const handedness = (results.multiHandedness[index]?.label || 'right').toLowerCase();
      const style = handStyles[handedness] || handStyles.right;

      const scaledLandmarks = scaleLandmarks(landmarks, 0.8);

      // Draw hand
      if (typeof drawConnectors === 'function') {
          drawConnectors(ctx, scaledLandmarks, HAND_CONNECTIONS, {
              color: style.connectorColor,
              lineWidth: style.connectorWidth
          });
      }
      
      if (typeof drawLandmarks === 'function') {
          drawLandmarks(ctx, scaledLandmarks, {
              color: style.landmarkColor,
              lineWidth: style.landmarkSize
          });
      }
  });
}

//hand input processing
      //hands.onResults(onHandInput);

      /* example processing function
        //hand input processing
    hands.onResults(onHandInput);

      //code that handles palm input
      function onHandInput(results) {
        var fingertips;
        //var myState=this

      if (!useCamera | !results) {

          return;
      }

        myState.landmarks=results.multiHandLandmarks;
        if (!myState.landmarks.length) return;

        //for 2 hands
        myState.landmarks=myState.landmarks.map((lm)=>lm.map(lm=>{
                                return {"x": 1-lm.x,
                                "y":lm.y,
                                "z":lm.z}
                            }));

        //4, 8, 12, 16, 20;
        fingertips=myState.landmarks.map((lm)=>[lm[4], lm[8],
                        lm[12], lm[16], lm[20]]);

        //translate into mouse/canvas coordinates...
        const canvasMappedFingertips=fingertips.map(
                (ft)=>ft.map((ft) =>
                     ({"x": ft.x * myState.ctx.canvas.width,
                    "y":ft.y * myState.ctx.canvas.height, z:ft.z})));

        //math number offset sum of dispersion from the middle
        //const deviationX=getStandardDeviation(Array.from(fingertips, (ft)=>ft.x));
        //const deviationY=getStandardDeviation(Array.from(fingertips, (ft)=>ft.y));

        //calculate coordinates
        myState.hc=canvasMappedFingertips.map(cmf=>getHandCoordinates(cmf));

        //check if the palm is closed or open.
        const smallEnough=0.1;

       // if (deviationX+deviationY <= smallEnough) {
            //if this number is small enough
            //the palm is closed

            if (myState.myPalmState=="open") {
            // drag(hc);
            //  circle.fill='#1E1E75';
            } else if (myState.dragging) {
            //   dragging(hc);
            //  circle.fill='#0E0E75';
            }
        //  myState.myPalmState="closed";

        ///} else {
            //the palm is open
        // if ( myState.dragging) endDrag();
        // if (myState.myPalmState=="closed") myState.myPalmState="open"
       /// }

        myState.drag(myState.hc);

        function getHandCoordinates(ft) {
            //ft=fingertips
            return {x:average(Array.from(ft, (ft)=>ft.x)),
                y:average(Array.from(ft, (ft)=>ft.y))
            }
        }
      }
      */

      //from stackoverflow
function average(array){
  const sum = array.reduce((a, b) => a + b, 0);
  return  avg = (sum / array.length) || 0;
}
