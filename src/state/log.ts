/** Progress log: small facts saved on the device for the parent (never sent anywhere). */
import { addLog } from '../db/db';
import { getProfileId } from './settings';

export type LogEvent =
  | 'viewed'
  | 'chose'
  | 'said'
  | 'tried'
  | 'built'
  | 'ordered-own'
  | 'ordered-prompted'
  | 'listened'
  // Talker
  | 'tapped'
  | 'modelled'
  | 'spoke'
  | 'quick'
  // Write
  | 'wrote'
  // Mela
  | 'ride-built';

export function logEvent(
  activity: string,
  event: LogEvent,
  itemId?: string,
  detail?: string,
): void {
  void addLog({ profileId: getProfileId(), ts: Date.now(), activity, event, itemId, detail }).catch(
    () => {
      /* logging must never disturb the child */
    },
  );
}
