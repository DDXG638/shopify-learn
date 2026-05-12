import type { CliCommand, CommandName } from "./types.js";

const COMMANDS: CommandName[] = [
  "products",
  "product",
  "collections",
  "orders",
  "order",
  "customers",
  "inventory",
];

export function parseArgs(): CliCommand | null {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (!cmd || !COMMANDS.includes(cmd as CommandName)) {
    return null;
  }

  return {
    name: cmd as CommandName,
    args: args.slice(1),
  };
}

export function printHelp(): void {
  console.log(`
╔════════════════════════════════════════════════════╗
║       Shopify Admin Explorer — 第一章实战         ║
║       通过 Admin API 探索店铺核心数据             ║
╠════════════════════════════════════════════════════╣
║                                                    ║
║  pnpm dev products        查看产品列表             ║
║  pnpm dev product <id>    查看产品详情             ║
║  pnpm dev collections     查看集合列表             ║
║  pnpm dev orders          查看订单列表             ║
║  pnpm dev order <id>      查看订单详情             ║
║  pnpm dev customers       查看客户列表             ║
║  pnpm dev inventory <pid> 查看产品库存             ║
║                                                    ║
║  前置条件: .env 中配置店铺凭据                     ║
╚════════════════════════════════════════════════════╝
`);
}
