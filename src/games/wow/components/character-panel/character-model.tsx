import { useEffect, useRef, useState } from 'react';
import { WowAppearance } from '@/games/wow/api/character-types.ts';
import { WowheadEnv } from '@/games/wow/wowhead-item.ts';
import { itemDisplays } from '@/games/wow/api/wowhead-item-api.ts';
import { viewerItems, viewerModelId, wornItems } from '@/games/wow/model/appearance.ts';
import {
  destroyModelViewer,
  isCharacterLoaded,
  loadModelViewer,
  modelContentUrl,
  resizeViewer,
  supportsWebGL,
  wheelHandler,
  ZamModelViewer,
  ZOOM_MODIFIER,
} from './model-viewer.ts';
import './character-model.css';

const LOADING_GIVE_UP_MS = 30000;

interface CharacterModelProps {
  appearance: WowAppearance;
  gender: string;
  label: string;
  env: WowheadEnv;
}

/** The character in 3D, rotatable, through Wowhead's model viewer. */
export function CharacterModel({ appearance, gender, label, env }: Readonly<CharacterModelProps>) {
  const box = useRef<HTMLDivElement>(null);
  const container = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState(supportsWebGL);
  const [zoomHintShown, setZoomHintShown] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let viewer: ZamModelViewer | undefined;
    let unmounted = false;
    let hideZoomHint: ReturnType<typeof setTimeout> | undefined;
    const loadingStarted = Date.now();
    const loadingCheck = setInterval(() => {
      const done =
        (viewer !== undefined && isCharacterLoaded(viewer)) ||
        Date.now() - loadingStarted > LOADING_GIVE_UP_MS;
      if (done) {
        setLoading(false);
        clearInterval(loadingCheck);
      }
    }, 250);
    setLoading(true);
    const showZoomHint = () => {
      setZoomHintShown(true);
      clearTimeout(hideZoomHint);
      hideZoomHint = setTimeout(() => setZoomHintShown(false), 1500);
    };
    const boxElement = box.current;
    const resizeObserver = new ResizeObserver(() => {
      if (viewer && boxElement)
        resizeViewer(viewer, boxElement.clientWidth, boxElement.clientHeight);
    });
    if (boxElement) resizeObserver.observe(boxElement);

    Promise.all([
      loadModelViewer(),
      itemDisplays(
        env,
        wornItems(appearance.items).map((item) => item.itemId),
      ),
    ])
      .then(([, displays]) => {
        const element = container.current;
        if (!unmounted && element && window.ZamModelViewer && window.jQuery) {
          viewer = new window.ZamModelViewer({
            type: 2,
            contentPath: modelContentUrl(env),
            container: window.jQuery(element),
            aspect: element.clientWidth / element.clientHeight,
            hd: false,
            items: viewerItems(appearance.items, displays),
            models: { id: viewerModelId(appearance.raceId, gender), type: 16 },
            charCustomization: { options: appearance.customizations },
            wheelEventValidation: wheelHandler(showZoomHint),
          });
        }
      })
      .catch(() => setAvailable(false));

    return () => {
      unmounted = true;
      clearTimeout(hideZoomHint);
      clearInterval(loadingCheck);
      resizeObserver.disconnect();
      if (viewer) destroyModelViewer(viewer);
    };
  }, [appearance, gender, env]);

  return available ? (
    <div ref={box} className="character-model">
      <div ref={container} className="character-model__viewer" role="img" aria-label={label} />
      {loading && (
        <span className="character-model__loading" role="status" aria-label="Loading 3D model" />
      )}
      <span
        className={`character-model__zoom-hint${zoomHintShown ? ' character-model__zoom-hint--shown' : ''}`}
      >
        Use {ZOOM_MODIFIER} + scroll to zoom
      </span>
    </div>
  ) : null;
}
