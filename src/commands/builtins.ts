import type { Command, CommandHelpers } from './types';
import type { CommandRegistry } from './registry';

// 注意：help 需要访问 registry，我们先定义 handler 时通过闭包注入
export function createHelpCommand(registry: CommandRegistry): Command {
    return {
        name: 'help',
        description: 'Show all available commands',
        handler: async () => {
            const commands = registry.getAll();
            const maxNameLen = Math.max(...commands.map(c => c.name.length), 'Command'.length);
            const nameColWidth = maxNameLen + 2;

            console.log('Available commands:');
            console.log(`${'Command'.padEnd(nameColWidth)}Description`);
            for (const cmd of commands) {
                console.log(`${cmd.name.padEnd(nameColWidth)}${cmd.description}`);
            }
        },
    };
}

export const clearCommand: Command = {
    name: 'clear',
    description: 'Clear the console output',
    handler: async () => {
        // 这个 handler 不直接清空，而是发出一个事件让 React 组件处理
        // 我们可以在 registry 上挂一个 onClear 回调，或者用一个全局事件总线
        // 简单期间：触发自定义事件
        window.dispatchEvent(new CustomEvent('claude:clear'));
    },
};

export const echoCommand: Command = {
    name: 'echo',
    description: 'Echo the arguments',
    handler: async (args: string[]) => {
        console.log(args.join(' '));
    },
};

export const dangerCommand: Command = {
    name: 'danger',
    description: 'A dangerous operation that requires confirmation',
    handler: async (_args: string[], _registry: CommandRegistry, helpers: CommandHelpers) => {
        const confirmed = await helpers.confirm('This will delete everything. Are you sure?');
        if (confirmed) {
            console.log('💣 Dangerous action executed! (simulated)');
        } else {
            console.log('Action cancelled.');
        }
    },
};