# The voice-care film: "Look after your voice"

One film for the whole series: when to just listen along, how loud to sing, when to stop and when to see a doctor.
The owner's decision of 23 December 2026: Lesson 9's film goes out without its voice-care part, the care becomes a film of its
own, and every film leads to it, in the app by a line under the player and on YouTube by the end screen, the description
and the pinned comment.

| Where                                    | What                                                                                                         |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `/learn/voice-care`                      | Its page, `learn/voice-care.html`: the film, its chapters and its transcript. No lesson state holds it back  |
| Under every film's player                | "Sore or hoarse? Look after your voice", on the lesson's page and on its watch page (`.care-note`)           |
| `src/features/lessons/kit/voice-care.ts` | The page's address, the film's MP4s, its length and the day it went up                                       |
| `captions/` here                         | Its captions and chapters; the page's copies in `src/features/lessons/voice-care/assets/` are the same files |

A lesson whose film goes up later gets the line in both its documents: `src/tests/voice-care-page.test.ts` fails until it
does.

## What it says, and where each line comes from

The film says nothing new. Every line is a take from Lesson 3's or Lesson 9's film, and every piece of advice was
already public on Lesson 3's page or in its film, released on 7 November 2026.

| Line                                                                                                          | Fact                                                       |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Sore, hoarse or unwell today? Just listen along.                                                              | [Lesson 3's FACTS](../lessons/03-match-a-note/FACTS.md) 33 |
| Choose listening if anything hurts or singing has felt uncomfortable, and the other conditions                | 34                                                         |
| Stop immediately if anything feels uncomfortable.                                                             | 32                                                         |
| Loud and high are different things. A quiet note is just as much the right note as a loud one.                | 28a                                                        |
| Sing at about the volume you talk at: no shouting, no whispering.                                             | 29                                                         |
| Keep water nearby, and sip it.                                                                                | 30                                                         |
| Rest when your voice feels tired, and stop if it feels scratchy or hoarse.                                    | 31 and 32                                                  |
| Easy, workable, effortful, or uncomfortable? Uncomfortable? That's enough singing for today: rest your voice. | 36                                                         |
| If hoarseness or discomfort lasts more than a couple of weeks, see a doctor, and the two lines after it       | 35                                                         |
| Ten minutes, gently, most days. Missed a day? Just come back.                                                 | 38                                                         |

A change to one of these facts changes this film too: a new take, a new version on R2 and new captions.
