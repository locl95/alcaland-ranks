import { Routes, Route, Navigate } from 'react-router-dom';
import { Spinner } from '@/shared/components/spinner.tsx';
import { Footer } from '@/shared/components/footer.tsx';
import { WowLanding } from '@/games/wow/retail/components/landing/wow-landing.tsx';
import { LolLanding } from '@/games/lol/components/landing/lol-landing.tsx';
import { ForeverLanding } from '@/games/wow/forever/components/landing/forever-landing.tsx';
import { ForeverViewDetail } from '@/games/wow/forever/components/view-detail/forever-view-detail.tsx';
import { ClassicLanding } from '@/games/wow/classic/components/landing/classic-landing.tsx';
import { ClassicViewDetail } from '@/games/wow/classic/components/view-detail/classic-view-detail.tsx';
import { LolViewDetail } from '@/games/lol/components/view-detail/lol-view-detail.tsx';
import { WowViewDetail } from '@/games/wow/retail/components/view-detail/wow-view-detail.tsx';
import { LoginPage } from '@/features/auth/LoginPage.tsx';
import { GameLayout } from '@/shared/game/game-layout.tsx';
import { LegacyViewRedirect } from './legacy-view-redirect.tsx';
import './App.css';

export function App() {
  return (
    <div className="app-layout">
      <Spinner />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<Navigate to="/wow" replace />} />
          <Route path="/wow" element={<GameLayout key="wow" game="wow" />}>
            <Route index element={<WowLanding />} />
            <Route path=":viewId" element={<WowViewDetail />} />
          </Route>
          <Route path="/lol" element={<GameLayout key="lol" game="lol" />}>
            <Route index element={<LolLanding />} />
            <Route path=":viewId" element={<LolViewDetail />} />
          </Route>
          <Route path="/wow-forever" element={<GameLayout key="wow-forever" game="wow-forever" />}>
            <Route index element={<ForeverLanding />} />
            <Route path=":viewId" element={<ForeverViewDetail />} />
          </Route>
          <Route path="/wow-classic" element={<GameLayout key="wow-classic" game="wow-classic" />}>
            <Route index element={<ClassicLanding />} />
            <Route path=":viewId" element={<ClassicViewDetail />} />
          </Route>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/:viewId" element={<LegacyViewRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
