import { WowCustomization } from '@/games/wow/forever/api/forever-types.ts';

interface ZamModelViewerOptions {
  type: number;
  contentPath: string;
  container: unknown;
  aspect: number;
  hd: boolean;
  items: [number, number][];
  models: { id: number; type: number };
  charCustomization: { options: WowCustomization[] };
  wheelEventValidation: (this: ViewerCamera, event: ViewerWheelEvent) => boolean;
}

interface ViewerCamera {
  azimuth: number;
  width: number;
  zoom: { rateCurrent: number };
}

interface ViewerWheelEvent {
  originalEvent: WheelEvent;
}

export const ZOOM_MODIFIER = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘' : 'Ctrl';

/**
 * The viewer zooms on every wheel event it validates, which traps page scroll: zoom only with the
 * modifier (a trackpad pinch also sets ctrlKey) and turn the model on horizontal swipes.
 */
export const wheelHandler = (onScrollWithoutZoom: () => void) =>
  function (this: ViewerCamera, { originalEvent: wheel }: ViewerWheelEvent) {
    const zooming = wheel.ctrlKey || wheel.metaKey;
    const turning = !zooming && Math.abs(wheel.deltaX) > Math.abs(wheel.deltaY);
    if (zooming) {
      this.zoom.rateCurrent -= Math.sign(wheel.deltaY);
    } else if (turning) {
      this.azimuth -= (wheel.deltaX / this.width) * Math.PI;
    } else {
      onScrollWithoutZoom();
    }
    if (zooming || turning) wheel.preventDefault();
    return false;
  };

export interface ZamModelViewer {
  renderer?: {
    context?: WebGLRenderingContext;
    actors?: { isLoaded(): boolean }[];
    resize?(width: number, height: number): void;
  };
  destroy(): void;
}

/** The viewer only follows the window size; its box can change size on its own (layout breakpoints). */
export const resizeViewer = (viewer: ZamModelViewer, width: number, height: number): void =>
  viewer.renderer?.resize?.(width, height);

/** The viewer has no load event; its first actor (the character) tells when its model is in. */
export const isCharacterLoaded = (viewer: ZamModelViewer): boolean =>
  viewer.renderer?.actors?.[0]?.isLoaded() ?? false;

declare global {
  interface Window {
    jQuery?: (element: HTMLElement) => unknown;
    WH?: {
      debug?: () => void;
      defaultAnimation?: string;
      WebP?: { getImageExtension: () => string };
    };
    ZamModelViewer?: new (options: ZamModelViewerOptions) => ZamModelViewer;
  }
}

const JQUERY_URL = 'https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js';
export const MODEL_VIEWER_CONTENT_PATH = '/modelviewer/classicplus/';
const VIEWER_VERSION = '35ee72d';
const VIEWER_URL = `${MODEL_VIEWER_CONTENT_PATH}deployment/viewer/${VIEWER_VERSION}/viewer.min.js`;

const loadScript = (src: string) =>
  new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.append(script);
  });

let viewerLoaded: Promise<void> | undefined;

/** Wowhead's viewer, loaded once and only when a model is first shown. */
export function loadModelViewer(): Promise<void> {
  viewerLoaded ??= (window.jQuery ? Promise.resolve() : loadScript(JQUERY_URL)).then(() => {
    const WH = (window.WH ??= {});
    WH.debug ??= () => {};
    WH.defaultAnimation ??= 'Stand';
    WH.WebP ??= { getImageExtension: () => '.webp' };
    return loadScript(VIEWER_URL);
  });
  return viewerLoaded;
}

export function supportsWebGL(): boolean {
  const gl = document.createElement('canvas').getContext('webgl');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return !!gl;
}

/** Destroying alone leaks the WebGL context, and browsers cap how many can be open. */
export function destroyModelViewer(viewer: ZamModelViewer) {
  try {
    const gl = viewer.renderer?.context;
    viewer.destroy();
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    // The viewer is gone either way.
  }
}
