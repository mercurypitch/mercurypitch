// ============================================================
// What each of localStorage's keys holds, and what a reset calls it
// ============================================================
//
// "Clear Settings & Practice" and the crash screen's "Reset App Data" remove
// every key the app ever wrote but the few in clear-settings.ts. Their
// questions have to name what goes. This is the list the two are held to:
// `storage-keys.ts` finds the keys in the source, and
// `reset-question.test.tsx` fails for a key that is not here, and for a kind
// here that a question leaves out.
//
// A new key goes under what it holds. Ask one thing: has a singer made it,
// or earned it? Then it has a kind of its own, with its words in the
// questions. `settings` is what somebody chose, and `notes` what the app
// keeps for itself; neither is a loss anybody would look for.
//
// `*` stands for the part the code fills in: a song, a day, an account.

export const WHAT_KEYS_HOLD = {
  /** Who the singer is. Every reset but the factory one keeps them. */
  identity: ['mp:*'],

  /** Made by the singer: SINGERS_OWN_KEYS. The crash screen takes these too. */
  melodies: [
    'pitchperfect_library',
    'pitchperfect_seeded',
    'pitchperfect_guitar_songs',
  ],

  practiceHistory: [
    'mercurypitch.guitar-doctor-history.v1',
    'mercurypitch.guitar-score-history.v1',
    'mercurypitch_ear_calibrations',
    'mercurypitch_ear_confusions',
    'mercurypitch_ear_items',
    'mercurypitch_ear_items_reseed',
    'mercurypitch_ear_merc_today',
    'mercurypitch_ear_ratings',
    'mercurypitch_ear_readings',
    'mercurypitch_ear_sprint',
    'mercurypitch_ear_sprint_days',
    'mercurypitch_exercise_difficulty',
    'mercurypitch_exercise_difficulty_adjusted_at',
    'mercurypitch_exercise_history',
    'mp_daily_routine',
    'mp_daily_routine_recent',
    'mp_path_progress',
    'mp_practice_ms_*',
    'mp_streak_counted_*',
    // Each account's own copy of the lists and bests above and below.
    'mp_sync_progress:*',
    'mp_warm_up_opened',
    'mp_warm_up_today',
    'pitchperfect_session_history',
    'pitchperfect_sing_takes',
    'pitchperfect_warm_up_days',
  ],

  scores: [
    'glass.baseline.v1',
    // Glassworks: the glasses broken and the rooms opened.
    'mercurypitch:glass-adventure:*',
    'mercurypitch:guitar-night:first-win:v1',
    'mercurypitch:guitar-night:note-hunt:v1',
    'mp_challenge_trace_v2_*',
    'pitchperfect_echo_stars_bests',
    'pitchperfect_first_note_bests',
    'pitchperfect_harmony_bests',
    'pitchperfect_home_note_bests',
    'pitchperfect_kn_verse_best',
    'pitchperfect_leap_bests',
    'pitchperfect_lip_roll_bests',
    'pitchperfect_long_note_lantern_bests',
    'pitchperfect_ng_slides_bests',
  ],

  voiceprints: [
    'mercurypitch.voiceprints.adoptDecline.v1',
    'mercurypitch.voiceprints.v1',
    'mirror.attempts.v1',
    'mirror.baseline.v1',
    'mirror.checkpoint.v1',
  ],

  /** The lesson pages: what was answered, done and visited. */
  lessonProgress: ['fyp-*'],

  customScales: [
    'pitchperfect_active_custom_scale',
    'pitchperfect_custom_scales',
  ],

  annotations: ['pitchperfect_annotations'],

  /** Words timed by hand in the studio and not yet saved to the song. */
  lyricTimings: ['lyrics_gen_v1_*'],

  /** The first visit's answers, and what was opened of the plan they made. */
  plan: [
    'mp.plan.card.dismissed.v1',
    'mp.plan.card.slot.v1',
    'mp.plan.opened.v1',
    // Without its version: the word itself stands nowhere outside the plan,
    // and the native bundle is checked by that (build-plan.test.ts).
    'mp.plan.text.*',
    'pitchperfect_plan_v1',
  ],

  settings: [
    'analysis_open_spectrum',
    'analysis_open_trace',
    'audio-io:input-device',
    'glass.fx.v1',
    'gp-tab3d-gizmo',
    'gp-tab3d-hud-dock',
    'gp-tab3d-input-monitor',
    'guitar-chords-after-stop-v1',
    'guitar-live-chords-v1',
    'guitar-night-amp-settings-v2',
    'guitar-night-camera-preset-v1',
    'guitar-night-effects-v1',
    'guitar-night-flow-presentation-v1',
    'guitar-night-free-play-note-v1',
    'guitar-night-handedness-v1',
    'guitar-night-score-debug-dock',
    'guitar-night-score-tuning',
    'guitar-night-secondary-part-collapsed-v1',
    'guitar-night-secondary-part-layout-v1',
    'guitar-night-sheet-zoom-v1',
    'guitar-night-song-mixes-v1',
    'guitar-night-tab-size-v1',
    'guitar-night-tab-zoom-v1',
    'guitar-recording-live-notes-v1',
    'karaoke-room-background-play',
    'karaoke-room-picture-in-picture',
    'karaoke-room-pinned',
    'karaoke-room-play-next',
    'karaoke_toolbar_position',
    'km-add-open',
    'km-add-view',
    'km-compact-items',
    'merc-dock-corner',
    'mercurypitch.guitar-night.score-click.v1',
    'mercurypitch.guitar-night.score-count-in.v1',
    'mercurypitch.guitar-night.score-mix-volume.v1',
    'mercurypitch.rooms.guitarListens',
    'mercurypitch.rooms.hearMine',
    'mercurypitch.rooms.noteNames',
    'mercurypitch.rooms.pianoListens',
    'mercurypitch.session-drummer.v1',
    'mercurypitch.studio.input-channels',
    'mercurypitch.studio.lane-height',
    'mercurypitch.studio.lane-inputs',
    'mercurypitch.studio.mix-desk-height.v1',
    'mercurypitch.studio.note-editor-height.v1',
    'mercurypitch.studio.playbackQuality',
    'mercurypitch.studio.recording',
    'mercurypitch.studio.storage',
    'mercurypitch_drum_feel',
    'mercurypitch_ear_answer_modes',
    'mercurypitch_ear_auto_advance',
    'mercurypitch_ear_home_mode',
    'mercurypitch_ear_info_open',
    'mercurypitch_ear_reveal_hold_ms',
    'mercurypitch_guitar_drum_sound_v1',
    'mercurypitch_mic_latency_path',
    'mp-*-control-dock',
    'mp-*-control-hidden',
    'mp-*-control-x',
    'mp.consent.v1',
    'mp.drumNight.kit.v1',
    'mp.drumNight.midiMapping.v2',
    'mp.guitarInputDevice',
    'mp.guitarNight.inputProfile',
    'mp.guitarNight.midiInput',
    'mp.guitarOutputDevice',
    'mp.navCollapsedGroups',
    'mp.usageCounts.v1',
    'mp_admin_console_side',
    'mp_daily_routine_prefs',
    'mp_device_override',
    'mp_ear_lab_reminder',
    'mp_experimental_features',
    'mp_first_note_source',
    'mp_first_note_words',
    'mp_harmony_way',
    'mp_jam_audio_profile',
    'mp_jam_input_device',
    'mp_jam_input_label',
    'mp_jam_monitor_channel',
    'mp_jam_relay_only',
    'mp_karaoke_song_keys',
    'mp_language',
    'mp_mixer_midi_view',
    'mp_path_free_roam',
    'mp_path_view',
    'mp_tv_stage_offset_ms',
    'pitch_test_mode',
    'pitchperfect_*_background',
    'pitchperfect_accuracy_percent',
    'pitchperfect_accuracy_tier',
    'pitchperfect_adsr',
    'pitchperfect_bpm',
    'pitchperfect_break_interval_min',
    'pitchperfect_character',
    'pitchperfect_character_sounds',
    'pitchperfect_chord_stacker_chords',
    'pitchperfect_chord_stacker_inversions',
    'pitchperfect_color_code_notes',
    'pitchperfect_compose_hints',
    'pitchperfect_count_in',
    'pitchperfect_developer_console',
    'pitchperfect_drone_intonation_tuning',
    'pitchperfect_ear_click_voice',
    'pitchperfect_ear_room_glass',
    'pitchperfect_ear_volume',
    'pitchperfect_echo_stars_root',
    'pitchperfect_exercise_timer',
    'pitchperfect_exercise_tracker',
    'pitchperfect_flame_mode',
    'pitchperfect_font',
    'pitchperfect_gn_room_glass',
    'pitchperfect_grid',
    'pitchperfect_guitar_take_keep_prompt_disabled_v1',
    'pitchperfect_hide_controls_while_singing',
    'pitchperfect_jam_alpha',
    'pitchperfect_jam_lane_zoom',
    'pitchperfect_jam_lyrics_align',
    'pitchperfect_jam_lyrics_scale',
    'pitchperfect_jam_more_controls',
    'pitchperfect_jam_split_stacked',
    'pitchperfect_jam_split_wide',
    'pitchperfect_karaoke_auto_index_shazam',
    'pitchperfect_karaoke_key_keep_drums',
    'pitchperfect_kn_lyrics_align',
    'pitchperfect_kn_rail_collapsed',
    'pitchperfect_kn_stage_alpha',
    'pitchperfect_kn_view',
    'pitchperfect_kn_workspace_prefs',
    'pitchperfect_lip_roll_note',
    'pitchperfect_long_note_lantern_note',
    'pitchperfect_lyrics_align',
    'pitchperfect_lyrics_timing_offset_ms',
    'pitchperfect_mic_wave_visible',
    'pitchperfect_mixer_music_level',
    'pitchperfect_mixer_strip_view',
    'pitchperfect_ng_slides_note',
    'pitchperfect_night_audio_*',
    'pitchperfect_note_reading_answer',
    'pitchperfect_note_reading_clef',
    'pitchperfect_pane_layout',
    'pitchperfect_performance_mode',
    'pitchperfect_piano_night_ambience',
    'pitchperfect_piano_night_character',
    'pitchperfect_piano_night_count_in',
    'pitchperfect_piano_night_instrument',
    'pitchperfect_piano_night_master_volume',
    'pitchperfect_piano_night_practice_speed',
    'pitchperfect_piano_night_show_falling_touches',
    'pitchperfect_piano_night_stage_motion',
    'pitchperfect_pitch_algorithm',
    'pitchperfect_pitch_buffer_size',
    'pitchperfect_playback_speed',
    'pitchperfect_pn_room_glass',
    'pitchperfect_practice_interval_min',
    'pitchperfect_practice_scope',
    'pitchperfect_practice_timer',
    'pitchperfect_reverb',
    'pitchperfect_room_guitar',
    'pitchperfect_room_piano',
    'pitchperfect_score_mode',
    'pitchperfect_sensitivity_position',
    'pitchperfect_sensitivity_preset',
    'pitchperfect_settings',
    'pitchperfect_shazam_auto',
    'pitchperfect_shazam_debug',
    'pitchperfect_shazam_include_melodies',
    'pitchperfect_shazam_include_stems',
    'pitchperfect_shazam_threshold',
    'pitchperfect_sheet_mode',
    'pitchperfect_show_focus_ball',
    'pitchperfect_show_history_panel',
    'pitchperfect_show_lyric_labels',
    'pitchperfect_show_lyric_note_labels',
    'pitchperfect_show_mascot',
    'pitchperfect_show_mic_line',
    'pitchperfect_show_note_labels',
    'pitchperfect_show_pitch_display',
    'pitchperfect_show_playback_ball',
    'pitchperfect_show_playback_setup_label',
    'pitchperfect_show_playhead',
    'pitchperfect_show_practice_result_popup',
    'pitchperfect_show_score_diff_bars',
    'pitchperfect_show_stats',
    'pitchperfect_show_user_note_labels',
    'pitchperfect_sidebar_collapsed',
    'pitchperfect_sidebar_note_list_visible_v2',
    'pitchperfect_sight_singing_clef',
    'pitchperfect_sight_singing_names',
    'pitchperfect_sing_in_time_click',
    'pitchperfect_sing_in_time_names',
    'pitchperfect_sing_mic_on_arrival',
    'pitchperfect_sing_per_note_burn',
    'pitchperfect_sing_room_glass',
    'pitchperfect_singing_hud_mobile',
    'pitchperfect_stem_denoise',
    'pitchperfect_swipe_nav',
    'pitchperfect_theme',
    'pitchperfect_theme_auto_day',
    'pitchperfect_theme_auto_night',
    'pitchperfect_theme_source',
    'pitchperfect_ui_mode',
    'pitchperfect_uvr-force-webgpu',
    'pitchperfect_uvr-processing-mode',
    'pitchperfect_uvr_band_split',
    'pitchperfect_vocal_range',
    'pitchperfect_voice_control_enabled',
    'pitchperfect_voice_engine',
    'pitchperfect_voice_wake_word_while_playing',
    'pitchperfect_warmup_guide_muted',
    'pitchperfect_whisper_gain',
    'pitchperfect_whisper_interval',
    'pitchperfect_workspace_prefs',
    'sidebar-*-open',
    'sm-karaoke-playlist-sidebar',
    'sm-mic-monitor-enabled',
    'sm-mic-monitor-volume',
    'sm-zen-autoplay',
    'sm-zen-lyrics-size',
    'sm-zen-note-glyphs',
    'uvr-playlist-gallery-open',
    'uvr-session-gallery-open',
  ],

  /** What was shown already, where somebody was, what waits to be sent, what
   *  a microphone's delay measured, and copies of what is kept elsewhere. */
  notes: [
    'earQuiz.funnel.v1',
    'feedback-survey.funnel.v1',
    'guide.funnel.v1',
    'karaoke-room-import-sending',
    'karaoke-room-imports',
    'karaoke-room-last-song',
    'karaoke-room-new-songs',
    'kn.funnel.*',
    'mercurypitch.accountNudges.v1',
    'mercurypitch.checkup.notThisWeek.v1',
    'mercurypitch.demoLyricsSeed.v1*',
    'mercurypitch.localProgressNotice.firstSeen.v1',
    'mercurypitch.localProgressNotice.v1',
    'mercurypitch.studio.playbackBenchmark',
    'mercurypitch:chunk-reload-at',
    'mercurypitch:voice-local-model-attempt',
    'mercurypitch_ear_quiz_offer',
    'mercurypitch_legacy_db_cleaned',
    'mercurypitch_mic_holder',
    'mirror.acquisition.v1',
    'mirror.clientId.issuedAt.v1',
    'mirror.clientId.v1',
    'mirror.funnel.v1',
    'mirror.howto.v1',
    'mp-stale-reload-at',
    'mp.analytics.clientId.v1',
    'mp.firstLight.deferred.v1',
    'mp.first_value.v1',
    'mp.internal.v1',
    'mp.launchGift.announced.v1',
    'mp.launchGift.expected.v1',
    'mp.launchOffer.rewardSeen.v1',
    'mp.storage_persist_prompted.*',
    'mp_echo_demo_seen',
    'mp_first_note_demo_seen',
    // What the phone read of a song, which it can read again.
    'mp_first_note_own_entries',
    'mp_harmony_demo_seen',
    'mp_home_note_demo_seen',
    'mp_jam_diagnostics',
    'mp_jam_diagnostics_label',
    'mp_jam_diagnostics_unlocked',
    'mp_jam_source_confirmed',
    'mp_karaoke_find_opened',
    'mp_karaoke_notes_outcomes',
    'mp_karaoke_notes_wanted',
    'mp_last_exercise',
    'mp_leap_demo_seen',
    'mp_lip_demo_seen',
    'mp_long_note_demo_seen',
    'mp_ng_demo_seen',
    'mp_note_b_said',
    'mp_sync_pending*',
    'mp_sync_reset',
    'onboarding.funnel.v1',
    'pitchperfect_active_session_id',
    'pitchperfect_activity_count',
    'pitchperfect_admin_key',
    'pitchperfect_advanced_features',
    'pitchperfect_completion_count',
    'pitchperfect_compose_mobile_hint_shown',
    'pitchperfect_current_melody_id',
    'pitchperfect_dev_features',
    'pitchperfect_drive_folder:*',
    'pitchperfect_first_song_declined',
    'pitchperfect_home_new_here',
    'pitchperfect_guide_sections',
    // A room a singer made closes by itself within the day.
    'pitchperfect_jam_hosted_rooms',
    'pitchperfect_last_sign_in',
    'pitchperfect_mic_latency',
    'pitchperfect_mic_latency_route',
    'pitchperfect_mic_latency_route_spread',
    'pitchperfect_mic_latency_spread',
    'pitchperfect_mic_off_hint_dismissed',
    'pitchperfect_mic_practice_offered',
    'pitchperfect_native_welcome_seen',
    'pitchperfect_onboarding_done',
    'pitchperfect_onboarding_resume',
    'pitchperfect_page_tour_offered_*',
    'pitchperfect_returning_signin_dismissed',
    'pitchperfect_signal_advisor_last',
    'pitchperfect_sing_coach_seen',
    'pitchperfect_sing_mic_granted',
    'pitchperfect_survey_seen',
    'pitchperfect_usage_ms',
    'pitchperfect_walkthrough_done',
    'pitchperfect_walkthroughs',
    'pitchperfect_welcome_version',
    'pitchperfect_whats_new_seen_v2',
    // The cards of what was shared. The melody and the run stay where they
    // are, and so does a link that was sent.
    'pp_shared_melodies',
    'pp_shared_sessions',
    'sm-music-level-hint-seen',
  ],
} as const satisfies Record<string, readonly string[]>

export type Holds = keyof typeof WHAT_KEYS_HOLD

/** The kinds a question need not name one by one: it keeps them, says "every
 *  setting", or nobody would miss them. */
export const NOT_NAMED: readonly Holds[] = ['identity', 'settings', 'notes']

/** Pages the website alone has, so the phone app keeps nothing of them. */
export const NOT_IN_THE_APP: readonly Holds[] = ['lessonProgress', 'plan']

/**
 * What each store of the databases holds. "Delete Stored Songs & Database"
 * deletes them whole, and its question is held to this list the same way: a
 * new store fails `reset-question.test.tsx` until it is here.
 */
export const WHAT_STORES_HOLD = {
  /** With the groups they are sorted in, and the notes found in them, which
   *  hold the singer's own corrections and the tempo they typed. */
  songs: [
    'offlinePitchAnalysis',
    'sessionGroups',
    'uvrSessions',
    'uvrStemFingerprints',
  ],
  stems: ['uvrStemBlobs'],
  lyrics: ['uvrSessionLyrics', 'whisperTranscriptions'],
  playlists: ['karaokePlaylists'],
  studioProjects: [
    'studioAssetBlobs',
    'studioAssets',
    'studioProjectSnapshots',
    'studioProjectSummaries',
    'studioProjects',
    'studioTakeChunks',
    'studioTakeJournals',
  ],
  pianoProjects: ['pianoProjects'],
  drumProjects: ['drumProjects', 'drumTakeSummaries'],
  /** With the notes written down from them. */
  guitarRecordings: [
    'guitarPracticeScores',
    'guitarRecordingChunks',
    'guitarRecordings',
    'guitarScoreAttachments',
  ],
  /** All that Hear Yourself lists, whatever room it was kept in: sung, or
   *  played in Piano Night or Drum Night (VoiceTakeSource). */
  takes: ['voiceTakeAudio', 'voiceTakeContours', 'voiceTakes'],
  zenTakes: ['zenTakes'],
  cachedModels: ['models'],
  /** The phone's Piano and Guitar rooms, which the website has not. */
  phoneRooms: ['roomRuns', 'roomSongs', 'roomSongsTaken'],
  /** Kept on the server. Here they fill only where there is none. */
  server: [
    'achievements',
    'badgeDefinitions',
    'challengeDefinitions',
    'challengeProgress',
    'featureFlags',
    'follows',
    'leaderboardEntries',
    'sessionRecords',
    'sharedMelodies',
    'sharedSessions',
    'songManifests',
    'userAchievements',
    'userBadges',
    'userProfiles',
    'userSettings',
    'userSurveyResponses',
  ],
  /** What the app keeps for itself. */
  notes: ['pianoProjectMigrations', 'studioEditorLeases'],
} as const satisfies Record<string, readonly string[]>

export type StoreHolds = keyof typeof WHAT_STORES_HOLD

/** The kinds of stores the question on the website need not name. */
export const STORES_NOT_NAMED: readonly StoreHolds[] = [
  'phoneRooms',
  'server',
  'notes',
]

/**
 * Where the source writes a key under a name only the run knows, by file:
 * the keys it writes, each of them above. A helper that is handed its key
 * writes none of its own (an empty list), and the scan reads the key where
 * it is handed over.
 */
export const WRITTEN_BY_ANOTHER_NAME: Record<string, readonly string[]> = {
  'apps/mercurypitch/src/onboarding/onboarding-offer.ts': [
    'mp:onboarding-cloud-offer',
    'mp:onboarding-offer-group',
  ],
  'apps/mercurypitch/src/shell/leagues/league-store.ts': [
    'mp:league-card',
    'mp:league-ladder',
  ],
  'packages/audio-io/src/input-device.ts': ['audio-io:input-device'],
  'packages/glass-game/src/browser/browser-host.ts': [
    'mercurypitch:glass-adventure:*',
  ],
  'packages/glass-game/src/browser/microphone-input.ts': [
    'mercurypitch:glass-adventure:*',
  ],
  'src/components/CollapsibleSection.tsx': [],
  'src/components/demo-kit/demo-seen.ts': [],
  'src/components/jam/JamPickerList.tsx': ['sidebar-jam-picker-*-open'],
  'src/db/persistent-storage.ts': ['mp.storage_persist_prompted.*'],
  'src/db/services/drive-connect-service.ts': ['mp:gauthReturnHash'],
  'src/db/services/practice-minutes.ts': [
    'mp_practice_ms_*',
    'mp_streak_counted_*',
  ],
  'src/db/services/settings-pending.ts': ['mp_sync_pending*'],
  'src/db/services/settings-progress.ts': [
    'mercurypitch_ear_calibrations',
    'mercurypitch_ear_ratings',
    'mercurypitch_ear_readings',
    'mercurypitch_exercise_history',
    'mp_path_progress',
  ],
  'src/features/analysis/CollapsibleCard.tsx': [],
  'src/features/challenges/challenge-trace.ts': ['mp_challenge_trace_v2_*'],
  'src/features/karaoke-night/demo-song.ts': [
    'mercurypitch.demoLyricsSeed.v1*',
  ],
  'src/features/karaoke-night/funnel.ts': ['kn.funnel.*'],
  'src/features/karaoke-room/karaoke-stored-ids.ts': [
    'karaoke-room-imports',
    'karaoke-room-new-songs',
    'karaoke-room-pinned',
    'karaoke-room-play-next',
    'mp_karaoke_notes_wanted',
  ],
  'src/features/lessons/kit/dom.ts': ['fyp-*'],
  'src/features/lessons/kit/tour.ts': ['fyp-tour'],
  'src/features/play-along/night-audio-preferences.ts': [
    'pitchperfect_night_audio_*',
  ],
  'src/features/sing-room/sing-room-settings.ts': [],
  'src/features/stem-mixer/lrc-gen-progress.ts': ['lyrics_gen_v1_*'],
  'src/features/stem-mixer/stream-switches.ts': [
    'mp:dev-karaoke-decode-past-guard',
    'mp:dev-karaoke-force-no-stream',
  ],
  'src/features/stem-mixer/useStemMixerLayoutController.ts': [
    'pitchperfect_workspace_prefs',
  ],
  'src/features/tours/TourChipHost.tsx': ['pitchperfect_page_tour_offered_*'],
  'src/features/tours/room-tour.ts': ['pitchperfect_page_tour_offered_*'],
  'src/lib/backgrounds/background-selection.ts': ['pitchperfect_*_background'],
  'src/lib/clamped-preference.ts': [],
  'src/lib/funnel.ts': [],
  'src/lib/google-separation-intent.ts': [],
  'src/lib/guitar/guitar-input-profile.ts': [
    'mp.guitarNight.inputProfile',
    'mp.guitarNight.midiInput',
  ],
  'src/lib/jam/jam-diagnostics-access.ts': [
    'mp_jam_diagnostics_unlocked',
    'mp_jam_relay_only',
  ],
  'src/lib/storage-port.ts': ['mp:*'],
  'src/lib/storage.ts': [],
  'src/lib/studio/record/lane-inputs.ts': [
    'mercurypitch.studio.input-channels',
    'mercurypitch.studio.lane-inputs',
  ],
  'src/stores/app-store.ts': [
    'pitchperfect_advanced_features',
    'pitchperfect_dev_features',
  ],
  'src/stores/drive-sync-store.ts': ['pitchperfect_drive_folder:*'],
  'src/stores/glide-room-store.ts': [],
  'src/stores/launch-gift-store.ts': [
    'mp.launchGift.announced.v1',
    'mp.launchGift.expected.v1',
  ],
}

/** Is `key` covered by `listed`, whose `*` stands for any text? */
export function covers(listed: string, key: string): boolean {
  const parts = listed
    .split('*')
    .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
  return new RegExp(`^${parts.join('.*')}$`).test(key)
}

/** What `key` holds, by the most exact entry that covers it. */
export function holds(key: string): Holds | undefined {
  let best: { kind: Holds; exact: number } | undefined
  for (const kind of Object.keys(WHAT_KEYS_HOLD) as Holds[]) {
    for (const listed of WHAT_KEYS_HOLD[kind]) {
      if (!covers(listed, key)) continue
      const exact = listed.replaceAll('*', '').length
      if (best === undefined || exact > best.exact) best = { kind, exact }
    }
  }
  return best?.kind
}
