let audioCtx, micStream, sourceNode, convolver, compressor, masterGain, mediaRecorder, destStream, masterAnalyser
let recordedBlobs = []
let projectName = 'Untitled Session'

const startBtn = document.getElementById('startBtn')
const stopBtn = document.getElementById('stopBtn')
const monitorChk = document.getElementById('monitor')
const reverbOn = document.getElementById('reverbOn')
const reverbSize = document.getElementById('reverbSize')
const compressOn = document.getElementById('compressOn')
const compThreshold = document.getElementById('compThreshold')
const compRatio = document.getElementById('compRatio')
const recordList = document.getElementById('recordList')
const trackList = document.getElementById('trackList')
const trackCount = document.getElementById('trackCount')
const addTrackBtn = document.getElementById('addTrack')
const irLoader = document.getElementById('irLoader')
const exportProjectBtn = document.getElementById('exportProject')
const importProjectInput = document.getElementById('importProject')
const lyricsArea = document.getElementById('lyricsArea')
const autoMixBtn = document.getElementById('autoMix')
const autoMasterBtn = document.getElementById('autoMaster')
const playAllBtn = document.getElementById('playAllBtn')
const stopAllBtn = document.getElementById('stopAllBtn')
const saveSessionBtn = document.getElementById('saveSessionBtn')
const loadSessionBtn = document.getElementById('loadSessionBtn')
const statusText = document.getElementById('statusText')
const projectTitle = document.getElementById('projectTitle')
const projectNameInput = document.getElementById('projectNameInput')
const masterMeter = document.getElementById('masterMeter')
const irDrop = document.getElementById('irDrop')
const irList = document.getElementById('irList')
const instrumentalLoader = document.getElementById('instrumentalLoader')
const latencySlider = document.getElementById('latencySlider')
const latencyInput = document.getElementById('latencyInput')
const browseInstrumentalBtn = document.getElementById('browseInstrumentalBtn')
const playInstrumentalBtn = document.getElementById('playInstrumentalBtn')
const assignInstrumentalBtn = document.getElementById('assignInstrumentalBtn')
const stopInstrumentalBtn = document.getElementById('stopInstrumentalBtn')
const removeInstrumentalBtn = document.getElementById('removeInstrumentalBtn')
const listenBothBtn = document.getElementById('listenBothBtn')
const listenBeatBtn = document.getElementById('listenBeatBtn')
const listenVoiceBtn = document.getElementById('listenVoiceBtn')
const instrumentalStatus = document.getElementById('instrumentalStatus')
const instrumentalTrackInfo = document.getElementById('instrumentalTrackInfo')
const inputDeviceSelect = document.getElementById('inputDeviceSelect')
const outputDeviceSelect = document.getElementById('outputDeviceSelect')
const refreshDevicesBtn = document.getElementById('refreshDevicesBtn')
const deviceStatus = document.getElementById('deviceStatus')
const outputAudio = document.getElementById('outputAudio')
const resetLatencyBtn = document.getElementById('resetLatencyBtn')
const ratingDisplay = document.getElementById('ratingDisplay')
const helpContactLink = document.getElementById('helpContactLink')
const recommendLink = document.getElementById('recommendLink')
const checkUpdatesLink = document.getElementById('checkUpdatesLink')
const updateStatusText = document.getElementById('updateStatusText')

// Microphone permission helper for Android/mobile
async function ensureMicrophonePermission() {
  try {
    // Try Capacitor Permissions plugin first (Android)
    if (typeof Capacitor !== 'undefined' && Capacitor.isPluginAvailable('Permissions')) {
      const result = await Capacitor.Plugins.Permissions.query({ name: 'RECORD_AUDIO' })
      if (result.state !== 'granted') {
        const request = await Capacitor.Plugins.Permissions.requestPermissions({ permissions: ['RECORD_AUDIO'] })
        if (request.permissions[0].state !== 'granted') {
          alert('Microphone permission denied. Recording will not work.')
          return false
        }
      }
      return true
    }
  } catch (err) {
    console.warn('Capacitor Permissions unavailable, trying browser API:', err)
  }
  
  // Fallback: browser getUserMedia (will prompt user)
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    stream.getTracks().forEach(track => track.stop())
    return true
  } catch (err) {
    console.error('Microphone access denied:', err)
    alert('Unable to access microphone: ' + err.message)
    return false
  }
}

function bindUI() {
  startBtn.onclick = async () => {
    await ensureMicrophonePermission()
    await startRecording()
  }
  stopBtn.onclick = stopRecording
  playAllBtn.onclick = playAll
  stopAllBtn.onclick = stopAll
  addTrackBtn.onclick = addTrack
  saveSessionBtn.onclick = saveSession
  loadSessionBtn.onclick = loadSession
  autoMixBtn.onclick = () => autoProcess('mix')
  autoMasterBtn.onclick = () => autoProcess('master')
  exportProjectBtn.onclick = exportProject
  importProjectInput.onchange = importProject
  irLoader.onchange = handleIRUpload
  instrumentalLoader.onchange = handleInstrumentalUpload
  browseInstrumentalBtn.onclick = () => { if (instrumentalLoader) instrumentalLoader.click() }
  playInstrumentalBtn.onclick = toggleInstrumentalPlayback
  stopInstrumentalBtn.onclick = stopInstrumentalPlayback
  assignInstrumentalBtn.onclick = assignInstrumentalToArmedTrack
  removeInstrumentalBtn.onclick = removeInstrumental
  listenBothBtn.onclick = () => setListenMode('both')
  listenBeatBtn.onclick = () => setListenMode('beat')
  listenVoiceBtn.onclick = () => setListenMode('voice')
  refreshDevicesBtn.onclick = populateDeviceLists
  if (latencySlider && latencyInput) {
    latencySlider.oninput = (e) => {
      const ms = parseInt(e.target.value, 10) || 0
      setLatencyMs(ms)
    }
    latencyInput.onchange = (e) => {
      const ms = Math.max(0, Math.min(500, parseInt(e.target.value, 10) || 0))
      latencySlider.value = ms
      setLatencyMs(ms)
    }
  }
  if (resetLatencyBtn) resetLatencyBtn.onclick = () => setLatencyMs(0)
  if (inputDeviceSelect) inputDeviceSelect.onchange = () => { selectedInputDeviceId = inputDeviceSelect.value }
  if (outputDeviceSelect) outputDeviceSelect.onchange = async () => {
    selectedOutputDeviceId = outputDeviceSelect.value
    await setOutputSinkId(selectedOutputDeviceId)
  }
  document.querySelectorAll('.star-btn').forEach(btn => {
    btn.onclick = () => {
      const stars = parseInt(btn.dataset.rating, 10)
      if (!Number.isNaN(stars)) {
        ratingDisplay.textContent = `You rated this app ${stars} stars`
        document.querySelectorAll('.star-btn').forEach(s => s.style.color = s.dataset.rating <= stars ? '#ffd54f' : '#f7fbff')
      }
    }
  })
  if (checkUpdatesLink) {
    checkUpdatesLink.onclick = async (e) => {
      e.preventDefault()
      await checkForUpdates()
    }
  }
  irDrop.ondragleave = (e) => { irDrop.style.background = '' }
  irDrop.ondrop = async (e) => { e.preventDefault(); irDrop.style.background = ''; const f = e.dataTransfer.files[0]; if (f) { await loadIRFile(f) } }
  if (lyricsArea) {
    lyricsArea.addEventListener('contextmenu', (e) => {
      e.preventDefault()
      const menu = document.createElement('div')
      menu.style.position = 'fixed'
      menu.style.left = e.pageX + 'px'
      menu.style.top = e.pageY + 'px'
      menu.style.background = 'rgba(20, 26, 40, 0.95)'
      menu.style.border = '1px solid rgba(255,255,255,0.12)'
      menu.style.borderRadius = '8px'
      menu.style.minWidth = '120px'
      menu.style.zIndex = '10000'
      
      const cutOpt = document.createElement('div')
      cutOpt.textContent = 'Cut'
      cutOpt.style.padding = '10px 12px'
      cutOpt.style.cursor = 'pointer'
      cutOpt.style.borderBottom = '1px solid rgba(255,255,255,0.08)'
      cutOpt.onmouseover = () => cutOpt.style.background = 'rgba(92, 148, 255, 0.2)'
      cutOpt.onmouseout = () => cutOpt.style.background = ''
      cutOpt.onclick = () => {
        lyricsArea.focus()
        document.execCommand('cut')
        menu.remove()
      }
      
      const copyOpt = document.createElement('div')
      copyOpt.textContent = 'Copy'
      copyOpt.style.padding = '10px 12px'
      copyOpt.style.cursor = 'pointer'
      copyOpt.style.borderBottom = '1px solid rgba(255,255,255,0.08)'
      copyOpt.onmouseover = () => copyOpt.style.background = 'rgba(92, 148, 255, 0.2)'
      copyOpt.onmouseout = () => copyOpt.style.background = ''
      copyOpt.onclick = () => {
        lyricsArea.focus()
        document.execCommand('copy')
        menu.remove()
      }
      
      const pasteOpt = document.createElement('div')
      pasteOpt.textContent = 'Paste'
      pasteOpt.style.padding = '10px 12px'
      pasteOpt.style.cursor = 'pointer'
      pasteOpt.onmouseover = () => pasteOpt.style.background = 'rgba(92, 148, 255, 0.2)'
      pasteOpt.onmouseout = () => pasteOpt.style.background = ''
      pasteOpt.onclick = () => {
        lyricsArea.focus()
        document.execCommand('paste')
        menu.remove()
      }
      
      menu.appendChild(cutOpt)
      menu.appendChild(copyOpt)
      menu.appendChild(pasteOpt)
      document.body.appendChild(menu)
      
      setTimeout(() => {
        document.addEventListener('click', () => menu.remove(), { once: true })
      }, 0)
    })
  }
}

window.addEventListener('DOMContentLoaded', () => {
  bindUI()
  populateDeviceLists()
  updateProjectTitle(projectName)
  if (projectNameInput) {
    projectNameInput.value = projectName
    projectNameInput.onchange = () => setProjectName(projectNameInput.value)
    projectNameInput.onblur = () => setProjectName(projectNameInput.value)
  }
})
let tracks = [] // {name, buffer, takes, activeTake, volume, mute, solo, isInstrumental}
let armedTrack = 0
let playbackRefs = []
let instrumentalBuffer = null
let instrumentalSource = null
let instrumentalPlaying = false
let monitorGain, beatGain, voiceGain, monitorOutDestination
let listenMode = 'both'
let selectedInputDeviceId = ''
let selectedOutputDeviceId = ''
let currentPlayingTrackIndex = null
let currentPlayingSource = null
let trackPlaybackStartTime = 0
let trackTimelineIntervals = new Map()
let latencyMs = 0

function setStatus(text) {
  if (statusText) statusText.textContent = text
}

function setProjectName(name) {
  projectName = (name || 'Untitled Session').trim() || 'Untitled Session'
  updateProjectTitle(projectName)
  if (projectNameInput) projectNameInput.value = projectName
}

function updateProjectTitle(name) {
  projectName = name || 'Untitled Session'
  document.title = `${projectName} - Ari Studio Pro`
  if (projectTitle) projectTitle.textContent = projectName
}

function setLatencyMs(ms) {
  latencyMs = Math.max(0, Math.min(500, Number(ms) || 0))
  if (latencyInput) latencyInput.value = latencyMs
  if (latencySlider) latencySlider.value = latencyMs
  try { localStorage.setItem('ari_latency_ms', String(latencyMs)) } catch (e) {}
  setStatus(`Latency set to ${latencyMs} ms`)
}

async function checkForUpdates() {
  setStatus('Update check not available on mobile build')
  if (updateStatusText) updateStatusText.textContent = 'Update check not available on this platform.'
}

async function populateDeviceLists() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) {
    deviceStatus.textContent = 'Device enumeration not supported in this browser.'
    return
  }

  try {
    const devices = await navigator.mediaDevices.enumerateDevices()
    const inputDevices = devices.filter(d => d.kind === 'audioinput')
    const outputDevices = devices.filter(d => d.kind === 'audiooutput')

    inputDeviceSelect.innerHTML = ''
    outputDeviceSelect.innerHTML = ''

    inputDevices.forEach((device, idx) => {
      const option = document.createElement('option')
      option.value = device.deviceId
      option.textContent = device.label || `Microphone ${idx + 1}`
      inputDeviceSelect.appendChild(option)
    })

    outputDevices.forEach((device, idx) => {
      const option = document.createElement('option')
      option.value = device.deviceId
      option.textContent = device.label || `Speaker ${idx + 1}`
      outputDeviceSelect.appendChild(option)
    })

    if (inputDevices.length) {
      selectedInputDeviceId = inputDevices[0].deviceId
      inputDeviceSelect.value = selectedInputDeviceId
    }
    if (outputDevices.length) {
      selectedOutputDeviceId = outputDevices[0].deviceId
      outputDeviceSelect.value = selectedOutputDeviceId
      await setOutputSinkId(selectedOutputDeviceId)
    }

    deviceStatus.textContent = `${inputDevices.length} input and ${outputDevices.length} output device(s) found.`
  } catch (err) {
    deviceStatus.textContent = `Error loading devices: ${err.message}`
  }
}

async function setOutputSinkId(deviceId) {
  if (!outputAudio || typeof outputAudio.setSinkId !== 'function') return
  try {
    await outputAudio.setSinkId(deviceId)
    setStatus(`Output routed to selected device`)
  } catch (err) {
    setStatus(`Unable to route output: ${err.message}`)
  }
}

async function setupAudio() {
    // load saved latency preference
    try {
      const saved = parseInt(localStorage.getItem('ari_latency_ms'), 10)
      if (!Number.isNaN(saved)) {
        latencyMs = saved
        if (latencySlider) latencySlider.value = latencyMs
        if (latencyInput) latencyInput.value = latencyMs
      }
    } catch (e) {}
  audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  masterGain = audioCtx.createGain()
  masterGain.gain.value = 1

  convolver = audioCtx.createConvolver()
  updateReverbIR(parseFloat(reverbSize.value))

  compressor = audioCtx.createDynamicsCompressor()
  updateCompressor()

  monitorGain = audioCtx.createGain()
  monitorGain.gain.value = 1
  beatGain = audioCtx.createGain()
  beatGain.gain.value = 1
  voiceGain = audioCtx.createGain()
  voiceGain.gain.value = 1

  beatGain.connect(monitorGain)
  voiceGain.connect(monitorGain)

  monitorOutDestination = audioCtx.createMediaStreamDestination()
  monitorGain.connect(monitorOutDestination)
  if (outputAudio) {
    outputAudio.srcObject = monitorOutDestination.stream
    outputAudio.volume = 1
    await setOutputSinkId(selectedOutputDeviceId)
  } else {
    monitorGain.connect(audioCtx.destination)
  }

  // master analyser for meter
  masterAnalyser = audioCtx.createAnalyser()
  masterAnalyser.fftSize = 256
  monitorGain.connect(masterAnalyser)
  drawMasterMeter()

  monitorChk.onchange = () => {
    if (!audioCtx) return
    if (monitorChk.checked) audioCtx.resume()
    else audioCtx.suspend()
  }
}

function addTrack() {
  const id = tracks.length
  tracks.push({ name: `Track ${id+1}`, buffer: null, takes: [], activeTake: 0, volume: 1, pan: 0, mute: false, solo: false, playbackOffset: 0 })
  renderTrackList()
}

function renderTrackList() {
  trackList.innerHTML = ''
  if (trackCount) {
    trackCount.textContent = tracks.length ? `(${tracks.length} track${tracks.length === 1 ? '' : 's'})` : '(no tracks yet)'
  }

  tracks.forEach((t, i) => {
    const li = document.createElement('li')
    li.className = 'track'

    const left = document.createElement('div')
    left.className = 'track-left'
    const right = document.createElement('div')
    right.className = 'track-right'

    const header = document.createElement('div')
    header.className = 'track-header'
    const title = document.createElement('strong')
    title.textContent = t.name
    const arm = document.createElement('button')
    if (t.isInstrumental) {
      arm.textContent = 'Instrumental'
      arm.disabled = true
    } else {
      arm.textContent = (i === armedTrack) ? 'Armed' : 'Arm'
      arm.onclick = () => { armedTrack = i; setStatus(`Track ${i+1} armed for recording`); renderTrackList() }
    }

    const removeTrackBtn = document.createElement('button')
    removeTrackBtn.className = 'remove-track'
    removeTrackBtn.textContent = 'X'
    removeTrackBtn.title = 'Remove track'
    removeTrackBtn.onclick = () => {
      if (!confirm(`Are you sure you want to remove ${t.name}?`)) return
      if (currentPlayingTrackIndex === i) {
        stopTrackPlayback(i)
      }
      clearTrackTimeline(i)
      tracks.splice(i, 1)
      if (armedTrack >= tracks.length) armedTrack = tracks.length - 1
      if (currentPlayingTrackIndex !== null && currentPlayingTrackIndex > i) {
        currentPlayingTrackIndex -= 1
      }
      renderTrackList()
    }
    removeTrackBtn.style.background = 'rgba(255,80,80,0.18)'
    removeTrackBtn.style.border = '1px solid rgba(255,255,255,0.14)'
    removeTrackBtn.style.color = '#ffb8b8'
    removeTrackBtn.style.padding = '6px 10px'
    removeTrackBtn.style.borderRadius = '10px'
    removeTrackBtn.style.minWidth = 'auto'

    const headerRight = document.createElement('div')
    headerRight.style.display = 'flex'
    headerRight.style.alignItems = 'center'
    headerRight.style.gap = '8px'
    headerRight.appendChild(arm)
    if (!t.isInstrumental) headerRight.appendChild(removeTrackBtn)
    header.appendChild(title)
    header.appendChild(headerRight)
    left.appendChild(header)

    const statusLine = document.createElement('div')
    statusLine.className = 'track-status'
    statusLine.textContent = t.isInstrumental ? 'Instrumental beat loaded' : t.buffer ? `Takes ${t.takes.length} • Vol ${t.volume.toFixed(2)} • Pan ${t.pan.toFixed(2)}` : 'Ready to record'
    left.appendChild(statusLine)

    const volumeLabel = document.createElement('label')
    volumeLabel.textContent = `Volume ${t.volume.toFixed(2)}`
    const volumeInput = document.createElement('input')
    volumeInput.type = 'range'
    volumeInput.min = 0
    volumeInput.max = 2
    volumeInput.step = 0.05
    volumeInput.value = t.volume
    volumeInput.oninput = (e) => { t.volume = parseFloat(e.target.value); volumeLabel.textContent = `Volume ${t.volume.toFixed(2)}` }
    left.appendChild(volumeLabel)
    left.appendChild(volumeInput)

    const panLabel = document.createElement('label')
    panLabel.textContent = `Pan ${t.pan.toFixed(2)}`
    const panInput = document.createElement('input')
    panInput.type = 'range'
    panInput.min = -1
    panInput.max = 1
    panInput.step = 0.05
    panInput.value = t.pan
    panInput.oninput = (e) => { t.pan = parseFloat(e.target.value); panLabel.textContent = `Pan ${t.pan.toFixed(2)}` }
    left.appendChild(panLabel)
    left.appendChild(panInput)

    const muteLabel = document.createElement('label')
    const muteInput = document.createElement('input')
    muteInput.type = 'checkbox'
    muteInput.checked = t.mute
    muteInput.onchange = (e) => { t.mute = e.target.checked }
    muteLabel.appendChild(muteInput)
    muteLabel.appendChild(document.createTextNode(' Mute'))
    left.appendChild(muteLabel)

    const soloLabel = document.createElement('label')
    const soloInput = document.createElement('input')
    soloInput.type = 'checkbox'
    soloInput.checked = t.solo
    soloInput.onchange = (e) => { t.solo = e.target.checked }
    soloLabel.appendChild(soloInput)
    soloLabel.appendChild(document.createTextNode(' Solo'))
    left.appendChild(soloLabel)

    if (t.takes && t.takes.length) {
      const takeList = document.createElement('select')
      t.takes.forEach((tk, idx) => {
        const o = document.createElement('option')
        o.value = idx
        o.text = `Take ${idx+1}`
        if (idx === (t.activeTake || 0)) o.selected = true
        takeList.appendChild(o)
      })
      takeList.onchange = () => { t.activeTake = parseInt(takeList.value); t.buffer = t.takes[t.activeTake]; renderTrackList() }
      right.appendChild(takeList)

      const play = document.createElement('button')
      play.textContent = 'Play'
      play.onclick = () => playBuffer(t.takes[t.activeTake || 0], t, i, t.playbackOffset || 0)
      right.appendChild(play)

      const pauseBtn = document.createElement('button')
      pauseBtn.textContent = 'Pause'
      pauseBtn.onclick = () => pauseTrackPlayback()
      right.appendChild(pauseBtn)

      const stopBtn = document.createElement('button')
      stopBtn.textContent = 'Stop'
      stopBtn.onclick = () => stopTrackPlayback(i)
      right.appendChild(stopBtn)

      const timelineDiv = document.createElement('div')
      timelineDiv.style.display = 'flex'
      timelineDiv.style.alignItems = 'center'
      timelineDiv.style.gap = '8px'
      timelineDiv.style.marginTop = '8px'
      const timelineLabel = document.createElement('label')
      timelineLabel.textContent = 'Timeline:'
      const timelineSlider = document.createElement('input')
      timelineSlider.type = 'range'
      timelineSlider.min = 0
      timelineSlider.max = 100
      const offset = t.playbackOffset || 0
      timelineSlider.value = Math.round(offset * 1000)
      timelineSlider.id = `timeline-${i}`
      timelineSlider.style.width = '200px'
      timelineSlider.onchange = (e) => seekTrackPlayback(i, parseFloat(e.target.value))
      const timeDisplay = document.createElement('span')
      const duration = t.takes[t.activeTake || 0] ? t.takes[t.activeTake || 0].duration : 0
      timeDisplay.textContent = `${formatTime(offset)} / ${formatTime(duration)}`
      if (duration > 0) {
        timelineSlider.max = Math.ceil(duration * 1000)
      }
      timeDisplay.id = `time-display-${i}`
      timeDisplay.style.marginLeft = '8px'
      timeDisplay.style.fontSize = '0.9rem'
      timeDisplay.style.color = '#94a7d2'
      timelineDiv.appendChild(timelineLabel)
      timelineDiv.appendChild(timelineSlider)
      timelineDiv.appendChild(timeDisplay)
      right.appendChild(timelineDiv)

      const exportBtn = document.createElement('button')
      exportBtn.textContent = 'Export WAV'
      exportBtn.onclick = () => downloadBlob(new Blob([encodeWAV(t.takes[t.activeTake || 0])], { type: 'audio/wav' }), `${t.name}.wav`)
      right.appendChild(exportBtn)

      const setActive = document.createElement('button')
      setActive.textContent = 'Use Active Take'
      setActive.onclick = () => { t.buffer = t.takes[t.activeTake || 0]; renderTrackList() }
      right.appendChild(setActive)
    } else {
      const empty = document.createElement('span')
      empty.textContent = 'No takes yet. Record to add your first take.'
      empty.style.color = '#b0bdd5'
      right.appendChild(empty)
    }

    li.appendChild(left)
    li.appendChild(right)
    trackList.appendChild(li)
  })
}

async function playBuffer(buf, track = {}, trackIndex, offset = 0) {
  if (!audioCtx) await setupAudio()
  stopTrackPlayback(trackIndex)
  const src = audioCtx.createBufferSource()
  src.buffer = buf
  const gain = audioCtx.createGain()
  gain.gain.value = track.mute ? 0 : (track.volume || 1)
  const panner = audioCtx.createStereoPanner()
  src.connect(gain)
  gain.connect(panner)
  panner.connect(monitorGain)
  panner.pan.value = typeof track.pan === 'number' ? track.pan : 0
  const latencySec = (latencyMs || 0) / 1000
  const startWhen = audioCtx.currentTime + latencySec
  src.start(startWhen, offset)
  playbackRefs.push(src)
  currentPlayingTrackIndex = trackIndex
  currentPlayingSource = src
  trackPlaybackStartTime = startWhen - offset
  if (track) track.playbackOffset = offset
  updateTrackTimeline(trackIndex, buf.duration)
}

function pauseTrackPlayback() {
  if (currentPlayingSource && currentPlayingTrackIndex !== null && tracks[currentPlayingTrackIndex]) {
    const elapsed = audioCtx.currentTime - trackPlaybackStartTime
    tracks[currentPlayingTrackIndex].playbackOffset = elapsed
    try { currentPlayingSource.stop() } catch (e) {}
    clearTrackTimeline(currentPlayingTrackIndex)
    currentPlayingSource = null
    tracks[currentPlayingTrackIndex].playbackState = 'paused'
    const display = document.getElementById(`time-display-${currentPlayingTrackIndex}`)
    if (display) display.textContent = `${formatTime(elapsed)} / ${display.textContent.split('/')[1].trim()}`
  }
}

function stopTrackPlayback(trackIndex) {
  if (currentPlayingSource) {
    try { currentPlayingSource.stop() } catch (e) {}
    currentPlayingSource = null
  }
  if (trackIndex !== null) {
    clearTrackTimeline(trackIndex)
    const track = tracks[trackIndex]
    if (track) {
      track.playbackState = null
      track.playbackOffset = 0
      const duration = track.takes && track.takes[track.activeTake] ? track.takes[track.activeTake].duration : 0
      const display = document.getElementById(`time-display-${trackIndex}`)
      if (display) display.textContent = `0:00 / ${formatTime(duration)}`
      const slider = document.getElementById(`timeline-${trackIndex}`)
      if (slider) slider.value = 0
    }
  }
  currentPlayingTrackIndex = null
}

function seekTrackPlayback(trackIndex, value) {
  const track = tracks[trackIndex]
  if (!track || !track.takes || !track.takes[track.activeTake]) return
  const seconds = value / 1000
  track.playbackOffset = seconds
  if (currentPlayingTrackIndex === trackIndex && currentPlayingSource) {
    stopTrackPlayback(trackIndex)
    playBuffer(track.takes[track.activeTake || 0], track, trackIndex, seconds)
  } else {
    const display = document.getElementById(`time-display-${trackIndex}`)
    if (display) {
      const duration = track.takes[track.activeTake || 0].duration
      display.textContent = `${formatTime(seconds)} / ${formatTime(duration)}`
    }
  }
  setStatus(`Seeking to ${formatTime(seconds)}`)
}

function updateTrackTimeline(trackIndex, duration) {
  const slider = document.getElementById(`timeline-${trackIndex}`)
  const display = document.getElementById(`time-display-${trackIndex}`)
  if (!slider || !display) return
  slider.max = Math.ceil(duration * 1000)
  clearTrackTimeline(trackIndex)
  const updateInterval = setInterval(() => {
    if (currentPlayingTrackIndex !== trackIndex || !currentPlayingSource) {
      clearTrackTimeline(trackIndex)
      return
    }
    const elapsed = audioCtx.currentTime - trackPlaybackStartTime
    if (elapsed >= duration) {
      clearTrackTimeline(trackIndex)
      stopTrackPlayback(trackIndex)
      return
    }
    slider.value = elapsed * 1000
    display.textContent = `${formatTime(elapsed)} / ${formatTime(duration)}`
  }, 100)
  trackTimelineIntervals.set(trackIndex, updateInterval)
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`
}

function clearTrackTimeline(trackIndex) {
  const interval = trackTimelineIntervals.get(trackIndex)
  if (interval) {
    clearInterval(interval)
    trackTimelineIntervals.delete(trackIndex)
  }
}

async function playAll() {
  if (!audioCtx) await setupAudio()
  const useSolo = tracks.some(t => t.solo)
  let any = false
  for (const t of tracks) {
    if (!t.buffer) continue
    if (t.mute) continue
    if (useSolo && !t.solo) continue
    await playBuffer(t.buffer, t)
    any = true
  }
  if (any) {
    stopAllBtn.disabled = false
    setStatus('Playing all tracks')
  } else {
    setStatus('No active tracks to play')
  }
}

function stopAll() {
  playbackRefs.forEach(src => { try { src.stop() } catch (e) {} })
  playbackRefs = []
  stopInstrumentalPlayback()
  stopAllBtn.disabled = true
  setStatus('Playback stopped')
}

function updateReverbIR(size) {
  if (!audioCtx) return
  const length = audioCtx.sampleRate * Math.max(0.5, size)
  const ir = audioCtx.createBuffer(2, length, audioCtx.sampleRate)
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2)
  }
  convolver.buffer = ir
}

function drawMasterMeter() {
  if (!masterAnalyser) return
  const canvas = masterMeter
  const ctx = canvas.getContext('2d')
  const data = new Uint8Array(masterAnalyser.frequencyBinCount)
  function draw() {
    masterAnalyser.getByteTimeDomainData(data)
    ctx.fillStyle = '#111'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    let sum = 0
    for (let i = 0; i < data.length; i++) sum += Math.abs(data[i] - 128)
    const rms = sum / data.length / 128
    const w = Math.max(2, rms * canvas.width)
    ctx.fillStyle = '#0f0'
    ctx.fillRect(0, 0, w, canvas.height)
    requestAnimationFrame(draw)
  }
  draw()
}

function updateCompressor() {
  if (!compressor) return
  compressor.threshold.value = parseFloat(compThreshold.value)
  compressor.ratio.value = parseFloat(compRatio.value)
}

async function handleIRUpload(e) {
  const file = e.target.files[0]
  if (!file) return
  const array = await file.arrayBuffer()
  if (!audioCtx) await setupAudio()
  audioCtx.decodeAudioData(array, (buf) => { convolver.buffer = buf }, (err) => console.error(err))
}

async function handleInstrumentalUpload(e) {
  const file = e.target.files[0]
  if (!file) return
  const array = await file.arrayBuffer()
  if (!audioCtx) await setupAudio()
  if (instrumentalPlaying) stopInstrumentalPlayback()
  const buf = await audioCtx.decodeAudioData(array.slice(0))
  instrumentalBuffer = buf
  createOrUpdateInstrumentalTrack(buf, file.name)
  playInstrumentalBtn.disabled = false
  assignInstrumentalBtn.disabled = false
  instrumentalStatus.textContent = `Loaded beat: ${file.name}`
  setStatus(`Loaded instrumental: ${file.name}`)
}

function createOrUpdateInstrumentalTrack(buffer, name) {
  const existingIndex = tracks.findIndex(t => t.isInstrumental)
  const trackName = name ? `Instrumental: ${name}` : 'Instrumental Beat'
  const track = {
    name: trackName,
    buffer,
    takes: [buffer],
    activeTake: 0,
    volume: 1,
    pan: 0,
    mute: false,
    solo: false,
    isInstrumental: true
  }
  if (existingIndex >= 0) {
    tracks[existingIndex] = track
  } else {
    tracks.unshift(track)
    if (armedTrack !== undefined && armedTrack >= 0) armedTrack++
  }
  updateInstrumentalUI(track)
  renderTrackList()
}

function updateInstrumentalUI(track) {
  instrumentalTrackInfo.textContent = track ? `${track.name} loaded` : 'No beat assigned'
  playInstrumentalBtn.disabled = !track
  assignInstrumentalBtn.disabled = !track
  stopInstrumentalBtn.disabled = !track
  removeInstrumentalBtn.disabled = !track
  if (listenBothBtn) listenBothBtn.disabled = !track
  if (listenBeatBtn) listenBeatBtn.disabled = !track
  if (listenVoiceBtn) listenVoiceBtn.disabled = !track
}

function toggleInstrumentalPlayback() {
  if (!instrumentalBuffer) return
  if (instrumentalPlaying) {
    stopInstrumentalPlayback()
  } else {
    playInstrumental()
  }
}

async function playInstrumental() {
  if (!instrumentalBuffer) return
  if (!audioCtx) await setupAudio()
  if (instrumentalSource) stopInstrumentalPlayback()
  instrumentalSource = audioCtx.createBufferSource()
  instrumentalSource.buffer = instrumentalBuffer
  instrumentalSource.loop = true
  const gain = audioCtx.createGain()
  gain.gain.value = 1
  instrumentalSource.connect(gain)
  gain.connect(beatGain)
  const startWhen = audioCtx.currentTime + (latencyMs / 1000)
  instrumentalSource.start(startWhen)
  instrumentalPlaying = true
  if (playInstrumentalBtn) playInstrumentalBtn.textContent = 'Pause Beat'
  setStatus('Instrumental playback started')
}

function stopInstrumentalPlayback() {
  if (instrumentalSource) {
    try { instrumentalSource.stop() } catch (e) {}
    instrumentalSource = null
  }
  instrumentalPlaying = false
  if (playInstrumentalBtn) playInstrumentalBtn.textContent = 'Play Beat'
}

function setListenMode(mode) {
  listenMode = mode
  if (!voiceGain || !beatGain) return
  if (mode === 'both') {
    voiceGain.gain.value = 1
    beatGain.gain.value = 1
  } else if (mode === 'beat') {
    voiceGain.gain.value = 0
    beatGain.gain.value = 1
  } else if (mode === 'voice') {
    voiceGain.gain.value = 1
    beatGain.gain.value = 0
  }
  if (listenBothBtn) listenBothBtn.disabled = (mode === 'both')
  if (listenBeatBtn) listenBeatBtn.disabled = (mode === 'beat')
  if (listenVoiceBtn) listenVoiceBtn.disabled = (mode === 'voice')
  setStatus(`Listen mode: ${mode}`)
}

function removeInstrumental() {
  const index = tracks.findIndex(t => t.isInstrumental)
  if (index >= 0) tracks.splice(index, 1)
  instrumentalBuffer = null
  stopInstrumentalPlayback()
  updateInstrumentalUI(null)
  renderTrackList()
  setStatus('Instrumental beat removed')
}

function assignInstrumentalToArmedTrack() {
  if (!instrumentalBuffer) return setStatus('Load a beat first')
  const targetIndex = (tracks[armedTrack] && !tracks[armedTrack].isInstrumental) ? armedTrack : tracks.findIndex(t => !t.isInstrumental)
  if (targetIndex === -1) {
    addTrack()
    return assignInstrumentalToArmedTrack()
  }
  const targetTrack = tracks[targetIndex]
  if (!targetTrack.takes) targetTrack.takes = []
  targetTrack.takes.push(instrumentalBuffer)
  targetTrack.activeTake = targetTrack.takes.length - 1
  targetTrack.buffer = instrumentalBuffer
  renderTrackList()
  setStatus(`Added beat to ${targetTrack.name}`)
}

async function startRecording() {
  startBtn.disabled = true
  stopBtn.disabled = false
  playAllBtn.disabled = true
  stopAllBtn.disabled = true

  if (!audioCtx) await setupAudio()
  if (instrumentalBuffer && !instrumentalPlaying) await playInstrumental()
  if (tracks.length === 0) addTrack()
  const constraints = { audio: selectedInputDeviceId ? { deviceId: { exact: selectedInputDeviceId } } : true }
  const stream = await navigator.mediaDevices.getUserMedia(constraints)
  micStream = stream
  sourceNode = audioCtx.createMediaStreamSource(stream)
  setStatus(`Recording into ${tracks[armedTrack] ? tracks[armedTrack].name : 'Track 1'}`)

  let nodeChainEnd = sourceNode
  if (compressOn.checked) {
    nodeChainEnd.connect(compressor)
    nodeChainEnd = compressor
  }
  if (reverbOn.checked) {
    nodeChainEnd.connect(convolver)
    nodeChainEnd = convolver
  }
  const mediaDest = audioCtx.createMediaStreamDestination()
  nodeChainEnd.connect(mediaDest)
  nodeChainEnd.connect(voiceGain)
  voiceGain.connect(monitorGain)

  destStream = mediaDest.stream

  recordedBlobs = []
  mediaRecorder = new MediaRecorder(destStream)
  mediaRecorder.ondataavailable = (e) => { if (e.data && e.data.size) recordedBlobs.push(e.data) }
  mediaRecorder.onstop = onRecordingStop
  mediaRecorder.start()
}

function stopRecording() {
  startBtn.disabled = false
  stopBtn.disabled = true
  playAllBtn.disabled = false
  if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop()
  if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null }
  setStatus('Recording stopped')
}

async function onRecordingStop() {
  const blob = new Blob(recordedBlobs, { type: 'audio/webm' })
  const arrayBuffer = await blob.arrayBuffer()
  const decoded = await audioCtx.decodeAudioData(arrayBuffer)

  // store into armed track as a take
  if (!tracks[armedTrack].takes) tracks[armedTrack].takes = []
  tracks[armedTrack].takes.push(decoded)
  tracks[armedTrack].activeTake = tracks[armedTrack].takes.length - 1
  tracks[armedTrack].buffer = decoded
  renderTrackList()

  // also add to recordings list for quick listening
  const url = URL.createObjectURL(blob)
  const li = document.createElement('li')
  const wrapper = document.createElement('div')
  wrapper.style.display = 'flex'
  wrapper.style.alignItems = 'center'
  wrapper.style.gap = '12px'
  
  const audio = document.createElement('audio')
  audio.controls = true
  audio.src = url
  audio.style.flex = '1'
  wrapper.appendChild(audio)
  
  const menuBtn = document.createElement('button')
  menuBtn.textContent = '⋮'
  menuBtn.style.padding = '6px 10px'
  menuBtn.style.fontSize = '1.2rem'
  menuBtn.style.minWidth = 'auto'
  
  const menu = document.createElement('div')
  menu.style.display = 'none'
  menu.style.position = 'absolute'
  menu.style.background = 'rgba(20, 26, 40, 0.95)'
  menu.style.border = '1px solid rgba(255,255,255,0.12)'
  menu.style.borderRadius = '8px'
  menu.style.minWidth = '140px'
  menu.style.zIndex = '1000'
  menu.style.marginTop = '4px'
  
  const copyOpt = document.createElement('div')
  copyOpt.textContent = 'Copy'
  copyOpt.style.padding = '10px 12px'
  copyOpt.style.cursor = 'pointer'
  copyOpt.style.borderBottom = '1px solid rgba(255,255,255,0.08)'
  copyOpt.onmouseover = () => copyOpt.style.background = 'rgba(92, 148, 255, 0.2)'
  copyOpt.onmouseout = () => copyOpt.style.background = ''
  copyOpt.onclick = () => {
    const a = document.createElement('a')
    a.href = url
    a.download = `recording-${Date.now()}.webm`
    a.click()
    menu.style.display = 'none'
  }
  
  const deleteOpt = document.createElement('div')
  deleteOpt.textContent = 'Delete'
  deleteOpt.style.padding = '10px 12px'
  deleteOpt.style.cursor = 'pointer'
  deleteOpt.style.color = '#ff6b6b'
  deleteOpt.onmouseover = () => deleteOpt.style.background = 'rgba(255, 107, 107, 0.2)'
  deleteOpt.onmouseout = () => deleteOpt.style.background = ''
  deleteOpt.onclick = () => {
    li.remove()
    menu.style.display = 'none'
  }
  
  menu.appendChild(copyOpt)
  menu.appendChild(deleteOpt)
  
  const menuContainer = document.createElement('div')
  menuContainer.style.position = 'relative'
  menuBtn.onclick = () => {
    menu.style.display = menu.style.display === 'none' ? 'block' : 'none'
  }
  menuContainer.appendChild(menuBtn)
  menuContainer.appendChild(menu)
  wrapper.appendChild(menuContainer)
  
  li.appendChild(wrapper)
  recordList.appendChild(li)
}

function encodeWAV(audioBuffer) {
  const numChannels = audioBuffer.numberOfChannels
  const sampleRate = audioBuffer.sampleRate
  const length = audioBuffer.length * numChannels * 2 + 44
  const buffer = new ArrayBuffer(length)
  const view = new DataView(buffer)
  function writeString(view, offset, string) { for (let i = 0; i < string.length; i++) view.setUint8(offset + i, string.charCodeAt(i)) }
  writeString(view, 0, 'RIFF')
  view.setUint32(4, 36 + audioBuffer.length * numChannels * 2, true)
  writeString(view, 8, 'WAVE')
  writeString(view, 12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, numChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, sampleRate * numChannels * 2, true)
  view.setUint16(32, numChannels * 2, true)
  view.setUint16(34, 16, true)
  writeString(view, 36, 'data')
  view.setUint32(40, audioBuffer.length * numChannels * 2, true)
  let offset = 44
  const interleaved = new Float32Array(audioBuffer.length * numChannels)
  for (let i = 0; i < audioBuffer.length; i++) for (let ch = 0; ch < numChannels; ch++) interleaved[i * numChannels + ch] = audioBuffer.getChannelData(ch)[i]
  for (let i = 0; i < interleaved.length; i++) {
    let s = Math.max(-1, Math.min(1, interleaved[i]))
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true)
    offset += 2
  }
  return buffer
}

function downloadBlob(blob, filename) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
}

function exportProject() {
  const proj = {
    projectName,
    latencyMs,
    tracks: [],
    lyrics: lyricsArea.value
  }
  tracks.forEach(t => {
    if (!t.takes || t.takes.length === 0) {
      proj.tracks.push({ name: t.name, takes: [], activeTake: 0, volume: t.volume || 1, pan: t.pan || 0, mute: t.mute || false, solo: t.solo || false, isInstrumental: t.isInstrumental || false })
      return
    }
    const takes = []
    for (let k = 0; k < t.takes.length; k++) {
      const tb = t.takes[k]
      const wav = encodeWAV(tb)
      const uint = new Uint8Array(wav)
      const b64 = arrayBufferToBase64(uint)
      takes.push({ wav: b64, sampleRate: tb.sampleRate, channels: tb.numberOfChannels })
    }
    proj.tracks.push({
      name: t.name,
      takes,
      activeTake: t.activeTake || 0,
      volume: t.volume || 1,
      pan: t.pan || 0,
      mute: t.mute || false,
      solo: t.solo || false,
      isInstrumental: t.isInstrumental || false
    })
  })
  const blob = new Blob([JSON.stringify(proj)], { type: 'application/json' })
  downloadBlob(blob, `${projectName.replace(/[^a-zA-Z0-9-_]/g, '_') || 'project'}.json`)
  return proj
}

function arrayBufferToBase64(buffer) {
  let binary = ''
  const len = buffer.byteLength
  for (let i = 0; i < len; i++) binary += String.fromCharCode(buffer[i])
  return btoa(binary)
}

function base64ToArrayBuffer(base64) {
  const binary = atob(base64)
  const len = binary.length
  const bytes = new Uint8Array(len)
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i)
  return bytes.buffer
}

async function importProject(e) {
  const file = e.target.files[0]
  if (!file) return
  const text = await file.text()
  const proj = JSON.parse(text)
  projectName = proj.projectName || 'Imported Project'
  updateProjectTitle(projectName)
  if (typeof proj.latencyMs === 'number') setLatencyMs(proj.latencyMs)
  tracks = []
  for (let i = 0; i < proj.tracks.length; i++) {
    const t = proj.tracks[i]
    if (!t) { tracks.push({ name: `Track ${i+1}`, takes: [] }); continue }
    const takes = []
    for (let k = 0; k < t.takes.length; k++) {
      const tb = t.takes[k]
      const ab = base64ToArrayBuffer(tb.wav)
      if (!audioCtx) await setupAudio()
      const buf = await audioCtx.decodeAudioData(ab.slice(0))
      takes.push(buf)
    }
    tracks.push({
      name: t.name || `Track ${i+1}`,
      takes,
      activeTake: t.activeTake || 0,
      volume: t.volume || 1,
      pan: t.pan || 0,
      mute: t.mute || false,
      solo: t.solo || false,
      isInstrumental: t.isInstrumental || false,
      buffer: takes[t.activeTake || 0]
    })
  }
  lyricsArea.value = proj.lyrics || ''
  renderTrackList()
}

async function saveSession() {
  if (projectNameInput) setProjectName(projectNameInput.value)
  const proj = exportProject()
  const safeName = projectName.replace(/[^a-zA-Z0-9-_]+/g, '_') || 'project'
  const jsonStr = JSON.stringify(proj, null, 2)
  
  // Try Capacitor Filesystem first (Android)
  if (typeof Capacitor !== 'undefined' && Capacitor.isPluginAvailable('Filesystem')) {
    try {
      const dir = await Capacitor.Plugins.Filesystem.getUri({ path: 'ari-sessions', directory: 'Documents' })
      const fileName = `${safeName}.json`
      await Capacitor.Plugins.Filesystem.writeFile({
        path: `ari-sessions/${fileName}`,
        data: jsonStr,
        directory: 'Documents',
        encoding: 'utf8'
      })
      setStatus(`Session saved: ${fileName}`)
      alert(`Session saved to Documents/ari-sessions/${fileName}`)
      return
    } catch (err) {
      console.warn('Capacitor Filesystem save failed, falling back to download:', err)
    }
  }
  
  // Fallback: browser download
  const blob = new Blob([jsonStr], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${safeName}.json`
  a.click()
  setStatus(`Session downloaded: ${safeName}.json`)
}

async function loadSession() {
  // Create hidden file input for browser fallback
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    try {
      const text = await file.text()
      await _loadProjectFromJSON(text)
    } catch (err) {
      alert(`Error loading project: ${err.message}`)
    }
  }
  input.click()
}

// Helper to load project data from JSON string
async function _loadProjectFromJSON(jsonStr) {
  const proj = JSON.parse(jsonStr)
  projectName = proj.projectName || 'Imported Project'
  updateProjectTitle(projectName)
  if (typeof proj.latencyMs === 'number') setLatencyMs(proj.latencyMs)
  tracks = []
  for (let i = 0; i < proj.tracks.length; i++) {
    const t = proj.tracks[i]
    if (!t) { tracks.push({ name: `Track ${i+1}`, takes: [] }); continue }
    const takes = []
    for (let k = 0; k < t.takes.length; k++) {
      const tb = t.takes[k]
      const ab = base64ToArrayBuffer(tb.wav)
      if (!audioCtx) await setupAudio()
      const buf = await audioCtx.decodeAudioData(ab.slice(0))
      takes.push(buf)
    }
    tracks.push({
      name: t.name || `Track ${i+1}`,
      takes,
      activeTake: t.activeTake || 0,
      volume: t.volume || 1,
      pan: t.pan || 0,
      mute: t.mute || false,
      solo: t.solo || false,
      isInstrumental: t.isInstrumental || false,
      buffer: takes[t.activeTake || 0]
    })
  }
  lyricsArea.value = proj.lyrics || ''
  renderTrackList()
  setStatus(`Project loaded: ${projectName}`)
}

async function loadIRFile(file) {
  const array = await file.arrayBuffer()
  if (!audioCtx) await setupAudio()
  const buf = await audioCtx.decodeAudioData(array)
  const li = document.createElement('li')
  li.textContent = file.name
  li.onclick = () => { convolver.buffer = buf }
  irList.appendChild(li)
}


async function autoProcess(mode) {
  if (tracks.length === 0) return alert('No tracks')
  // simple mixdown of all existing track buffers into offline context and apply basic mastering
  const buffers = tracks.filter(t => t.buffer).map(t => t.buffer)
  if (buffers.length === 0) return alert('No audio to process')
  const length = Math.max(...buffers.map(b => b.length))
  const sr = buffers[0].sampleRate
  // use advancedMaster to create a processed buffer
  const mix = await mixdownBuffers(buffers, length, sr)
  if (mode === 'mix') {
    tracks.push({ name: `Mix ${tracks.length+1}`, takes: [mix], activeTake: 0, buffer: mix })
    renderTrackList()
  } else if (mode === 'master') {
    const mastered = await advancedMaster(mix)
    tracks.push({ name: `Master ${tracks.length+1}`, takes: [mastered], activeTake: 0, buffer: mastered })
    renderTrackList()
  }
}

async function mixdownBuffers(buffers, length, sr) {
  const offline = new OfflineAudioContext(2, length, sr)
  buffers.forEach((b) => {
    const src = offline.createBufferSource()
    src.buffer = b
    const g = offline.createGain()
    g.gain.value = 1
    src.connect(g)
    g.connect(offline.destination)
    src.start()
  })
  const rendered = await offline.startRendering()
  return rendered
}

async function advancedMaster(inputBuffer) {
  const sr = inputBuffer.sampleRate
  const length = inputBuffer.length
  const offline = new OfflineAudioContext(2, length, sr)

  const src = offline.createBufferSource()
  src.buffer = inputBuffer

  // split into three bands
  const lowFilter = offline.createBiquadFilter(); lowFilter.type = 'lowpass'; lowFilter.frequency.value = 250
  const midHighPass = offline.createBiquadFilter(); midHighPass.type = 'highpass'; midHighPass.frequency.value = 200
  const midLowPass = offline.createBiquadFilter(); midLowPass.type = 'lowpass'; midLowPass.frequency.value = 4000
  const highFilter = offline.createBiquadFilter(); highFilter.type = 'highpass'; highFilter.frequency.value = 3000

  // compressors per band
  const compLow = offline.createDynamicsCompressor(); compLow.threshold.value = -18; compLow.ratio.value = 3
  const compMid = offline.createDynamicsCompressor(); compMid.threshold.value = -20; compMid.ratio.value = 3
  const compHigh = offline.createDynamicsCompressor(); compHigh.threshold.value = -22; compHigh.ratio.value = 2

  // routing: src -> lowFilter -> compLow -> dest
  // and src -> mid chain -> compMid -> dest
  // and src -> highFilter -> compHigh -> dest
  const split1 = offline.createGain()
  const split2 = offline.createGain()
  src.connect(split1); src.connect(split2)

  split1.connect(lowFilter); lowFilter.connect(compLow); compLow.connect(offline.destination)

  split2.connect(midHighPass); midHighPass.connect(midLowPass); midLowPass.connect(compMid); compMid.connect(offline.destination)

  split2.connect(highFilter); highFilter.connect(compHigh); compHigh.connect(offline.destination)

  src.start()
  const rendered = await offline.startRendering()

  // simple limiter/normalization on rendered buffer
  let peak = 0
  for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
    const data = rendered.getChannelData(ch)
    for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]))
  }
  const target = 0.98
  const gain = (peak > 0) ? (target / peak) : 1
  for (let ch = 0; ch < rendered.numberOfChannels; ch++) {
    const data = rendered.getChannelData(ch)
    for (let i = 0; i < data.length; i++) {
      let s = data[i] * gain
      // soft clip
      if (s > 1) s = 1
      if (s < -1) s = -1
      data[i] = s
    }
  }
  return rendered
}

renderTrackList()
