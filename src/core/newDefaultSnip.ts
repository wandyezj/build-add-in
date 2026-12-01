import { objectClone } from "./util/objectClone";
import { ExportSnip, Snip, completeSnip } from "./snip/Snip";
import {
    defaultSnip,
    defaultSnipExcel,
    defaultSnipOutlook,
    defaultSnipPowerPoint,
    defaultSnipWord,
} from "./defaultSnip";
import { getHost } from "./globals";
import { enableHostSpecificNewSnip } from "./settings/enableHostSpecificNewSnip";
import { enableDefaultSnipBuildLibrary } from "./settings/enableDefaultSnipBuildLibrary";

const buildLibraryUrls = `
https://wandyezj.github.io/build-add-in/library/build.js
https://wandyezj.github.io/build-add-in/library/build.d.ts
`;

export function newDefaultSnip(): Snip {
    let snip = defaultSnip;

    if (enableHostSpecificNewSnip()) {
        try {
            const host = getHost();
            snip = getHostSpecificSnip(host);
        } catch {
            // If host hasn't been declared yet
        }
    }

    const clonedSnip = completeSnip(objectClone(snip));

    if (enableDefaultSnipBuildLibrary()) {
        clonedSnip.files.libraries.content += `${buildLibraryUrls}`;
    }

    return clonedSnip;
}

function getHostSpecificSnip(host: Office.HostType): ExportSnip {
    switch (host) {
        case Office.HostType.Excel:
            return defaultSnipExcel;

        case Office.HostType.PowerPoint:
            return defaultSnipPowerPoint;

        case Office.HostType.Word:
            return defaultSnipWord;

        case Office.HostType.Outlook:
            return defaultSnipOutlook;

        default:
            return defaultSnip;
    }
}
