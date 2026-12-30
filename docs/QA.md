# QA checklist

## Edition 1.1, step 13: burgundy glass, and every look anew

Checked on 30 December 2026 in Chromium. `npm test`: 176 of 176. `npm run e2e`: 95 of 95.

| Check | Result |
|---|---|
| The first look | Burgundy: a deep page with soft lights, half-transparent cards, white pills, one word of a title in italics |
| The other looks | Twelve more in coloured glass, White on white paper. All ids are the old ones, so older planners and backups open in their own look |
| Contrast | Calculated for all 14 looks on every ground a word can stand on, cards inside cards included, and with 133 picked colours each (`src/styles/themes.test.ts`): text at least 4.5:1, outlines at least 3:1 |
| Money chart | New colours for dark glass, checked for colour blindness |
| Paper | Every glass look prints with dark ink on white |
| Pages at 320 px | No sideways scroll on Month, Money, Goals and Library, which had a few pixels of it before |
| Edition 1.0 with a full demo year, then this build at the same address | Entries identical, an old backup restores |

## Edition 1.1, step 12: goals bingo and punch cards

Checked on 30 December 2026 in Chromium. `npm test`: 148 of 148. `npm run e2e`: 95 of 95.

| Check | Result |
|---|---|
| Bingo | 9, 16 or 25 squares, own words, ideas or yearly goals; a goal is ticked in both places |
| Photos on squares | Made smaller, kept on the device, part of the backup, back again with Undo; a file that is no picture gets a kind word |
| The card as a picture | 1080 by 1400, in the paint of the card |
| Punch cards | Holes are counted from the days themselves, so a tick taken back closes its hole. What is over goes onto the next card |
| A full card | The treat waits as long as it likes. A missed day costs nothing |
| Drawings | Own drawings: four frames, six colours, twelve pictures. Letters in Mali (Open Font License) |
| Reading | Every size at 320 px in four themes, axe-core: no findings |
| Older planners and backups | Open as before, with no cards |

## Edition 1.1, step 11: simpler, and easier to reach

Checked on 30 December 2026 in Chromium. `npm test`: 137 of 137. `npm run e2e`: 86 of 86.

| Check | Result |
|---|---|
| Levels, seals and days in a row | Only in Garden, habits included. Nothing pops up about them on other pages |
| The list without dates | One list, "Later" on Today. What was in "Brain dump" is the same list |
| Gentle days | One kind of pause, four a month. A missed day uses one by itself |
| Settings | Nine cards that open with a tap; a link leads straight to Backup or Reminders |
| The plus | On every page except inside a note: a task, an expense, a date, a note |
| Search | Every section, without hidden ones. A sealed letter is never shown |
| Reminders | A calendar file (.ics) with dates, tasks, letters, charges and a daily minute, as chosen. The planner itself sends nothing |
| Ready-made lists for Home | Five lists, no doubles, one Undo |
| The year in one picture | 1080 by 1920, savings only when switched on |
| Week on a computer | Two rows, every day wider than 220 px from 1280 px up |
| Home at 320 px | The room cards were wider than the screen; fixed |
| The PDF for buyers | 14 pages, no spills; a draft without an address |
| Edition 1.0 with a full demo year, then this build | All entries identical |

- [ ] The calendar file on a real iPhone and a real Android phone.

## Edition 1.1, step 10: coins that can be seen

Checked on 30 December 2026 in Chromium. `npm test`: 124 of 124. `npm run e2e`: 78 of 78.

| Check | Result |
|---|---|
| A tick on a task, a habit, a ritual or something at home | Coins fly into a purse at the foot of the screen; it says how many came and how many there are, and leaves by itself |
| A full day | Says once more that all 60 coins of today are in the purse |
| A restored backup, a purchase, a tick taken back | No purse |
| The purse next to a new seal or a message | Never on top of each other |
| Levels and quests, or the room, switched off | No coins anywhere |
| Less movement asked for by the device | The purse without flying coins |
| The PDF for buyers | Called "2027 Planner" everywhere, ten pages, no spills; made here as a draft without an address |

## Edition 1.1, step 9: the first page

Checked on 30 December 2026 in Chromium. `npm test`: 123 of 123. `npm run e2e`: 78 of 78.

| Check | Result |
|---|---|
| The opening | Only the first time on a device; later days start with the planner. "Play the opening again" is in Settings, under About |
| The first page: a name, a room, a figure | The room on the stage answers to every choice; all three are kept after a reload |
| Colours, dates, money and sections | Behind "Colours and more", and in Settings as before |
| Screens from 320 px to 1440 px, a phone on its side | The title and the button are always in view, nothing moves sideways, axe finds nothing |
| No WebGL | The picture of the chosen room instead of the moving one |
| A name in another alphabet | Written in the display font, because the script font has only Latin letters |
| The name of the planner | "2027 Planner" in the app. The mark inside backup files is unchanged, so old backups still open |
| Edition 1.0 with a full demo year, then this build | All entries identical |

- [ ] How smooth it is on a real phone.

## Edition 1.1, step 8: the opening

Checked on 30 December 2026 in Chromium. `npm test`: 124 of 124. `npm run e2e`: 75 of 75.

| Check | Result |
|---|---|
| First visit: words on petals, 2027, the flower, the name and the button | Plays once on a device; Skip is there from the first moment |
| Less movement asked for by the device | A still flower on the first visit |
| No WebGL | The row of flowers from the first edition, and the button |
| Screens from 320 px to 1440 px, a phone on its side | Name and button are always in view |
| Looks: Cream, Lagoon, Citrus, Midnight | The ground is always deep, the petals take the colours of the look |
| Work for the script in one frame | About 0.2 ms, measured without the drawing itself |
| The room in 3D | Is built only after the opening has left |
| Edition 1.0 with a full demo year, then this build | All entries identical |

- [ ] How smooth it is on a real phone. A slow one gets a softer picture by itself.

## Edition 1.1, step 7: 21 more things for the room

Checked on 30 December 2026 in Chromium. `npm test`: 118 of 118. `npm run e2e`: 69 of 69.

| Check | Result |
|---|---|
| Edition 1.0 with a full demo year, then this build at the same address | All entries identical; only new, empty parts are added |
| A backup file from edition 1.0 restored here | Same as above |
| 21 new things: small things, lights, furniture, a bunny and two goldfish | Each looked at in the room; all five styles checked by day, three by night |
| Everything that fits, in the room at once | The figure finds a way from every place to every other |
| Things for one place (now also the wall over the mirror, the window, the vase, two corners, the foot of the bed, the stool, the music corner and the space over the bed) | The new one comes in, the old one is put away and can be brought back |
| Chandelier in the japanese and boho rooms | Takes the place of the lamp over the bed; the lamp is back when it is put away |

- [ ] The speed of a full room on a real phone.

## Edition 1.1, step 6: a fuller shop and a new goal flower

Checked on 30 December 2026 in Chromium. `npm test`: 117 of 117. `npm run e2e`: 67 of 67.

| Check | Result |
|---|---|
| Edition 1.0 with a full demo year, then this build at the same address | All entries identical; only new, empty parts are added |
| A backup file from edition 1.0 restored here | Same as above |
| 16 new things for the room, 10 new outfits | Each looked at in the room; all five styles checked by day, three by night |
| Everything that fits, in the room at once | Nothing overlaps, and the figure finds a way from every place to every other |
| Two things for one place (desk, shelf, rug, armchair) | The new one comes in, the old one is put away and can be brought back |
| The figure in every outfit | Under 40,000 triangles |
| Goal flower | A bud at first, one petal for each step, full bloom at the end; each goal keeps its own colour and shape; checked on light and dark |

- [ ] The speed of a full room on a real phone.

## Edition 1.1, step 5: evenings, letters, coins and the little shop

Checked on 30 December 2026 in Chromium. `npm test`: 116 of 116. `npm run e2e`: 66 of 66.

| Check | Result |
|---|---|
| Edition 1.0 with a full demo year, then this build at the same address | All entries identical; only new, empty parts are added |
| A backup file from edition 1.0 restored here | Same as above |
| Letters, pictures, coins and things from the shop | Part of the backup; a reset of the year keeps the things in the room |
| A letter | Sealed until its day, not readable before, opens on Today and on its page, kept afterwards. A draft survives closing the page |
| Coins | Come with a tick, go with it, 60 a day at most, savings once a day. Without the game there are no coins and no shop |
| Shop | Things can be put away and brought back; clothes appear at the mirror once they are there |
| Day, dusk, night by the device clock; mood as weather | Follows at once; the still picture has its own night |
| My own pictures | Made small on the device (720 px), six at most, hang on the board, can be taken down and undone |
| An entry made while the room is still loading, then the browser closed at once | Kept 32 times out of 32. Before, about one in five was lost: a single entry is now saved at once, and the database no longer waits for the page |
| Shop and letters at 360 and 1280 px, light and dark | No accessibility findings, all targets 44 px or more |

- [ ] The speed of the room on a real phone, in the evening light too.

## Edition 1.1, step 4: the figure at the mirror, and its first three scenes

Checked on 30 December 2026 in Chromium. `npm test`: 108 of 108. `npm run e2e`: 56 of 56.

| Check | Result |
|---|---|
| Edition 1.0 with a full demo year, then this build at the same address | All entries identical; the settings gain a neutral figure |
| A backup file from edition 1.0 restored here | Same as above |
| Shape, skin, hair, eyes, outfit, glasses, name | Shown at once, still there after a reload, part of the backup |
| Every hairstyle, outfit, shape and pair of glasses | Whole, under 40,000 triangles |
| A card is open while a scene plays | The figure stays at the desk, the flowers or in the chair, and walks back when the card closes |
| A task, a habit, a ritual ticked | Works at the desk, waters the flowers, sits down with a cup. Unticking plays nothing |
| Ticked on another page | Played when Today is opened |
| Less motion asked for | The figure is simply there for a moment, without walking |
| No 3D | The still picture, without the mirror |
| The mirror at 360 and 1280 px, light and dark | No accessibility findings, all targets 44 px or more |

- [ ] The speed of the room with the figure, on a real phone.

## Edition 1.1, step 2: savings jars with coins

Checked on 29 December 2026 in Chromium. `npm test`: 87 of 87. `npm run e2e`: 49 of 49.

| Check | Result |
|---|---|
| Edition 1.0 with a full demo year, then this build at the same address | All entries identical, jars included |
| A backup from 1.0 restored | Identical |
| Money in, past a quarter, half and the goal | Coins rise, the mark is named once, a full jar brings its dream item into the room |
| Money out | The level drops, the message is "Taken out", the dream item stays |
| Undo of the amount that filled the jar | The win and the dream item go with it |
| Reduced motion, no 3D | Levels change at once; dream items show as small pictures |

Not checked: speed on a real phone.

## Edition 1.1, step 3: the room, five bedrooms, the look of The Content Room

Checked on 29 December 2026 in Chromium. `npm test`: 83 of 83. `npm run e2e`: 46 of 46.

| Check | Result |
|---|---|
| Edition 1.0 with a full demo year, then this build at the same address | All 13 kinds of entries identical, the theme stays |
| A backup from 1.0 restored | Identical |
| Accessibility on all 28 pages | No findings in the six new looks, Cream, Rose, Sage, Lavender, Midnight, and with a bright and a dark colour picked |
| Every thing in the room by dot, keyboard and without 3D | Opens its part of the planner |
| Bedroom style | Changes at once, stays after a reload |

Not checked: speed on a real phone.

## Edition 1.1, step 1: Self care, Home, Cream, colours

Checked on 29 December 2026 in Chromium. `npm test`: 83 of 83. `npm run e2e`: 33 of 33.

| Check | Result |
|---|---|
| Edition 1.0 with a full demo year, then 1.1 at the same address | All 13 kinds of entries identical, the theme stays |
| A backup from 1.0 restored in 1.1 | Identical |
| Accessibility on all 28 pages | No findings in Cream, Rose, Sage, Lavender, Midnight, and with a bright and a dark colour picked |
| Any picked colour | Text at least 4.5:1 on light and dark paper (586 colours tried) |

Not checked: a real phone.

## Edition 1.0.0

Checked on 25 December 2026 against the acceptance criteria of the brief, on the finished build in Chromium.
`npm test`: 76 of 76. `npm run e2e`: 25 of 25.

| Criterion | Result | How it is checked |
|---|---|---|
| Cover, set-up, Today in under 60 seconds, no sign-up | Yes, six taps and a name | `e2e/planner`; not timed with a real person |
| Works without the internet after the first visit | Yes, all 26 pages open and save | `e2e/offline` |
| Entries survive a reload and closing the browser | Yes | `e2e/acceptance` |
| Backup, reset, restore without loss | Yes, the file after equals the file before | `e2e/acceptance` |
| 2027 dates are right, month edges included | Yes | `src/lib/dates` tests |
| 360 px: no sideways scroll, no clipped text | Yes, also 768, 1000 and 1440 px | `e2e/access` |
| Controls at least 44 px high | Yes, one field was lower and is fixed | `e2e/acceptance` |
| AA contrast, keyboard use | No findings in Rose, Sage, Lavender, Midnight | axe-core and a keyboard walk in `e2e/access` |
| No requests to other sites | None | `e2e/planner` |
| Flower: six stages, never wilts, still under reduced motion | Yes | growth tests, `e2e/access` |
| Postcard saved as an image without outside requests | Yes | checked by script in phase 3 |
| Levels never fall, limits hold, rest days keep streaks | Yes | unit tests |
| Game switched off hides all of it | Yes | `e2e/acceptance` |
| Month and week print on one sheet, A4 and Letter | Yes | `e2e/print` |
| Lighthouse, phone, first page | Performance 96, Accessibility 100, Best Practices 100, PWA 100, SEO 91 | SEO is lower on purpose: the page asks not to be listed |

Fixed during this check: "Reset the year" switched the game back on for readers who had turned it off.

## Not checked

- [ ] **A real iPhone and iPad**: opening, home screen icon, airplane mode, backup through the share sheet, printing.
- [ ] A real Android phone, and Safari and Firefox on a computer.
- [ ] Soft sounds, by ear.
- [ ] A screen reader in real use. The automatic checks pass, but they do not replace a person.

## Public holidays 2027

Compared with public sources found by search. All dates in `src/data/holidays.ts` that the sources named agree.
`verified` stays `false` until someone opens the official page.

| Country | Agreed with | Still to open |
|---|---|---|
| UK (England and Wales) | Royal proclamation of 8 July 2026 (1 January, 3 May, 28 December), council websites | gov.uk/bank-holidays |
| Ireland | Several calendar sites | citizensinformation.ie |
| USA | Several calendar sites, by law 5 U.S.C. 6103 | opm.gov |
| Ukraine | Ukrainian accounting press, by article 73 of the Labour Code | zakon.rada.gov.ua |
| Poland | Polish press, except 15 August, 1 and 11 November, which were not named there; they are fixed dates | gov.pl |
| Germany | ADAC and others | |
| France | Service-Public (11 days), Weblex; Whit Monday follows from the date of Easter | service-public.gouv.fr |
| Canada | Newfoundland government list (Thanksgiving), calendar sites (Good Friday, Victoria Day) | canada.ca |
| Australia | Fair Work for ANZAC Day; the other dates follow from the calendar | fairwork.gov.au |

Known limits: a holiday that falls on a weekend is shown on its own date, without the substitute day off, except in the UK.
For example, in the USA 4 July is shown and the day off is Monday 5 July. In Ukraine these days are not days off under martial law.

## Step 14: the coins note and the film

- The note "+5" after a finished task had light text on a light pill in every glass look. It now uses the solid colour, and a unit test looks through all pages for text written in a see-through colour.
- `shop/film/` holds the code of the vertical evening film (1080 x 1920, 14.9 s, with sound).

## Before the first sale

- [ ] Final web address chosen and connected ([DEPLOY.md](DEPLOY.md))
- [ ] The five phone checks in step 4 of that guide
- [ ] Holiday lists opened on the official pages
- [ ] PDF for buyers made with the final address (`npm run buyer-pdf`), its link and QR code tried on a phone
- [ ] Listing says: digital product, no sync between devices, English only
