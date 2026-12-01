import { getSetting } from "../setting";

/**
 * Enable including the build-add-in library in new default snips.
 */
export function enableDefaultSnipBuildLibrary(): boolean {
    const enable = getSetting("enableDefaultSnipBuildLibrary");
    return enable;
}
