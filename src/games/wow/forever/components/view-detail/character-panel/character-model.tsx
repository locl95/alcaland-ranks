import { useEffect, useRef, useState } from 'react';
import { WowAppearance } from '@/games/wow/forever/api/forever-types.ts';
import { itemDisplays } from '@/games/wow/forever/api/wowhead-item-api.ts';
import { viewerItems, viewerModelId, wornItems } from '@/games/wow/forever/model/appearance.ts';
import {
  destroyModelViewer,
  loadModelViewer,
  MODEL_VIEWER_CONTENT_PATH,
  supportsWebGL,
  ZamModelViewer,
} from './model-viewer.ts';
import './character-model.css';

interface CharacterModelProps {
  appearance: WowAppearance;
  gender: string;
  label: string;
}

/** The character in 3D, rotatable, through Wowhead's model viewer. */
export function CharacterModel({ appearance, gender, label }: Readonly<CharacterModelProps>) {
  const container = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(supportsWebGL);

  useEffect(() => {
    let viewer: ZamModelViewer | undefined;
    let unmounted = false;

    Promise.all([
      loadModelViewer(),
      itemDisplays(wornItems(appearance.items).map((item) => item.itemId)),
    ])
      .then(([, displays]) => {
        const element = container.current;
        if (!unmounted && element && window.ZamModelViewer && window.jQuery) {
          viewer = new window.ZamModelViewer({
            type: 2,
            contentPath: `${window.location.origin}${MODEL_VIEWER_CONTENT_PATH}`,
            container: window.jQuery(element),
            aspect: element.clientWidth / element.clientHeight,
            hd: false,
            items: viewerItems(appearance.items, displays),
            models: { id: viewerModelId(appearance.raceId, gender), type: 16 },
            charCustomization: { options: appearance.customizations },
          });
        }
      })
      .catch(() => setAvailable(false));

    return () => {
      unmounted = true;
      if (viewer) destroyModelViewer(viewer);
    };
  }, [appearance, gender]);

  return available ? (
    <div ref={container} className="character-model" role="img" aria-label={label} />
  ) : null;
}
