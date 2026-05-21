
import type { CommandRegistry } from './registry';

export interface Command {
  name: string;
  description: string;
  handler: CommandHandler;
}

export interface CommandHelpers {
    confirm: (message: string) => Promise<boolean>;
}

export type CommandHandler = (
    args: string[],
    registry: CommandRegistry,
    helpers: CommandHelpers
) => void | Promise<void>;

// 稍后扩展：aliases, hidden, 权限标记等
