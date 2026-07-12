export const ISSUE_TRANSITIONS = {
  Reported: ['Assigned'],
  Assigned: ['InspectionStarted'],
  InspectionStarted: ['MaintenanceInProgress', 'WaitingForParts'],
  MaintenanceInProgress: ['Resolved', 'WaitingForParts'],
  WaitingForParts: ['MaintenanceInProgress'],
  Resolved: ['Closed', 'Reopened'],
  Closed: ['Reopened'],
  Reopened: ['Assigned'],
};

export const canTransition = (currentStatus, nextStatus) => {
  if (!ISSUE_TRANSITIONS[currentStatus]) {
    return false;
  }
  return ISSUE_TRANSITIONS[currentStatus].includes(nextStatus);
};
