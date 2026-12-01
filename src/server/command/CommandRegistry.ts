interface CommandRegistryEntry {
    name: string;
    run: (parameters: { [key: string]: unknown }) => CommandResult;
}

interface Command {
    name: string;
    parameters: {
        [key: string]: unknown;
    };
}

// Should it be value and message?
interface CommandResult {
    success: boolean;
    result?: unknown;
    message?: string;
}

/**
 * Class to manage registered commands.
 */
export class CommandRegistry {
    #commands: Map<string, CommandRegistryEntry> = new Map();

    /**
     * Registers a new command.
     * @param command The command to register.
     */
    register(command: CommandRegistryEntry) {
        this.#commands.set(command.name, command);
    }

    /**
     * Executes a registered command by name.
     * @param name The name of the command to execute.
     * @param args Arguments to pass to the command's run function.
     */
    run(command: Command) {
        const entry = this.#commands.get(command.name);
        if (entry) {
            return entry.run(command.parameters);
        } else {
            throw new Error(`Command "${command.name}" not found.`);
        }
    }
}
