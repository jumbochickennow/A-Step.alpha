import type { ComponentType } from 'react';
import type { PreloadablePublicRoute } from '../../lib/public-route-loaders';
import { ConsultationEmblem, GuidesEmblem, OpportunitiesEmblem, ResourcesEmblem } from './folder-emblems';

export type FeatureFolderType = 'guides' | 'resources' | 'consultation' | 'opportunities';

export interface FeatureFolderData {
  type: FeatureFolderType;
  route: PreloadablePublicRoute;
  /** Printed on the folder as "№ 01"; the order is part of the approved design. */
  index: string;
  Emblem: ComponentType;
}

/** Loop order of the hero folders. Copy lives at `home.hero.folders.<type>.title|meta`; colours in home-hero.css. */
export const FEATURE_FOLDERS: readonly FeatureFolderData[] = [
  { type: 'guides', route: '/guides', index: '01', Emblem: GuidesEmblem },
  { type: 'resources', route: '/resources', index: '02', Emblem: ResourcesEmblem },
  { type: 'consultation', route: '/consultation', index: '04', Emblem: ConsultationEmblem },
  { type: 'opportunities', route: '/opportunities', index: '03', Emblem: OpportunitiesEmblem },
];
