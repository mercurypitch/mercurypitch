// ============================================================
// What counts where, in French (fr-FR)
// ============================================================
//
// The words and the rules are the glossary's (docs/i18n/glossary-fr.md).

import type { Translation } from '@/lib/i18n/copy'
import { registerCatalog } from '@/lib/i18n/copy'
import type { WhatCountsMessages } from './what-counts.messages'

export const MESSAGES = registerCatalog('i18n:what-counts.fr', {
  title: 'Ce qui compte, et où',
  lede: 'Tout ce que tu chantes et qui reçoit un score est une séance. Il en existe quatre types, comptés ensemble, et chacun garde partout la même\u00a0couleur.',

  ranked: 'Au classement',
  notRanked: 'Hors classement',

  // ── The four chapters ──
  compared: 'Pourquoi certaines séances restent hors\u00a0classement',
  comparedText:
    'Un classement n’a de sens que si tout le monde a chanté la même chose. En chant libre, la mélodie, c’est toi qui la choisis\u00a0; un exercice, tu le refais autant de fois que tu veux. Ni l’un ni l’autre ne permet donc de comparer deux personnes. Leur score est pour toi, et ils comptent quand même pour ta série, tes badges et tes\u00a0totaux.',
  counted: 'Où tes séances sont comptées',
  countedText:
    'Avec un compte connecté, tes séances s’additionnent dans tout ton compte, sur chaque appareil où tu te connectes. Sans compte connecté, l’app et chaque navigateur comptent de leur côté. C’est en te connectant que tu réunis le\u00a0tout.',
  published: 'Publier n’ajoute pas de séance',
  publishedText:
    'Les résultats de la Communauté sont des copies de séances terminées, et les mélodies sont celles que tu as partagées. Publier ou regarder un résultat n’ajoute aucune séance, ni à ton historique, ni à celui des autres. Les résultats et les mélodies publiés sont comptés à part de tes\u00a0séances.',
  trend: 'Quand l’évolution des scores reste\u00a0vide',
  trendText:
    'Cette courbe se dessine seulement avec les séances où la hauteur de ta voix a été gardée note par note\u00a0: il lui faut parfois quelques séances de plus. Le nombre de séances, lui, n’attend rien\u00a0: si une séance a eu lieu, elle est\u00a0comptée.',
} satisfies Translation<WhatCountsMessages>)
