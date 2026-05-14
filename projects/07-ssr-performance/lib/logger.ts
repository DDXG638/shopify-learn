/** 结构化日志 — 记录每次 SSR 页面渲染的关键指标 */
export function logSSR(label: string, data: Record<string, unknown>) {
  if (process.env.NODE_ENV !== "production") {
    const timestamp = new Date().toISOString();
    // eslint-disable-next-line no-console
    console.log(JSON.stringify({ timestamp, type: "ssr", label, ...data }));
  }
}
