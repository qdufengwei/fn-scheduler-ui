/**
 * 跨标签页导航工具
 */

/** 门户首页标签页的固定窗口名（命名 target，用于复用聚焦） */
export const PORTAL_WINDOW_NAME = 'portal-home';

/** 用户工作台标签页的固定窗口名（命名 target，用于复用聚焦） */
export const WORKSPACE_WINDOW_NAME = 'user-workspace';

/**
 * 跨标签页打开内部路由：用固定 window.name 作为 target。
 *
 * 浏览器对同名 target 的行为：若已存在同名标签页，则在该页导航到 url 并聚焦，不新建；
 * 不存在则新建并以该 name 命名。这是「已有则聚焦不新建」的最简可靠实现。
 *
 * 注意：不能用 noopener —— 它会阻止复用与聚焦。
 * 兼容 hash 路由模式（生产环境 VITE_ROUTER_HISTORY=hash）与 VITE_BASE 前缀（如 /scheduler/）。
 *
 * @param path 内部路由路径，如 `/portal/home`
 * @param windowName 固定窗口名，用于复用聚焦
 */
export function openOrFocus(path: string, windowName: string): void {
  const { origin } = location;
  const fullPath = path.startsWith('/') ? path : `/${path}`;
  // VITE_BASE（如 /scheduler/）作为路径前缀；
  // hash 模式（生产）需在 base 后加 #，history 模式（开发）直接拼接
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const isHash = import.meta.env.VITE_ROUTER_HISTORY === 'hash';
  const url = isHash
    ? `${origin}${base}/#${fullPath}`
    : `${origin}${base}${fullPath}`;
  window.open(url, windowName);
}
