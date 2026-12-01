import { objectClone } from "./util/objectClone";
import { loadSettings, saveSettings } from "./storage";
import { Language } from "./localize/Language";
import { Theme } from "./settings/Theme";
import { SnipExportFormat } from "./settings/SnipExportFormat";
import { isPlainObject } from "./util/isPlainObject";

interface Setting {
    name: string;
    tooltip?: string;
    metadata?: unknown;
    /**
     * Is this setting visible in the UI under settings?
     */
    visible: boolean;
}

interface SettingValueBoolean {
    type: "boolean";
    defaultValue: boolean;
}

interface SettingValueString {
    type: "string";
    defaultValue: string;
}

interface SettingValueEnum<T> {
    type: "enum";
    defaultValue: T;
    metadata: {
        enumValues: Record<T & string, string>;
    };
}

type SettingBoolean = Readonly<Setting & SettingValueBoolean>;

type SettingString = Readonly<Setting & SettingValueString>;

type SettingEnum<T> = Readonly<Setting & SettingValueEnum<T>>;

/**
 * Returns an object with keys and values from the enum.
 * The keys are the same as the enum values.
 */
function getEnumValues<T>(enumObject: Record<string, T>): { [k: string]: T } {
    return Object.fromEntries(Object.values(enumObject).map((v) => [v, v]));
}

/**
 * All of the settings.
 */
export const settingsMetadata = {
    /**
     * Show the GitHub button in the open menu.
     */
    githubPersonalAccessToken: {
        name: "GitHub Personal Access Token",
        tooltip: `Settings -> Developer settings -> Personal access tokens -> Fine-grained tokens -> Generate new token
        Account Permissions:
        Gists Read and Write`,
        type: "string",
        defaultValue: "",
        visible: true,
    } as SettingString,

    theme: {
        name: "Theme",
        tooltip: "Theme to use for the editor.",
        type: "enum",
        defaultValue: Theme.Default,
        visible: true,

        metadata: {
            enumValues: getEnumValues(Theme),
        },
    } as SettingEnum<Theme>,

    /**
     * Show in run console.log in inline text.
     */
    enableRunInlineConsole: {
        name: "Enable Run Inline Console",
        tooltip: "Useful for simple debugging without F12",
        type: "boolean",
        defaultValue: true,
        visible: true,
    } as SettingBoolean,

    enableHostSpecificNewSnip: {
        name: "Enable Host Specific New Snip",
        type: "boolean",
        tooltip: "Use a default snip tailored to each host.",
        defaultValue: true,
        visible: false,
    } as SettingBoolean,

    enableDefaultSnipBuildLibrary: {
        name: "Include Build Library in Default Snip",
        type: "boolean",
        tooltip: "Include the build-add-in library in the libraries of new default snips.",
        defaultValue: false,
        visible: false,
    } as SettingBoolean,

    /**
     * Show the samples in the open menu.
     */
    enableSamples: {
        name: "Enable Samples",
        type: "boolean",
        defaultValue: false,
        visible: true,
    } as SettingBoolean,

    /**
     * Show the embed button on the edit page and in the open menu.
     */
    enableEmbed: {
        name: "Enable Embed",
        type: "boolean",
        defaultValue: false,
        visible: false,
    } as SettingBoolean,

    /**
     * Should the overall signature feature that allows signing snips be shown?
     * This includes the signature button on the edit page and the author item in the UI.
     */
    enableFeatureSignature: {
        name: "Enable Feature Signature",
        type: "boolean",
        tooltip: "Enable the signature feature",
        defaultValue: false,
        visible: false,
    } as SettingBoolean,

    /**
     * Show the signature button on the edit page.
     * The button allows:
     * - signing a snip with a GPG key tied to a GitHub account
     */
    enableSignature: {
        name: "Enable Signature",
        type: "boolean",
        tooltip: "Enable the signature button on the edit page.",
        defaultValue: false,
        visible: false,
    } as SettingBoolean,

    /**
     * Show the run button on the edit page.
     */
    enableEditRun: {
        name: "Enable Edit Run",
        type: "boolean",
        defaultValue: true,
        visible: true,
    } as SettingBoolean,

    /**
     * Show the import button on the edit page.
     */
    enableEditImport: {
        name: "Enable Edit Import",
        type: "boolean",
        defaultValue: false,
        visible: true,
    } as SettingBoolean,

    snipExportFormat: {
        name: "Snip Export Format",
        tooltip: "Format to use when exporting snips.",
        type: "enum",
        defaultValue: SnipExportFormat.Yaml,
        visible: false,

        metadata: {
            enumValues: getEnumValues(SnipExportFormat),
        },
    },

    language: {
        name: "Language",
        tooltip: "Language to use for the editor. Best effort AI translation.",
        type: "enum",
        defaultValue: Language.Default,
        visible: false,

        metadata: {
            enumValues: getEnumValues(Language),
        },
    } as SettingEnum<Language>,
};

Object.freeze(settingsMetadata);

type SettingsMetadata = typeof settingsMetadata;
export type SettingsKey = keyof SettingsMetadata;
const settingsKeys = Object.getOwnPropertyNames(settingsMetadata) as SettingsKey[];

/**
 * setting name -> setting type
 */
export type Settings = { [key in SettingsKey]: (typeof settingsMetadata)[key]["defaultValue"] };

const settingsDefaults = settingsKeys.reduce((defaults, key) => {
    defaults = {
        ...defaults,
        [key]: settingsMetadata[key].defaultValue,
    };
    return defaults;
}, {} as Partial<Settings>) as Settings;

function isValidSettingValue(key: SettingsKey, value: unknown): value is Settings[SettingsKey] {
    const { metadata, type } = settingsMetadata[key];

    switch (type) {
        case "boolean":
            return typeof value === "boolean";
        case "string":
            return typeof value === "string";
        case "enum": {
            if (typeof value !== "string") {
                return false;
            }

            const enumValues = metadata?.enumValues;
            return Object.values(enumValues).includes(value);
        }
        default:
            return false;
    }
}

export function parseSettingsJson(value: string): Settings {
    try {
        const settingsValue: unknown = JSON.parse(value);

        if (isPlainObject(settingsValue)) {
            const parsedSettings = settingsValue as Record<string, unknown>;
            const settings = settingsKeys.reduce((previous, key) => {
                const value = parsedSettings[key];

                if (isValidSettingValue(key, value)) {
                    const newObject = {
                        ...previous,
                        [key]: value,
                    };

                    return newObject;
                }

                return previous;
            }, objectClone(settingsDefaults));

            return settings;
        }
    } catch {
        // Invalid - simply ignore
    }

    return settingsDefaults;
}

export function getSettingsMetadata(): Readonly<SettingsMetadata> {
    return settingsMetadata;
}

export function getSettings(): Settings {
    const settings = loadSettings();
    return settings;
}

export function setSetting(settings: Settings) {
    saveSettings(settings);
}

export function getSetting<T extends SettingsKey>(name: T): Settings[T] {
    const settings = getSettings();
    return settings[name];
}
