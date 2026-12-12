import logo from '@/games/wow/classic/assets/logo.webp';
import { ViewsPage } from '@/features/views/components/views-page/views-page.tsx';
import { CreateClassicView } from './create-classic-view.tsx';

const CLASSIC_COPY = {
  members: 'Characters',
  emptyTitle: 'Start your first ladder',
  emptyText:
    'Add the characters you play with, or pull in a whole guild, and see who comes out on top.',
  signedOutTitle: "Track your group's Classic ladder",
  signedOutText:
    'Build a ladder from your Hardcore or Era characters, or a whole guild, and follow every level they make.',
};

export function ClassicLanding() {
  return (
    <ViewsPage
      mark={logo}
      title="Classic ladder tracker"
      copy={CLASSIC_COPY}
      CreateDialog={CreateClassicView}
    />
  );
}
