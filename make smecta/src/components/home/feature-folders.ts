import type { ComponentType } from 'react';
import type { PreloadablePublicRoute } from '../../lib/public-route-loaders';
import { ConsultationEmblem, GuidesEmblem, OpportunitiesEmblem, ResourcesEmblem } from './folder-emblems';

export type FeatureFolderType = 'guides' | 'resources' | 'consultation' | 'opportunities';

export interface FeatureFolderData {
  type: FeatureFolderType;
  route: PreloadablePublicRoute;
  Emblem: ComponentType;
}

/** Loop order of the hero folders. Copy lives at `home.hero.folders.<type>.title|meta`; colours in home-hero.css. */
export const FEATURE_FOLDERS: readonly FeatureFolderData[] = [
  { type: 'guides', route: '/guides', Emblem: GuidesEmblem },
  { type: 'resources', route: '/resources', Emblem: ResourcesEmblem },
  { type: 'consultation', route: '/consultation', Emblem: ConsultationEmblem },
  { type: 'opportunities', route: '/opportunities', Emblem: OpportunitiesEmblem },
];
