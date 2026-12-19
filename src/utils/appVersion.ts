import versionData from '../../version.json';

export const APP_VERSION_RAW: string = versionData.version;
export const APP_VERSION = `v${versionData.version}`;
export const APP_UPDATED_AT: string = versionData.updatedAt;
export const APP_UPDATED_DATE: string = versionData.updatedAt.slice(0, 10);
