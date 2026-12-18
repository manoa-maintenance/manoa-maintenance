import { ReportCategory } from '@prisma/client';
import { CupHot, Droplet, PersonFill, Signpost, Tools } from 'react-bootstrap-icons';
import { reportCategoryLabels } from '@/lib/reportLabels';

const categoryIcons: Record<ReportCategory, React.ComponentType<{ size?: number }>> = {
  BATHROOM: PersonFill,
  WATER_FOUNTAIN: Droplet,
  VENDING_MACHINE: CupHot,
  SIDEWALK: Signpost,
  OTHER: Tools,
};

/** Small icon with the category name, for report tables and details. */
const CategoryIcon = ({ category }: { category: ReportCategory }) => {
  const Icon = categoryIcons[category];
  return (
    <span className="d-inline-flex align-items-center">
      <span className="mm-category-icon" aria-hidden="true">
        <Icon size={16} />
      </span>
      {reportCategoryLabels[category]}
    </span>
  );
};

export default CategoryIcon;
