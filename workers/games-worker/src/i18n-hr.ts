// ============================================================
// Games platform Croatian copy dictionary — single surface for future EN swap
// ============================================================

export interface GamesCopy {
  locale: 'hr' | 'en'
  brandSub: string
  hubTitle: string
  joinCta: string
  connecting: string
  reconnecting: string
  connected: string
  tvOffline: string
  scanToJoin: string
  orOpen: string
  enterCode: string
  pressOkStart: string
  playersJoined: (n: number) => string
  waitingForHost: string
  hostBadge: string
  youAreHost: string
  makeHost: string
  rename: string
  changeName: string
  endSession: string
  backToGames: string
  playAgain: string
  backToLobby: string
  showScoreboard: string
  resumeGame: string
  switchGame: string
  muteAudio: string
  unmuteAudio: string
  hostCode: string
  partyOver: string
  movedTab: string
  bringBack: string
  serverDown: string
  phoneOnTvTitle: string
  phoneJoinLink: string
  phoneUseAsTv: string
  yourNamePrompt: string
  yourNamePlaceholder: string
  joinTitle: string
  codePlaceholder: string
  joinButton: string
  nextButton: string
  badCode: string
  noRoom: string
  offlineJoin: string
  needPlayers: (min: number) => string
  pointsShort: (n: number) => string
  debate: {
    title: string
    setupTitle: string
    moreSettings: string
    startGame: string
    speechSecLabel: string
    rebuttalSecLabel: string
    roundsLabel: string
    matchesLabel: string
    personaModeLabel: string
    personaSecret: string
    personaAudience: string
    personaPublic: string
    rotationLabel: string
    rotationFresh: string
    rotationWinnerStays: string
    twistToggle: string
    guessToggle: string
    topicsLabel: string
    allTopics: string
    customPromptTitle: string
    customPromptPlaceholder: string
    stanceAPlaceholder: string
    stanceBPlaceholder: string
    addCustomPrompt: string
    matchLabel: (n: number, total: number) => string
    roundLabel: (n: number, total: number) => string
    matchIntroTitle: string
    startRound: string
    prepTitle: string
    skipPrep: string
    twistBanner: string
    leadPrepBadge: string
    replicaPrepBadge: string
    arguingBadge: string
    rebuttalBadge: string
    nextReplicaBadge: string
    doneArgumentBadge: string
    yourTurnLead: string
    yourTurnReplica: string
    doneSpeaking: string
    votingTitle: string
    closeVote: string
    voteFor: (name: string) => string
    votedConfirm: string
    roundWinnerLabel: string
    roundTieLabel: string
    nextRound: string
    guessTitle: string
    guessPrompt: (name: string) => string
    submitGuesses: string
    guessesLocked: string
    revealTitle: string
    matchWinnerLabel: string
    matchTieLabel: string
    stealthBadge: string
    nextMatch: string
    continueMatch: string
    finishGame: string
    scoreboardTitle: string
    liveStandingsTitle: string
    yourPersona: string
    secretNote: string
    audiencePersonasHeading: string
    yourStance: string
    hintsTitle: string
    buyHint: (cost: number) => string
    forceWord: (cost: number) => string
    swapPersona: (cost: number) => string
    forcedWordBanner: string
    reactTitle: string
    reactApplause: string
    reactFire: string
    reactNonsense: string
    hostOverrideWinner: string
    mysteryPersona: string
  }
  quiz: {
    title: string
    setupTitle: string
    moreSettings: string
    startGame: string
    chooseFlavor: string
    chooseTeam: string
    soloMode: string
    teamMode: string
    answerSecLabel: string
    waitForReadToggle: string
    voiceHostToggle: string
    autoAdvanceLabel: string
    autoAdvanceManual: string
    holdReveal: string
    voiceSpeakingBadge: string
    voiceReadingSub: string
    questionCountLabel: string
    presetLabel: string
    stealToggle: string
    tacticalToggle: string
    tacticalPill: string
    classicPill: string
    stakeTitle: string
    stakeSub: string
    finalWagerTitle: string
    finalWagerSub: string
    commitNormal: string
    commitDuplo: string
    commitMoc: string
    wagerZero: string
    wagerHalf: string
    wagerAll: string
    pomocLabel: string
    pomocFree: string
    lateDuploBtn: string
    bluffCallBtn: string
    bluffCalled: string
    sleepingTitle: string
    sleepingSub: string
    alarmBanner: string
    copyPickTitle: string
    copyLockedTitle: string
    topicsLabel: string
    allTopics: string
    customQuestionTitle: string
    customPromptPlaceholder: string
    customAnswerPlaceholder: string
    customHintPlaceholder: string
    addCustomQuestion: string
    questionLabel: (n: number, total: number) => string
    readingKicker: string
    readingSub: string
    startTimer: string
    answeringSub: (answered: number, total: number) => string
    closeQuestion: string
    nextQuestion: string
    continueQuiz: string
    finishGame: string
    revealCorrectLabel: string
    lockedTitle: string
    lockedSub: string
    skippedTitle: string
    shopTitle: string
    buyHint1: (cost: number) => string
    buyHint2: (cost: number) => string
    skipShield: (cost: number) => string
    stealLabel: (cost: number) => string
    stealPickTarget: string
    stealArmed: (name: string) => string
    stealCooldown: (rounds: number) => string
    stealBanner: string
    approveAnswer: string
    approvedBadge: string
    submitAnswer: string
    typePlaceholder: string
    estimatePrompt: string
    correctBanner: string
    wrongBanner: string
    closestBadge: string
    streakBadge: (n: number) => string
    kindChoice: string
    kindTwoLies: string
    kindEstimate: string
    kindType: string
    kindImage: string
    scoreboardTitle: string
    teamStandingsTitle: string
  }
}

export const COPY_HR: GamesCopy = {
  locale: 'hr',
  brandSub: 'Party Igre',
  hubTitle: 'Odaberi igru za TV',
  joinCta: 'Pridruži se s mobitela',
  connecting: 'Spajanje',
  reconnecting: 'Ponovno spajanje',
  connected: 'Spojeno',
  tvOffline: 'TV nije spojen',
  scanToJoin: 'Skeniraj i uđi u igru',
  orOpen: 'ili otvori',
  enterCode: 'i upiši kod',
  pressOkStart: 'Pritisni OK za početak',
  playersJoined: (n) =>
    n === 0
      ? 'Čekamo prve igrače'
      : n === 1
        ? '1 igrač u sobi'
        : `${n} igrača u sobi`,
  waitingForHost: 'Domaćin podešava igru',
  hostBadge: 'Domaćin',
  youAreHost: 'Ti vodiš igru',
  makeHost: 'Prenesi domaćina',
  rename: 'Spremi',
  changeName: 'Promijeni ime',
  endSession: 'Završi sobu',
  backToGames: 'Sve igre',
  playAgain: 'Natrag u lobby',
  backToLobby: 'Natrag u lobby',
  showScoreboard: 'Poredak',
  resumeGame: 'Natrag u igru',
  switchGame: 'Druga igra',
  muteAudio: 'Zvuk isklj.',
  unmuteAudio: 'Zvuk uklj.',
  hostCode: 'Kod domaćina',
  partyOver: 'Igra je završena',
  movedTab: 'Soba se prebacila u drugu karticu',
  bringBack: 'Vrati ovdje',
  serverDown: 'Server ne odgovara',
  phoneOnTvTitle: 'Otvori ovo na TV-u ili računalu',
  phoneJoinLink: 'Uđi u igru s ovog mobitela',
  phoneUseAsTv: 'Koristi ovaj mobitel kao TV',
  yourNamePrompt: 'Kako da te TV zove?',
  yourNamePlaceholder: 'Tvoje ime',
  joinTitle: 'Uđi u igru',
  codePlaceholder: 'Kod s TV-a',
  joinButton: 'Uđi',
  nextButton: 'Dalje',
  badCode: 'Kod ima 8 slova i brojki, npr. ABCD-2345',
  noRoom: 'Nema sobe s tim kodom. Provjeri kod na TV-u',
  offlineJoin: 'Ne mogu do servera. Jesi na istom Wi-Fi-ju kao TV?',
  needPlayers: (min) => `Treba barem ${min} igrača za početak`,
  pointsShort: (n) => `${n} bod.`,
  debate: {
    title: 'Bez Filtera',
    setupTitle: 'Postavke debate',
    moreSettings: 'Više postavki',
    startGame: 'Pokreni debatu',
    speechSecLabel: 'Glavni argument',
    rebuttalSecLabel: 'Replika',
    roundsLabel: 'Rundi po dvoboju',
    matchesLabel: 'Broj dvoboja',
    personaModeLabel: 'Vidljivost persona',
    personaSecret: 'Tajne',
    personaAudience: 'Samo publika',
    personaPublic: 'Javne na TV-u',
    rotationLabel: 'Tko ide sljedeći',
    rotationFresh: 'Novi par svaki dvoboj',
    rotationWinnerStays: 'Pobjednik ostaje',
    twistToggle: 'Preokret u zadnjoj rundi',
    guessToggle: 'Pogađanje tajne persone (+bod)',
    topicsLabel: 'Teme',
    allTopics: 'Sve teme (30)',
    customPromptTitle: 'Vlastite teme',
    customPromptPlaceholder:
      'Npr. Svi trebaju spavati popodne barem sat vremena',
    stanceAPlaceholder: 'Stav A (ZA)',
    stanceBPlaceholder: 'Stav B (PROTIV)',
    addCustomPrompt: 'Dodaj temu',
    matchLabel: (n, total) => `Dvoboj ${n} / ${total}`,
    roundLabel: (n, total) => `Runda ${n} / ${total}`,
    matchIntroTitle: 'Sljedeći dvoboj',
    startRound: 'Kreni u pripremu',
    prepTitle: 'Priprema za rundu',
    skipPrep: 'Kreni s govorom',
    twistBanner: 'Preokret zadnje runde',
    leadPrepBadge: '1. Glavni argument',
    replicaPrepBadge: '2. Replika',
    arguingBadge: 'Govori · Glavni argument',
    rebuttalBadge: 'Govori · Replika',
    nextReplicaBadge: 'Sljedeći · Replika',
    doneArgumentBadge: 'Odradio argument',
    yourTurnLead: 'Ti otvaraš rundu: glavni argument (1. govoriš)',
    yourTurnReplica: 'Ti daješ repliku (2. govoriš)',
    doneSpeaking: 'Predaj riječ',
    votingTitle: 'Tko je odnio rundu?',
    closeVote: 'Zatvori glasanje',
    voteFor: (name) => `Glasaj za: ${name}`,
    votedConfirm: 'Glas je zabilježen',
    roundWinnerLabel: 'Pobjednik runde',
    roundTieLabel: 'Izjednačeno',
    nextRound: 'Sljedeća runda',
    guessTitle: 'Pogodi tajne persone',
    guessPrompt: (name) => `Koja persona je ${name}?`,
    submitGuesses: 'Potvrdi pogađanje',
    guessesLocked: 'Pogađanje poslano',
    revealTitle: 'Maske padaju',
    matchWinnerLabel: 'Pobjednik dvoboja',
    matchTieLabel: 'Dvoboj bez pobjednika',
    stealthBadge: 'Majstor maske (+1)',
    nextMatch: 'Sljedeći dvoboj',
    continueMatch: 'Nastavi još 1 dvoboj',
    finishGame: 'Završi igru',
    scoreboardTitle: 'Konačni poredak',
    liveStandingsTitle: 'Trenutni poredak',
    yourPersona: 'Tvoja persona',
    secretNote: 'Tajno · ne pokazuj nikome',
    audiencePersonasHeading: 'Uloge u ovom dvoboju',
    yourStance: 'Tvoj stav',
    hintsTitle: 'Ideje za argument',
    buyHint: (cost) => `Dodatni hint (-${cost} bod)`,
    forceWord: (cost) => `Ubaci riječ protivniku (-${cost} boda)`,
    swapPersona: (cost) => `Zamijeni personu (-${cost} boda)`,
    forcedWordBanner: 'Ubaci ovu riječ u govor:',
    reactTitle: 'Reagiraj na TV-u',
    reactApplause: 'Pljesak',
    reactFire: 'Vatreno',
    reactNonsense: 'Ma daj',
    hostOverrideWinner: 'Nema publike: odaberi pobjednika runde',
    mysteryPersona: 'Tajna persona',
  },
  quiz: {
    title: 'Kviz na Eks',
    setupTitle: 'Postavke kviza',
    moreSettings: 'Više postavki',
    startGame: 'Pokreni kviz',
    chooseFlavor: 'Odaberi okus-lik',
    chooseTeam: 'Odaberi tim',
    soloMode: 'Svatko za sebe',
    teamMode: 'Timovi',
    answerSecLabel: 'Vrijeme za odgovor',
    waitForReadToggle: 'Čekaj čitanje prije sata',
    voiceHostToggle: 'Glas voditelja (HR demo)',
    autoAdvanceLabel: 'Automatski dalje',
    autoAdvanceManual: 'Ručno',
    holdReveal: 'Zadrži',
    voiceSpeakingBadge: 'Voditelj čita',
    voiceReadingSub: 'Sat kreće automatski kad završi čitanje',
    questionCountLabel: 'Broj pitanja',
    presetLabel: 'Način kviza',
    stealToggle: 'Krađa bodova (ulog -30)',
    tacticalToggle: 'Taktički način (moći i ulog)',
    tacticalPill: 'Taktički',
    classicPill: 'Klasični',
    stakeTitle: 'Uloži prije pitanja',
    stakeSub: 'Odaberi potez dok još ne znaš pitanje',
    finalWagerTitle: 'Tajni finalni ulog',
    finalWagerSub: 'Tvoj ulog ostaje skriven do otkrića odgovora',
    commitNormal: 'Normalno',
    commitDuplo: 'Duplo',
    commitMoc: 'Moć',
    wagerZero: 'Čuvam (0)',
    wagerHalf: 'Pola',
    wagerAll: 'Sve',
    pomocLabel: 'Pomoć',
    pomocFree: 'Besplatno',
    lateDuploBtn: 'Uključi Duplo',
    bluffCallBtn: 'LAŽE!',
    bluffCalled: 'Prozvao si laž',
    sleepingTitle: 'Spavaš dok ekipa zaključava',
    sleepingSub: 'Čim se oglasi BUĐENJE!, zaključaj točan odgovor za +80 bod.',
    alarmBanner: 'BUĐENJE! Sad zaključaj za +80',
    copyPickTitle: 'Prepiši odgovor naslijepo',
    copyLockedTitle: 'Prepisano naslijepo',
    topicsLabel: 'Teme kviza',
    allTopics: 'Sve teme (11)',
    customQuestionTitle: 'Vlastita pitanja',
    customPromptPlaceholder: 'Npr. Koji je nadimak naše ekipe iz srednje?',
    customAnswerPlaceholder: 'Točan odgovor (varijante odvoji zarezom)',
    customHintPlaceholder: 'Hint (opcionalno)',
    addCustomQuestion: 'Dodaj pitanje',
    questionLabel: (n, total) => `Pitanje ${n} / ${total}`,
    readingKicker: 'Čitanje pitanja',
    readingSub: 'Domaćin pokreće sat kad pročita pitanje',
    startTimer: 'Pokreni sat',
    answeringSub: (answered, total) => `Odgovorilo ${answered} / ${total}`,
    closeQuestion: 'Otkrij odgovor',
    nextQuestion: 'Sljedeće pitanje',
    continueQuiz: 'Još 5 pitanja',
    finishGame: 'Završi kviz',
    revealCorrectLabel: 'Točan odgovor',
    lockedTitle: 'Odgovor zaključan',
    lockedSub: 'Čekamo ostale igrače',
    skippedTitle: 'Preskočeno sa štitom',
    shopTitle: 'Pomoć za bodove',
    buyHint1: (cost) => `Hint 1 + 50/50 (-${cost} bod.)`,
    buyHint2: (cost) => `Jači Hint 2 (-${cost} bod.)`,
    skipShield: (cost) => `Preskoči i sačuvaj niz (-${cost} bod.)`,
    stealLabel: (cost) => `Krađa: uzmi 100 bod. (-${cost} bod.)`,
    stealPickTarget: 'Od koga kradeš ako pogodiš, a oni promaše?',
    stealArmed: (name) => `Krađa aktivna protiv: ${name}`,
    stealCooldown: (rounds) =>
      rounds === 1
        ? 'Krađa na hlađenju (1 pitanje)'
        : `Krađa na hlađenju (${rounds} pitanja)`,
    stealBanner: 'Krađa bodova',
    approveAnswer: 'Priznaj',
    approvedBadge: 'Priznato',
    submitAnswer: 'Zaključaj odgovor',
    typePlaceholder: 'Upiši odgovor',
    estimatePrompt: 'Upiši broj ili pomakni klizač',
    correctBanner: 'Točno',
    wrongBanner: 'Promašaj',
    closestBadge: 'Najbliža procjena',
    streakBadge: (n) => `Niz ${n} zaredom`,
    kindChoice: 'Izbor',
    kindTwoLies: '2 laži i 1 istina',
    kindEstimate: 'Procjena',
    kindType: 'Upiši odgovor',
    kindImage: 'Vizualna runda',
    scoreboardTitle: 'Konačni poredak',
    teamStandingsTitle: 'Poredak timova',
  },
}
