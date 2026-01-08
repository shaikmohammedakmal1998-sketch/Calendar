// types.ts
export type Platform = 'instagram' | 'linkedin' | 'facebook';

export interface Post {
  campaign_id: string;
  post_id: string;
  scheduled_date: string;
  caption: string;
  image_url: string;
  status: 'scheduled' | 'published';
  platform: Platform;
}

export type CalendarData = Record<string, Post[]>;

// constants.ts
export const PLATFORMS: Platform[] = ['instagram', 'linkedin', 'facebook'];
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];