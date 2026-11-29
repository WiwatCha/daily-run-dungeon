import React from 'react';
import {Composition} from 'remotion';
import {Opening, FPS} from './Opening';
export const Root: React.FC = () => (
  <Composition id="Opening" component={Opening} durationInFrames={Math.round(90.5 * FPS)} fps={FPS} width={1920} height={1080} />
);
