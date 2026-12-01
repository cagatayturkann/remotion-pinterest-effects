# remotion-pinterest-effects

30 motion-graphics cards I wrote with **Claude Code** from animations I found on Pinterest. They run on [Remotion](https://www.remotion.dev): vertical (1080×1920) for Reels / Shorts / TikTok, wide (1920×1080) for YouTube.

The code is ours; the cards are not copies of the Pinterest designs, they start from the idea. Each card's source pin is in the table below. Default on-screen text is Turkish; change it through props.

[Türkçe README](README.md)

## Setup

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/cagatayturkann/remotion-pinterest-effects.git
cd remotion-pinterest-effects
npm install
npm run dev
```

Remotion Studio opens in your browser. The **Vertical** folder has the vertical versions, **Wide** the horizontal ones. Pick a card, edit its text in the props panel on the right, play it.

## Make it yours

The only file to edit is [`src/theme.ts`](src/theme.ts):

- `LOOK.accent`: highlight colour (change this first)
- `LOOK.bg`, `LOOK.ink`, `LOOK.surface`: background, text and card colours
- `font`: fonts (any Google Font)
- `BRAND`: the name, handle and site some cards show

Save it and every card in Studio switches to the new look.

## Render a video

```bash
npx remotion render SentenceSelect out/sentence-select.mp4
```

Change the text from the command line:

```bash
npx remotion render SentenceSelect out/sentence-select.mp4 --props='{"top":"The most expensive","middle":"moment","bottom":"Second one?"}'
```

For the wide version add `-wide` to the card id (`SentenceSelect-wide`). Cards that take a photo or clip (`image`, `screen`, `cover`, `clip`) read it from `public/`: put the file there and pass its path as a prop.

## With Claude Code

Use the same path for your own Pinterest frame. Open this repo in Claude Code and paste:

```text
This repo holds motion-graphics cards written with Remotion (under src/, one folder per card).
Write the animation in the attached screenshot as a new card:
- Use an existing card as the model (e.g. src/typography/sentence-select) and keep its structure: useKit, useLook, withDefaults.
- Take colours and fonts from src/theme.ts; no hard-coded colours.
- Make every text a prop, with English defaults.
- It must look right both vertical (1080x1920) and wide (1920x1080).
- Add the card to src/effects.ts, then run `npx tsc --noEmit`.
Ask me before installing anything.
```

## Cards

Every card's text is changed from the props panel in Studio. `pin`: the Pinterest design it started from.

| | | |
|---|---|---|
| <img src="previews/AppPhonePitch.gif" width="200"><br>**AppPhonePitch**<br>A tilted phone showing an app screen, with a pitch line below · [pin](https://www.pinterest.com/pin/1015843259704267246/) | <img src="previews/BatteryGlass.gif" width="200"><br>**BatteryGlass**<br>A glass battery fills up while a percentage counts · [pin](https://www.pinterest.com/pin/655696027035589282/) | <img src="previews/CalendarDay.gif" width="200"><br>**CalendarDay**<br>A month grid appears and one day lights up · [pin](https://www.pinterest.com/pin/303781937384524193/) |
| <img src="previews/ChargeRing.gif" width="200"><br>**ChargeRing**<br>A charging-screen ring with a percentage · [pin](https://www.pinterest.com/pin/961237114255363948/) | <img src="previews/DayDeskLoop.gif" width="200"><br>**DayDeskLoop**<br>A figure at a desk, a day counter and a progress bar · [pin](https://www.pinterest.com/pin/1116329826408961585/) | <img src="previews/EchoStackTitle.gif" width="200"><br>**EchoStackTitle**<br>A heavy title with echo copies stacked under it · [pin](https://www.pinterest.com/pin/10485011625242252/) |
| <img src="previews/FloatingPhones.gif" width="200"><br>**FloatingPhones**<br>A big number over floating glass phones · [pin](https://www.pinterest.com/pin/1021965340439508317/) | <img src="previews/GlassFolder.gif" width="200"><br>**GlassFolder**<br>Cards slide out of a glass folder · [pin](https://www.pinterest.com/pin/1120200107340541846/) | <img src="previews/GlassListFan.gif" width="200"><br>**GlassListFan**<br>Glass list rows fan out · [pin](https://www.pinterest.com/pin/920212136374086776/) |
| <img src="previews/GlowPromptCard.gif" width="200"><br>**GlowPromptCard**<br>A glowing prompt box that types a word · [pin](https://www.pinterest.com/pin/1119003838692091027/) | <img src="previews/GoalPath.gif" width="200"><br>**GoalPath**<br>A glowing ball travels a dashed path to a goal · [pin](https://www.pinterest.com/pin/1043850019875332386/) | <img src="previews/IncomingCall.gif" width="200"><br>**IncomingCall**<br>Words appear on an incoming-call screen · [pin](https://www.pinterest.com/pin/661607001553195869/) |
| <img src="previews/IsoSwitch.gif" width="200"><br>**IsoSwitch**<br>A big on/off switch seen from above · [pin](https://www.pinterest.com/pin/737183032798577431/) | <img src="previews/KineticShapes.gif" width="200"><br>**KineticShapes**<br>Kinetic shapes and words explainer · [pin](https://www.pinterest.com/pin/958985314400050001/) | <img src="previews/LaptopSite.gif" width="200"><br>**LaptopSite**<br>A website scrolls on a laptop, a tagline appears · [pin](https://www.pinterest.com/pin/1026820783850729503/) |
| <img src="previews/LoupeWords.gif" width="200"><br>**LoupeWords**<br>A loupe finds one word in a cloud of dim words · [pin](https://www.pinterest.com/pin/871728071612638741/) | <img src="previews/PaperHighlight.gif" width="200"><br>**PaperHighlight**<br>A word gets highlighted on crumpled paper · [pin](https://www.pinterest.com/pin/926897167079011015/) | <img src="previews/PhoneSpinWords.gif" width="200"><br>**PhoneSpinWords**<br>A phone spins while words change on screen · [pin](https://www.pinterest.com/pin/942870872015247413/) |
| <img src="previews/PhotoColumn.gif" width="200"><br>**PhotoColumn**<br>A column of photos scrolls with a name and year · [pin](https://www.pinterest.com/pin/295478425574111033/) | <img src="previews/PosterLight.gif" width="200"><br>**PosterLight**<br>A poster with a light sweep: title, date, tag · [pin](https://www.pinterest.com/pin/1086986060079822211/) | <img src="previews/ProductPromo.gif" width="200"><br>**ProductPromo**<br>A product cover with bullets and a price badge · [pin](https://www.pinterest.com/pin/900227413039017710/) |
| <img src="previews/PromptBar.gif" width="200"><br>**PromptBar**<br>Text is typed into an AI prompt bar · [pin](https://www.pinterest.com/pin/380413499797900075/) | <img src="previews/SearchGlow.gif" width="200"><br>**SearchGlow**<br>A query is typed into a glowing search box · [pin](https://www.pinterest.com/pin/419397784071035218/) | <img src="previews/SentenceSelect.gif" width="200"><br>**SentenceSelect**<br>A cursor selects part of a sentence and scales it up · [pin](https://www.pinterest.com/pin/1061653312175613500/) |
| <img src="previews/SubscribeYoutube.gif" width="200"><br>**SubscribeYoutube**<br>YouTube like / subscribe / bell flow (end of a Short) · [pin](https://www.pinterest.com/pin/769200811358515495/) | <img src="previews/TimelineCounter.gif" width="200"><br>**TimelineCounter**<br>A month ruler scrolls while a follower count rises · [pin](https://www.pinterest.com/pin/656610820710528869/) | <img src="previews/ToggleChecklist.gif" width="200"><br>**ToggleChecklist**<br>Switches turn on one by one on a glass panel · [pin](https://www.pinterest.com/pin/1049690625650250308/) |
| <img src="previews/TypeStack.gif" width="200"><br>**TypeStack**<br>Big type layers stack on top of each other · [pin](https://www.pinterest.com/pin/1084734260251991970/) | <img src="previews/UiTilesDive.gif" width="200"><br>**UiTilesDive**<br>Dive from control-centre tiles into a camera view · [pin](https://www.pinterest.com/pin/982981056183087297/) | <img src="previews/WordDrum.gif" width="200"><br>**WordDrum**<br>A drum of words spins and stops on a pick · [pin](https://www.pinterest.com/pin/913315999441171016/) |

## License

Apache-2.0. The shared helpers (`src/_kit`, `src/_fixtures`, `src/_lib`) are adapted from [video-shotcraft](https://github.com/Vincentwei1021/video-shotcraft) (Apache-2.0); see [NOTICE](NOTICE). You can use the cards in commercial work too. The original Pinterest designs belong to their creators.
