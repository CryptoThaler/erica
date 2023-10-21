
const DID_API = {
  key: "bXRtdXNpY2FuZGFydEBnbWFpbC5jb20:Xetf8nC2cYjSAQzX7H5pL",
  url: "https://api.d-id.com"
};

if (DID_API.key == '🤫') alert('Please put your api key inside ./api.json and restart..');

// const input =  document.getElementById('putsd')?.value ? document.getElementById('putsd')?.value : 'didnt work sorry bro' 

// const input = 'testing for pleasure'



// change input here to call out to gpt API, so backend calls from other build, await them
// then response = 'input'
// then just have to fire the click() method on "Start"

const RTCPeerConnection = (
  window.RTCPeerConnection ||
  window.webkitRTCPeerConnection ||
  window.mozRTCPeerConnection
).bind(window);

let peerConnection;
let streamId;
let sessionId;
let sessionClientAnswer;

let statsIntervalId;
let videoIsPlaying;
let lastBytesReceived;

const talkVideo = document.getElementById('talk-video');
talkVideo.setAttribute('playsinline', '');
const peerStatusLabel = document.getElementById('peer-status-label');
const iceStatusLabel = document.getElementById('ice-status-label');
const iceGatheringStatusLabel = document.getElementById('ice-gathering-status-label');
const signalingStatusLabel = document.getElementById('signaling-status-label');
const streamingStatusLabel = document.getElementById('streaming-status-label');

const connectButton = document.getElementById('connect-button');
connectButton.onclick = async () => {
  if (peerConnection && peerConnection.connectionState === 'connected') {
    return;
  }

// ***
  

 
// ***
  stopAllStreams();
  closePC();

  const sessionResponse = await fetchWithRetries(`${DID_API.url}/talks/streams`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${DID_API.key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      source_url: 'https://mymodernmet.com/wp/wp-content/uploads/2017/04/redheads-brian-dowling-22.jpg',
    }),
  });

  const { id: newStreamId, offer, ice_servers: iceServers, session_id: newSessionId } = await sessionResponse.json();
  streamId = newStreamId;
  sessionId = newSessionId;

  try {
    sessionClientAnswer = await createPeerConnection(offer, iceServers);
  } catch (e) {
    console.log('error during streaming setup', e);
    stopAllStreams();
    closePC();
    return;
  }

  const sdpResponse = await fetch(`${DID_API.url}/talks/streams/${streamId}/sdp`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${DID_API.key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      answer: sessionClientAnswer,
      session_id: sessionId,
    }),
  });
};

// const talkButton = document.getElementById('talk-button');
// talkButton.onclick = async () => {
//   // connectionState not supported in firefox
//   if (peerConnection?.signalingState === 'stable' || peerConnection?.iceConnectionState === 'connected') {
//     const talkResponse = await fetchWithRetries(`${DID_API.url}/talks/streams/${streamId}`, {
//       method: 'POST',
//       headers: {
//         Authorization: `Basic ${DID_API.key}`,
//         'Content-Type': 'application/json',
//       },
//       body: JSON.stringify({
//         script: {
//           type: 'audio',
//           audio_url: 'https://d-id-public-bucket.s3.us-west-2.amazonaws.com/webrtc.mp3',
//         },
//         driver_url: 'bank://lively/',
//         config: {
//           stitch: true,
//         },
//         session_id: sessionId,
//       }),
//     });

//     const responseJSON = await talkResponse.json();
//     console.log('Talk response:', responseJSON);  // Log the response JSON to the console.
//   }
// };


// const talkButton = document.getElementById('talk-button');


const talkButton = async (input) => {
console.log(input, 'input')

  // return;
  // connectionState not supported in firefox
  if (peerConnection?.signalingState === 'stable' || peerConnection?.iceConnectionState === 'connected') {
    try {
      const requestBody = {
        script: {
          type: 'text', 
          input: input                  // Set type to 'text'
          // Provide the text you want to convert to audio
        },
        driver_url: 'bank://lively/',
        config: {
          stitch: true,
        },
        session_id: sessionId,
      };

      const response = await fetchWithRetries(`${DID_API.url}/talks/streams/${streamId}`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${DID_API.key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const responseData = await response.json();
      console.log('Response:', responseData);
    } catch (error) {
      console.error('Error while making the request:', error);
    }
  }
};


const destroyButton = document.getElementById('destroy-button');
destroyButton.onclick = async () => {
  await fetch(`${DID_API.url}/talks/streams/${streamId}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Basic ${DID_API.key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ session_id: sessionId }),
  });

  stopAllStreams();
  closePC();
};

function onIceGatheringStateChange() {
  iceGatheringStatusLabel.innerText = peerConnection.iceGatheringState;
  iceGatheringStatusLabel.className = 'iceGatheringState-' + peerConnection.iceGatheringState;
}
function onIceCandidate(event) {
  console.log('onIceCandidate', event);
  if (event.candidate) {
    const { candidate, sdpMid, sdpMLineIndex } = event.candidate;

    fetch(`${DID_API.url}/talks/streams/${streamId}/ice`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${DID_API.key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        candidate,
        sdpMid,
        sdpMLineIndex,
        session_id: sessionId,
      }),
    });
  }
}
function onIceConnectionStateChange() {
  iceStatusLabel.innerText = peerConnection.iceConnectionState;
  iceStatusLabel.className = 'iceConnectionState-' + peerConnection.iceConnectionState;
  if (peerConnection.iceConnectionState === 'failed' || peerConnection.iceConnectionState === 'closed') {
    stopAllStreams();
    closePC();
  }
}
function onConnectionStateChange() {
  // not supported in firefox
  peerStatusLabel.innerText = peerConnection.connectionState;
  peerStatusLabel.className = 'peerConnectionState-' + peerConnection.connectionState;
}
function onSignalingStateChange() {
  signalingStatusLabel.innerText = peerConnection.signalingState;
  signalingStatusLabel.className = 'signalingState-' + peerConnection.signalingState;
}

function onVideoStatusChange(videoIsPlaying, stream) {
  let status;
  if (videoIsPlaying) {
    status = 'streaming';
    const remoteStream = stream;
    setVideoElement(remoteStream);
  } else {
    status = 'empty';
    playIdleVideo();
  }
  streamingStatusLabel.innerText = status;
  streamingStatusLabel.className = 'streamingState-' + status;
}

function onTrack(event) {
  /**
   * The following code is designed to provide information about wether currently there is data
   * that's being streamed - It does so by periodically looking for changes in total stream data size
   *
   * This information in our case is used in order to show idle video while no talk is streaming.
   */

  if (!event.track) return;

  statsIntervalId = setInterval(async () => {
    const stats = await peerConnection.getStats(event.track);
    stats.forEach((report) => {
      if (report.type === 'inbound-rtp' && report.mediaType === 'video') {
        const videoStatusChanged = videoIsPlaying !== report.bytesReceived > lastBytesReceived;

        if (videoStatusChanged) {
          videoIsPlaying = report.bytesReceived > lastBytesReceived;
          onVideoStatusChange(videoIsPlaying, event.streams[0]);
        }
        lastBytesReceived = report.bytesReceived;
      }
    });
  }, 500);
}

async function createPeerConnection(offer, iceServers) {
  if (!peerConnection) {
    peerConnection = new RTCPeerConnection({ iceServers });
    peerConnection.addEventListener('icegatheringstatechange', onIceGatheringStateChange, true);
    peerConnection.addEventListener('icecandidate', onIceCandidate, true);
    peerConnection.addEventListener('iceconnectionstatechange', onIceConnectionStateChange, true);
    peerConnection.addEventListener('connectionstatechange', onConnectionStateChange, true);
    peerConnection.addEventListener('signalingstatechange', onSignalingStateChange, true);
    peerConnection.addEventListener('track', onTrack, true);
  }

  await peerConnection.setRemoteDescription(offer);
  console.log('set remote sdp OK');

  const sessionClientAnswer = await peerConnection.createAnswer();
  console.log('create local sdp OK');

  await peerConnection.setLocalDescription(sessionClientAnswer);
  console.log('set local sdp OK');

  return sessionClientAnswer;
}

function setVideoElement(stream) {
  if (!stream) return;
  talkVideo.srcObject = stream;
  talkVideo.loop = false;

  // safari hotfix
  if (talkVideo.paused) {
    talkVideo
      .play()
      .then((_) => {})
      .catch((e) => {});
  }
}

function playIdleVideo() {
  talkVideo.srcObject = undefined;
  talkVideo.src = './redhead.mp4';
  talkVideo.loop = true;
}

function stopAllStreams() {
  if (talkVideo.srcObject) {
    console.log('stopping video streams');
    talkVideo.srcObject.getTracks().forEach((track) => track.stop());
    talkVideo.srcObject = null;
  }
}

function closePC(pc = peerConnection) {
  if (!pc) return;
  console.log('stopping peer connection');
  pc.close();
  pc.removeEventListener('icegatheringstatechange', onIceGatheringStateChange, true);
  pc.removeEventListener('icecandidate', onIceCandidate, true);
  pc.removeEventListener('iceconnectionstatechange', onIceConnectionStateChange, true);
  pc.removeEventListener('connectionstatechange', onConnectionStateChange, true);
  pc.removeEventListener('signalingstatechange', onSignalingStateChange, true);
  pc.removeEventListener('track', onTrack, true);
  clearInterval(statsIntervalId);
  iceGatheringStatusLabel.innerText = '';
  signalingStatusLabel.innerText = '';
  iceStatusLabel.innerText = '';
  peerStatusLabel.innerText = '';
  console.log('stopped peer connection');
  if (pc === peerConnection) {
    peerConnection = null;
  }
}

const maxRetryCount = 3;
const maxDelaySec = 4;

async function fetchWithRetries(url, options, retries = 1) {
  try {
    return await fetch(url, options);
  } catch (err) {
    if (retries <= maxRetryCount) {
      const delay = Math.min(Math.pow(2, retries) / 4 + Math.random(), maxDelaySec) * 1000;

      await new Promise((resolve) => setTimeout(resolve, delay));

      console.log(`Request failed, retrying ${retries}/${maxRetryCount}. Error ${err}`);
      return fetchWithRetries(url, options, retries + 1);
    } else {
      throw new Error(`Max retries exceeded. error: ${err}`);
    }
  }
}


function forceClickButton() {
  connectButton.click();
}
forceClickButton()

// setTimeout(()=> {
//   talkButton(input)}, 4000)

//  talkButton(input)


const inputFunction = async (updatedHistory) => {
  // console.log(updatedHistory, 'latest');

  const payload = {
    text: updatedHistory.replaceAll(
      '<-- use text before this sentence is a conversation between you and me. isoDateStrings are provided as timestamps before the Response. If asked your thoughts or feelings, respond only with an insightful and balanced portrayal of the topic, if asked how you are feeling respond with Im doing great, thanks for asking! Using all this information, and only include date time if asked, answer the following question, and call functions if necessary. --> ', '').replaceAll('Response:', '').replaceAll('\\', ''),
    code: '2c6ee24b09816a6f14f95d1698b24ead'
  };

  const payloadSize = new Blob([JSON.stringify(payload)]).size + new Blob([JSON.stringify(updatedHistory)]).size;

  console.log(payloadSize, '############');

  if (payloadSize > 10000) {
    alert(`You've reached the character length limit of the API (10000 characters). You submitted ${payloadSize} characters. Please clear your conversation.`);
    console.log('Character limit reached');
    return null; // Add a return statement
  }

  const response = await fetch("http://localhost:3001/greeting", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  // Extract and log the response content
  const responseBody = await response.text();
  // console.log(responseBody, 'response!!!');
  return responseBody; // Return the response content
};



// *** below OG

// document.getElementById('talk-button').onclick = async () => {
//   const a = document.getElementById('puts').value;
//   console.log(a, 'the input value');

//   try {
//     const input = await inputFunction(a);
//     // console.log(input);
//   // console.log(typeof input)

// const bob = JSON.parse(input)
// // console.log(bob, 'bob')
//     console.log(bob.reply, 'reply')

//     const final = bob.reply
//      talkButton(final);
//   } catch (error) {
//     console.error('Error:', error);
//   }
// };

// below one was newer and working

// document.getElementById('talk-button').onclick = async () => {
//   const a = document.getElementById('puts').value;
//   // console.log(a, 'the input value');

//   // Limit the input to a maximum of 500 characters
//   const truncatedInput = a.substring(0, 1000);

//   try {
//     // Sanitize the input by removing unwanted characters or formatting
//     const sanitizedInput = sanitizeInput(truncatedInput);

//     const input = await inputFunction(sanitizedInput);
//     // ...

//     console.log(input, 'input')
// const bob = JSON.parse(input)

// let final = bob.reply;

// if(!final){ console.log('error in reply') }

//     talkButton(final)
//   } catch (error) {
//     console.error('Error:', error);
//   }
// };

// // Function to sanitize input (modify as needed)
// function sanitizeInput(input) {
//   // Example: Remove HTML tags using a regular expression
//   const sanitizedInput = input.replace(/<\/?[^>]+(>|$)/g, '');
//   return sanitizedInput;
// }


// const theButton = document.getElementById('talk-button')

// Initialize the conversation history from localStorage
let conversationHistory = localStorage.getItem("conversationHistory") || "";

// Function to update and save conversation history
function updateConversationHistory(newMessage) {
  conversationHistory += newMessage;
  console.log(conversationHistory, 'history')
  localStorage.setItem("conversationHistory", conversationHistory);
}

document.getElementById('talk-button').onclick = async () => {
  const a = document.getElementById('puts').value;
  
  try {
   
    const theHistory = localStorage.getItem('conversationHistory') || ''
    const latestMessage = `${theHistory} Question: ${a}`

    const input = await inputFunction(latestMessage);

    const bob = JSON.parse(input);

    let final = bob.reply;

    if (!final) {
      console.log('error in reply');
    }

    // Add the new message to the conversation history
    const newMessage = ` Question: ${a} Response: ${final} ${new Date().toISOString()} `;

    // update localStorage with new question and responses
    updateConversationHistory(newMessage);

    // Trigger the talkButton function with the final response
    // send newMessage to talkButton to be spoken

    // talkButton(newMessage)

    // talkButton(final);

    console.log('log of talkButton final response:', final)

  } catch (error) {
    console.error('Error:', error);
  }
};

// Function to sanitize input (modify as needed)




