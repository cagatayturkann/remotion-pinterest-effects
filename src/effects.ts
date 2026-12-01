// Every effect in the package: id, component, length (frames at 30 fps) and default props.
// Change a card's text in Remotion Studio's props panel, or pass --props to `npx remotion render`.
import type React from "react";
import { TimelineCounter, TIMELINE_COUNTER_DURATION, TIMELINE_COUNTER_DEFAULTS } from "./data/timeline-counter/TimelineCounter";
import { SubscribeYoutube, SUBSCRIBE_YOUTUBE_DURATION, SUBSCRIBE_YOUTUBE_DEFAULTS } from "./outro/subscribe-youtube/SubscribeYoutube";
import { EchoStackTitle, ECHO_STACK_TITLE_DURATION, ECHO_STACK_TITLE_DEFAULTS } from "./typography/echo-stack-title/EchoStackTitle";
import { SentenceSelect, SENTENCE_SELECT_DURATION, SENTENCE_SELECT_DEFAULTS } from "./typography/sentence-select/SentenceSelect";
import { TypeStack, TYPE_STACK_DURATION, TYPE_STACK_DEFAULTS } from "./typography/type-stack/TypeStack";
import { AppPhonePitch, APP_PHONE_PITCH_DURATION, APP_PHONE_PITCH_DEFAULTS } from "./ui-entrance/app-phone-pitch/AppPhonePitch";
import { BatteryGlass, BATTERY_GLASS_DURATION, BATTERY_GLASS_DEFAULTS } from "./ui-entrance/battery-glass/BatteryGlass";
import { CalendarDay, CALENDAR_DAY_DURATION, CALENDAR_DAY_DEFAULTS } from "./ui-entrance/calendar-day/CalendarDay";
import { ChargeRing, CHARGE_RING_DURATION, CHARGE_RING_DEFAULTS } from "./ui-entrance/charge-ring/ChargeRing";
import { DayDeskLoop, DAY_DESK_LOOP_DURATION, DAY_DESK_LOOP_DEFAULTS } from "./ui-entrance/day-desk-loop/DayDeskLoop";
import { FloatingPhones, FLOATING_PHONES_DURATION, FLOATING_PHONES_DEFAULTS } from "./ui-entrance/floating-phones/FloatingPhones";
import { GlassFolder, GLASS_FOLDER_DURATION, GLASS_FOLDER_DEFAULTS } from "./ui-entrance/glass-folder/GlassFolder";
import { GlassListFan, GLASS_LIST_FAN_DURATION, GLASS_LIST_FAN_DEFAULTS } from "./ui-entrance/glass-list-fan/GlassListFan";
import { GlowPromptCard, GLOW_PROMPT_CARD_DURATION, GLOW_PROMPT_CARD_DEFAULTS } from "./ui-entrance/glow-prompt-card/GlowPromptCard";
import { GoalPath, GOAL_PATH_DURATION, GOAL_PATH_DEFAULTS } from "./ui-entrance/goal-path/GoalPath";
import { IncomingCall, INCOMING_CALL_DURATION, INCOMING_CALL_DEFAULTS } from "./ui-entrance/incoming-call/IncomingCall";
import { IsoSwitch, ISO_SWITCH_DURATION, ISO_SWITCH_DEFAULTS } from "./ui-entrance/iso-switch/IsoSwitch";
import { KineticShapes, KINETIC_SHAPES_DURATION, KINETIC_SHAPES_DEFAULTS } from "./ui-entrance/kinetic-shapes/KineticShapes";
import { LaptopSite, LAPTOP_SITE_DURATION, LAPTOP_SITE_DEFAULTS } from "./ui-entrance/laptop-site/LaptopSite";
import { LoupeWords, LOUPE_WORDS_DURATION, LOUPE_WORDS_DEFAULTS } from "./ui-entrance/loupe-words/LoupeWords";
import { PaperHighlight, PAPER_HIGHLIGHT_DURATION, PAPER_HIGHLIGHT_DEFAULTS } from "./ui-entrance/paper-highlight/PaperHighlight";
import { PhoneSpinWords, PHONE_SPIN_WORDS_DURATION, PHONE_SPIN_WORDS_DEFAULTS } from "./ui-entrance/phone-spin-words/PhoneSpinWords";
import { PhotoColumn, PHOTO_COLUMN_DURATION, PHOTO_COLUMN_DEFAULTS } from "./ui-entrance/photo-column/PhotoColumn";
import { PosterLight, POSTER_LIGHT_DURATION, POSTER_LIGHT_DEFAULTS } from "./ui-entrance/poster-light/PosterLight";
import { ProductPromo, PRODUCT_PROMO_DURATION, PRODUCT_PROMO_DEFAULTS } from "./ui-entrance/product-promo/ProductPromo";
import { PromptBar, PROMPT_BAR_DURATION, PROMPT_BAR_DEFAULTS } from "./ui-entrance/prompt-bar/PromptBar";
import { SearchGlow, SEARCH_GLOW_DURATION, SEARCH_GLOW_DEFAULTS } from "./ui-entrance/search-glow/SearchGlow";
import { ToggleChecklist, TOGGLE_CHECKLIST_DURATION, TOGGLE_CHECKLIST_DEFAULTS } from "./ui-entrance/toggle-checklist/ToggleChecklist";
import { UiTilesDive, UI_TILES_DIVE_DURATION, UI_TILES_DIVE_DEFAULTS } from "./ui-entrance/ui-tiles-dive/UiTilesDive";
import { WordDrum, WORD_DRUM_DURATION, WORD_DRUM_DEFAULTS } from "./ui-entrance/word-drum/WordDrum";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Effect = { id: string; component: React.FC<any>; duration: number; defaults: Record<string, unknown> };

export const EFFECTS: Effect[] = [
  { id: "TimelineCounter", component: TimelineCounter, duration: TIMELINE_COUNTER_DURATION, defaults: TIMELINE_COUNTER_DEFAULTS },
  { id: "SubscribeYoutube", component: SubscribeYoutube, duration: SUBSCRIBE_YOUTUBE_DURATION, defaults: SUBSCRIBE_YOUTUBE_DEFAULTS },
  { id: "EchoStackTitle", component: EchoStackTitle, duration: ECHO_STACK_TITLE_DURATION, defaults: ECHO_STACK_TITLE_DEFAULTS },
  { id: "SentenceSelect", component: SentenceSelect, duration: SENTENCE_SELECT_DURATION, defaults: SENTENCE_SELECT_DEFAULTS },
  { id: "TypeStack", component: TypeStack, duration: TYPE_STACK_DURATION, defaults: TYPE_STACK_DEFAULTS },
  { id: "AppPhonePitch", component: AppPhonePitch, duration: APP_PHONE_PITCH_DURATION, defaults: APP_PHONE_PITCH_DEFAULTS },
  { id: "BatteryGlass", component: BatteryGlass, duration: BATTERY_GLASS_DURATION, defaults: BATTERY_GLASS_DEFAULTS },
  { id: "CalendarDay", component: CalendarDay, duration: CALENDAR_DAY_DURATION, defaults: CALENDAR_DAY_DEFAULTS },
  { id: "ChargeRing", component: ChargeRing, duration: CHARGE_RING_DURATION, defaults: CHARGE_RING_DEFAULTS },
  { id: "DayDeskLoop", component: DayDeskLoop, duration: DAY_DESK_LOOP_DURATION, defaults: DAY_DESK_LOOP_DEFAULTS },
  { id: "FloatingPhones", component: FloatingPhones, duration: FLOATING_PHONES_DURATION, defaults: FLOATING_PHONES_DEFAULTS },
  { id: "GlassFolder", component: GlassFolder, duration: GLASS_FOLDER_DURATION, defaults: GLASS_FOLDER_DEFAULTS },
  { id: "GlassListFan", component: GlassListFan, duration: GLASS_LIST_FAN_DURATION, defaults: GLASS_LIST_FAN_DEFAULTS },
  { id: "GlowPromptCard", component: GlowPromptCard, duration: GLOW_PROMPT_CARD_DURATION, defaults: GLOW_PROMPT_CARD_DEFAULTS },
  { id: "GoalPath", component: GoalPath, duration: GOAL_PATH_DURATION, defaults: GOAL_PATH_DEFAULTS },
  { id: "IncomingCall", component: IncomingCall, duration: INCOMING_CALL_DURATION, defaults: INCOMING_CALL_DEFAULTS },
  { id: "IsoSwitch", component: IsoSwitch, duration: ISO_SWITCH_DURATION, defaults: ISO_SWITCH_DEFAULTS },
  { id: "KineticShapes", component: KineticShapes, duration: KINETIC_SHAPES_DURATION, defaults: KINETIC_SHAPES_DEFAULTS },
  { id: "LaptopSite", component: LaptopSite, duration: LAPTOP_SITE_DURATION, defaults: LAPTOP_SITE_DEFAULTS },
  { id: "LoupeWords", component: LoupeWords, duration: LOUPE_WORDS_DURATION, defaults: LOUPE_WORDS_DEFAULTS },
  { id: "PaperHighlight", component: PaperHighlight, duration: PAPER_HIGHLIGHT_DURATION, defaults: PAPER_HIGHLIGHT_DEFAULTS },
  { id: "PhoneSpinWords", component: PhoneSpinWords, duration: PHONE_SPIN_WORDS_DURATION, defaults: PHONE_SPIN_WORDS_DEFAULTS },
  { id: "PhotoColumn", component: PhotoColumn, duration: PHOTO_COLUMN_DURATION, defaults: PHOTO_COLUMN_DEFAULTS },
  { id: "PosterLight", component: PosterLight, duration: POSTER_LIGHT_DURATION, defaults: POSTER_LIGHT_DEFAULTS },
  { id: "ProductPromo", component: ProductPromo, duration: PRODUCT_PROMO_DURATION, defaults: PRODUCT_PROMO_DEFAULTS },
  { id: "PromptBar", component: PromptBar, duration: PROMPT_BAR_DURATION, defaults: PROMPT_BAR_DEFAULTS },
  { id: "SearchGlow", component: SearchGlow, duration: SEARCH_GLOW_DURATION, defaults: SEARCH_GLOW_DEFAULTS },
  { id: "ToggleChecklist", component: ToggleChecklist, duration: TOGGLE_CHECKLIST_DURATION, defaults: TOGGLE_CHECKLIST_DEFAULTS },
  { id: "UiTilesDive", component: UiTilesDive, duration: UI_TILES_DIVE_DURATION, defaults: UI_TILES_DIVE_DEFAULTS },
  { id: "WordDrum", component: WordDrum, duration: WORD_DRUM_DURATION, defaults: WORD_DRUM_DEFAULTS },
];
