import { useVibeRadar } from '../../../hooks/useVibeRadar';
import { VibeRadarSection } from '../../viberadar/VibeRadarSection';

interface AroundYouPageProps {
  radar: ReturnType<typeof useVibeRadar>;
}

export function AroundYouPage({ radar }: AroundYouPageProps) {
  return (
    <div className="pb-4">
      <VibeRadarSection radar={radar} />
    </div>
  );
}
