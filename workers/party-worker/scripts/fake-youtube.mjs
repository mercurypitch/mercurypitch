// A stand-in for YouTube's IFrame API, served in place of
// https://www.youtube.com/iframe_api so the TV page runs headless with no
// network video. loadVideoById reports PLAYING after 80 ms unless
// window.__stall is set, and refuses the video with the error in
// window.__refuse, if there is one. play and pause report their states. window.__end()
// plays the video to its end, window.__press('pause') and ('play') are a hand
// on the player's own buttons.
export const FAKE_YT = `(function () {
  function Player(id, opts) {
    var el = document.getElementById(id)
    var frame = document.createElement('iframe')
    frame.id = id
    frame.setAttribute('srcdoc', '<body style="margin:0;background:#111"></body>')
    el.parentNode.replaceChild(frame, el)
    var state = -1
    function emit(s) { state = s; if (opts.events && opts.events.onStateChange) opts.events.onStateChange({ data: s, target: api }) }
    var api = {
      getPlayerState: function () { return state },
      getCurrentTime: function () { return 0 }, getDuration: function () { return 200 }, getVolume: function () { return 100 },
      getIframe: function () { return frame }, getVideoUrl: function () { return '' }, isMuted: function () { return false },
      loadVideoById: function () {
        state = -1
        var refuses = window.__refuse
        if (refuses) setTimeout(function () { opts.events.onError({ data: refuses, target: api }) }, 80)
        else if (!window.__stall) setTimeout(function () { emit(1) }, 80)
      },
      playVideo: function () { setTimeout(function () { emit(1) }, 30) },
      pauseVideo: function () { setTimeout(function () { emit(2) }, 30) },
      stopVideo: function () { state = 5 }, mute: function () {}, unMute: function () {}, setVolume: function () {}, destroy: function () {}
    }
    window.__end = function () { emit(0) }
    window.__press = function (what) { emit(what === 'pause' ? 2 : 1) }
    var real = api
    api = new Proxy(real, { get: function (t, k) { return k in t ? t[k] : function () { return 0 } } })
    setTimeout(function () { if (opts.events && opts.events.onReady) opts.events.onReady({ target: api }) }, 50)
    return api
  }
  window.YT = { Player: Player, PlayerState: { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 }, loaded: 1 }
  if (typeof window.onYouTubeIframeAPIReady === 'function') window.onYouTubeIframeAPIReady()
})()`
