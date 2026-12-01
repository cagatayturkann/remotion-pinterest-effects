import React from "react";
import { Composition, Folder } from "remotion";
import { ShotKit } from "./_kit/Kit";
import { EFFECTS, type Effect } from "./effects";

// Each effect is registered twice: vertical (Reels / Shorts / TikTok) and wide (YouTube).
const wrap = (e: Effect): React.FC<Record<string, unknown>> => {
  const C = e.component;
  const W: React.FC<Record<string, unknown>> = (props) => (
    <ShotKit kanal="kisisel" dur={e.duration}>
      <C {...props} />
    </ShotKit>
  );
  return W;
};

export const RemotionRoot: React.FC = () => (
  <>
    <Folder name="Vertical">
      {EFFECTS.map((e) => (
        <Composition key={e.id} id={e.id} component={wrap(e)} width={1080} height={1920} fps={30} durationInFrames={e.duration} defaultProps={e.defaults} />
      ))}
    </Folder>
    <Folder name="Wide">
      {EFFECTS.map((e) => (
        <Composition key={e.id} id={`${e.id}-wide`} component={wrap(e)} width={1920} height={1080} fps={30} durationInFrames={e.duration} defaultProps={e.defaults} />
      ))}
    </Folder>
  </>
);
