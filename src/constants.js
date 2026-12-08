// Points awarded per match outcome. Tweak these to change the scoring system.
export const POINTS = {
  WIN: 2,
  LOSS_WITH_FRAME: 1, // 2-1 loss
  LOSS: 0, // 2-0 loss
};

export const LEAGUES = {
  league1: { key: 'league1', name: 'League 1', subtitle: 'Golden Crane A' },
  league2: { key: 'league2', name: 'League 2', subtitle: 'Golden Crane B' },
};

export const LEAGUE_OPTIONS = [
  { value: 'unassigned', label: 'Unassigned' },
  { value: 'league1', label: 'League 1' },
  { value: 'league2', label: 'League 2' },
];

export const DISPUTE_WINDOW_HOURS = 24;
export const FORM_LENGTH = 5;
export const SESSION_KEY = 'gcpl_session';
