export function initApp(): void {
  const app = document.getElementById('app');

  if (!app) {
    console.error('App element not found');
    return;
  }

  app.innerHTML = `
    <div class="flex min-h-screen items-center justify-center bg-white text-black transition-colors duration-300 dark:bg-black dark:text-white">
      <!-- 主容器 -->
      <main class="flex min-h-screen w-full max-w-3xl flex-col items-center justify-between px-16 py-32 sm:items-start">
        <!-- 头部：Logo 和 产品名称 -->
        <div class="flex items-center gap-3">
          <img
            src="https://lf-coze-web-cdn.coze.cn/obj/eden-cn/lm-lgvj/ljhwZthlaukjlkulzlp/favicon.svg"
            alt="扣子编程 Logo"
            width="40"
            height="40"
            style="width: 40px; height: 40px; object-fit: contain;"
          />
          <span class="text-xl font-bold tracking-tight text-black dark:text-zinc-50">
            扣子编程
          </span>
        </div>

        <!-- 中间内容区：主标题和副标题 -->
        <div class="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 class="max-w-xl text-4xl font-semibold leading-tight tracking-tight text-black dark:text-zinc-50">
            扣子编程，你的 AI 开发伙伴已就位
          </h1>
          <p class="max-w-2xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            当前是空白入口文件，项目正在开发中，请稍候...
            <br />
            开发完成后界面将自动更新。如未自动更新成功，可以手动点击右上角刷新或重启按钮查看效果。
          </p>
        </div>

        <!-- 底部按钮区 -->
        <div class="flex w-full flex-col gap-4 text-base font-medium sm:w-auto sm:flex-row">
          <!-- 按钮 1：前往首页 -->
          <a
            class="flex h-12 w-full min-w-[160px] items-center justify-center gap-2 rounded-full bg-black px-8 text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200 md:w-auto"
            href="https://code.coze.cn/"
            target="_blank"
            rel="noopener noreferrer"
          >
            前往首页
          </a>

          <!-- 按钮 2：查看文档 -->
          <a
            class="flex h-12 w-full min-w-[160px] items-center justify-center rounded-full border border-solid border-black/[.08] px-8 transition-colors hover:border-transparent hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a] md:w-auto"
            href="https://docs.coze.cn/"
            target="_blank"
            rel="noopener noreferrer"
          >
            查看文档
          </a>
        </div>
      </main>
    </div>
  `;
}
