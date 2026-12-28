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
    startGame: string
    speechSecLabel: string
    rebuttalSecLabel: string
    roundsLabel: string
    matchesLabel: string
    personaModeLabel: string
    personaSecret: string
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
    arguingBadge: string
    rebuttalBadge: string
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
    finishGame: string
    scoreboardTitle: string
    yourPersona: string
    secretNote: string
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
    startGame: string
    chooseFlavor: string
    chooseTeam: string
    soloMode: string
    teamMode: string
    answerSecLabel: string
    waitForReadToggle: string
    questionCountLabel: string
    stealToggle: string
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
        : n >= 2 && n <= 4
          ? `${n} igrača u sobi`
          : `${n} igrača u sobi`,
  waitingForHost: 'Domaćin podešava igru',
  hostBadge: 'Domaćin',
  youAreHost: 'Ti vodiš igru',
  makeHost: 'Dodaj za domaćina',
  rename: 'Spremi',
  changeName: 'Promijeni ime',
  endSession: 'Završi sobu',
  backToGames: 'Sve igre',
  playAgain: 'Igraj opet',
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
  badCode: 'Kod ima 8 slova i brojki, npr. ABCD-2345.',
  noRoom: 'Nema sobe s tim kodom. Provjeri kod na TV-u.',
  offlineJoin: 'Ne mogu do servera. Jesi na istom Wi-Fi-ju kao TV?',
  needPlayers: (min) => `Treba barem ${min} igrača za početak.`,
  pointsShort: (n) => `${n} bod.`,
  debate: {
    title: 'Bez Filtera',
    setupTitle: 'Postavke debate',
    startGame: 'Pokreni debatu',
    speechSecLabel: 'Glavni argument',
    rebuttalSecLabel: 'Replika',
    roundsLabel: 'Rundi po dvoboju',
    matchesLabel: 'Broj dvoboja',
    personaModeLabel: 'Persone',
    personaSecret: 'Tajne (samo na mobitelu)',
    personaPublic: 'Javne (na TV-u)',
    rotationLabel: 'Tko ide sljedeći',
    rotationFresh: 'Novi par svaki dvoboj',
    rotationWinnerStays: 'Pobjednik ostaje',
    twistToggle: 'Preokret u zadnjoj rundi',
    guessToggle: 'Pogađanje tajne persone (+bod)',
    topicsLabel: 'Teme',
    allTopics: 'Sve teme (30)',
    customPromptTitle: 'Dodaj vlastitu temu (opcionalno)',
    customPromptPlaceholder:
      'Npr. Svi trebaju spavati popodne barem sat vremena',
    stanceAPlaceholder: 'Stav A (ZA)',
    stanceBPlaceholder: 'Stav B (PROTIV)',
    addCustomPrompt: 'Dodaj temu',
    matchLabel: (n, total) => `Dvoboj ${n} / ${total}`,
    roundLabel: (n, total) => `Runda ${n} / ${total}`,
    matchIntroTitle: 'Sljedeći dvoboj',
    startRound: 'Kreni u pripremu',
    prepTitle: 'Priprema i tajne uloge',
    skipPrep: 'Kreni s govorom',
    twistBanner: 'PREOKRET ZADNJE RUNDE',
    arguingBadge: 'GLAVNI ARGUMENT',
    rebuttalBadge: 'REPLIKA',
    doneSpeaking: 'Gotovo · predaj riječ',
    votingTitle: 'Tko je odnio rundu?',
    closeVote: 'Zatvori glasanje',
    voteFor: (name) => `Glasaj za: ${name}`,
    votedConfirm: 'Glas je zabilježen!',
    roundWinnerLabel: 'Pobjednik runde',
    roundTieLabel: 'Izjednačeno!',
    nextRound: 'Sljedeća runda',
    guessTitle: 'Pogodi tajne persone!',
    guessPrompt: (name) => `Koja persona je ${name}?`,
    submitGuesses: 'Potvrdi pogađanje',
    guessesLocked: 'Pogađanje poslano! Gledaj TV za otkrivanje.',
    revealTitle: 'Maske padaju!',
    matchWinnerLabel: 'Pobjednik dvoboja',
    matchTieLabel: 'Dvoboj bez pobjednika',
    stealthBadge: 'Majstor maske (+1)',
    nextMatch: 'Sljedeći dvoboj',
    finishGame: 'Prikaži postolje',
    scoreboardTitle: 'Konačni poredak',
    yourPersona: 'Tvoja persona',
    secretNote: 'Tajno · ne pokazuj nikome!',
    yourStance: 'Tvoj stav',
    hintsTitle: 'Ideje za argument',
    buyHint: (cost) => `Dodatni hint (-${cost} bod)`,
    forceWord: (cost) => `Ubaci riječ protivniku (-${cost} boda)`,
    swapPersona: (cost) => `Zamijeni personu (-${cost} boda)`,
    forcedWordBanner: 'Moraš ubaciti ovu riječ u govor:',
    reactTitle: 'Reagiraj uživo na TV-u',
    reactApplause: 'Pljesak',
    reactFire: 'Vatreno',
    reactNonsense: 'Ma daj!',
    hostOverrideWinner: 'Nema publike: odaberi pobjednika runde',
    mysteryPersona: 'Tajna persona',
  },
  quiz: {
    title: 'Kviz na Eks',
    setupTitle: 'Postavke kviza',
    startGame: 'Pokreni kviz',
    chooseFlavor: 'Odaberi svoj okus-lik',
    chooseTeam: 'Odaberi tim',
    soloMode: 'Svatko za sebe',
    teamMode: 'Timovi',
    answerSecLabel: 'Vrijeme za odgovor',
    waitForReadToggle: 'Čekaj čitanje prije sata',
    questionCountLabel: 'Broj pitanja',
    stealToggle: 'Krađa bodova (ulog -30)',
    topicsLabel: 'Teme kviza',
    allTopics: 'Sve teme (8)',
    customQuestionTitle: 'Dodaj vlastito pitanje (opcionalno)',
    customPromptPlaceholder: 'Npr. Koji je nadimak naše ekipe iz srednje?',
    customAnswerPlaceholder: 'Točan odgovor (više varijanti odvoji zarezom)',
    customHintPlaceholder: 'Hint (opcionalno)',
    addCustomQuestion: 'Dodaj pitanje',
    questionLabel: (n, total) => `Pitanje ${n} / ${total}`,
    readingKicker: 'Čitanje pitanja',
    readingSub: 'Domaćin pokreće sat kad pročita pitanje',
    startTimer: 'Pokreni sat',
    answeringSub: (answered, total) => `Odgovorilo ${answered} / ${total}`,
    closeQuestion: 'Otkrij odgovor',
    nextQuestion: 'Sljedeće pitanje',
    finishGame: 'Prikaži postolje',
    revealCorrectLabel: 'Točan odgovor',
    lockedTitle: 'Odgovor zaključan!',
    lockedSub: 'Gledaj TV dok ostali ne završe.',
    skippedTitle: 'Preskočeno sa štitom',
    shopTitle: 'Bodovi za pomoć',
    buyHint1: (cost) => `Hint 1 + 50/50 (-${cost} bod.)`,
    buyHint2: (cost) => `Jači Hint 2 (-${cost} bod.)`,
    skipShield: (cost) => `Preskoči / sačuvaj niz (-${cost} bod.)`,
    stealLabel: (cost) => `Krađa: uzmi 100 bod. (-${cost} bod.)`,
    stealPickTarget: 'Od koga kradeš ako pogodiš a oni promaše?',
    stealArmed: (name) => `Krađa aktivna protiv: ${name}`,
    stealCooldown: (rounds) =>
      rounds === 1
        ? 'Krađa na hlađenju (1 pitanje)'
        : `Krađa na hlađenju (${rounds} pitanja)`,
    stealBanner: 'KRAĐA BODOVA',
    approveAnswer: 'Priznaj',
    approvedBadge: 'Priznato',
    submitAnswer: 'Zaključaj odgovor',
    typePlaceholder: 'Upiši odgovor...',
    estimatePrompt: 'Upiši broj ili pomakni klizač',
    correctBanner: 'Točno!',
    wrongBanner: 'Promašaj!',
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
