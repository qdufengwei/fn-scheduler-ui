<script lang="ts" setup>
import { computed } from 'vue';

import { AuthPageLayout } from '@vben/layouts';
import { preferences } from '@vben/preferences';

import { $t } from '#/locales';
import { PORTAL_WINDOW_NAME, openOrFocus } from '#/utils/tab';

const appName = computed(() => preferences.app.name);
const logo = computed(() => preferences.logo.source);
const logoDark = computed(() => preferences.logo.sourceDark);

// 登录/注册页左上角 logo 点击：新标签页打开门户首页，已有同名标签则聚焦不新建
function handleLogoClick() {
  openOrFocus('/portal/home', PORTAL_WINDOW_NAME);
}
</script>

<template>
  <AuthPageLayout
    :app-name="appName"
    :click-logo="handleLogoClick"
    :logo="logo"
    :logo-dark="logoDark"
    :page-description="$t('authentication.pageDesc')"
    :page-title="$t('authentication.pageTitle')"
  >
    <!-- 自定义工具栏 -->
    <!-- <template #toolbar></template> -->
  </AuthPageLayout>
</template>
