import { useHiddenCorners } from '../../../hooks/useHiddenCorners';
import { HiddenCornersSection } from '../../hiddenCorners/HiddenCornersSection';

interface HiddenCornersPageProps {
  cornersState: ReturnType<typeof useHiddenCorners>;
  initialCornerId?: string | null;
  onConsumeInitialCorner?: () => void;
}

export function HiddenCornersPage({
  cornersState,
  initialCornerId,
  onConsumeInitialCorner,
}: HiddenCornersPageProps) {
  return (
    <div className="pb-4">
      <HiddenCornersSection
        cornersState={cornersState}
        initialCornerId={initialCornerId}
        onConsumeInitialCorner={onConsumeInitialCorner}
      />
    </div>
  );
}
