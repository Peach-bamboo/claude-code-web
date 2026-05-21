import type { Command, CommandHelpers } from './types';

export class CommandRegistry {
    private commands = new Map<string, Command>();

    register(command: Command): void {
        if (this.commands.has(command.name)) {
            // 你可以选择覆盖或报错。Claude Code 的做法是警告并覆盖。
            console.warn(`[CommandRegistry] Overwriting command: ${command.name}`);
        }
        this.commands.set(command.name, command);
    }

    get(name: string): Command | undefined {
        return this.commands.get(name);
    }

    getAll(): Command[] {
        return Array.from(this.commands.values());
    }

    async execute(rawInput: string,
        helpers: CommandHelpers
    ): Promise<{ success: boolean; output?: string; error?: string }> {
        const trimmed = rawInput.trim();
        if (!trimmed.startsWith('/')) {
            return { success: true };
        }

        // 基础解析：按空格分割
        const parts = trimmed.slice(1).split(/\s+/);
        const name = parts[0];
        const args = parts.slice(1);

        const command = this.commands.get(name);
        if (!command) {
            return { success: false, error: `Unknown command: ${name}` };
        }

        try {
            await command.handler(args, this, helpers);
            return { success: true };
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : String(err);
            return { success: false, error: errorMsg };
        }
    }
}