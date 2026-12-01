// The lists in the app state that the server keeps as database tables (key -> table name).
// Everything else in the state is a setting. Shared by the browser and the server.
export const LISTS = {
  leads: 'leads',
  accounts: 'accounts',
  signals: 'signals',
  calls: 'calls',
  opportunities: 'opportunities',
  competitors: 'competitors',
  duplicates: 'duplicates',
  companyChanges: 'company_changes',
  journeys: 'journeys',
  contentLibrary: 'content_library',
  dataSources: 'data_sources',
  syncQueue: 'sync_queue',
  activityLog: 'activity_log',
};
