import type { Recordable, UserInfo } from '@vben/types';

import { ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { LOGIN_PATH } from '@vben/constants';
import { preferences } from '@vben/preferences';
import { resetAllStores, useAccessStore, useUserStore } from '@vben/stores';

import { notification } from 'ant-design-vue';
import { defineStore } from 'pinia';

import { getAccessCodesApi, getUserInfoApi, loginApi } from '#/api';
import { $t } from '#/locales';

/**
 * 安全解码 URI：遇到畸形百分号（如 %zz）不抛错，直接返回原字符串
 * 用于登录回调 redirect query，防止 URIError 中断登录流程
 */
function safeDecodeUri(uri: string): string {
  try {
    return decodeURIComponent(uri);
  } catch {
    return uri;
  }
}

export const useAuthStore = defineStore('auth', () => {
  const accessStore = useAccessStore();
  const userStore = useUserStore();
  const route = useRoute();
  const router = useRouter();

  const loginLoading = ref(false);

  // 登录后预期回跳路径（不带在 URL query 上，保持登录页 URL 干净）。
  // 门户点登录时由 setIntendedRedirect('/portal/home') 写入，
  // 登录成功后优先回该页，避免「从门户进登录」后默认跳工作台。
  // 用完即清，避免残留影响下次直接访问登录页的登录。
  const intendedRedirect = ref('');

  function setIntendedRedirect(path: string) {
    intendedRedirect.value = path;
  }

  /**
   * 异步处理登录操作
   * Asynchronously handle the login process
   * @param params 登录表单数据
   */
  async function authLogin(
    params: Recordable<any>,
    onSuccess?: () => Promise<void> | void,
  ) {
    // 异步处理用户登录操作并获取 accessToken
    let userInfo: null | UserInfo = null;
    try {
      loginLoading.value = true;
      const { accessToken } = await loginApi(params);

      // 如果成功获取到 accessToken
      if (accessToken) {
        accessStore.setAccessToken(accessToken);

        // 获取用户信息并存储到 accessStore 中
        const [fetchUserInfoResult, accessCodes] = await Promise.all([
          fetchUserInfo(),
          getAccessCodesApi(),
        ]);

        userInfo = fetchUserInfoResult;

        userStore.setUserInfo(userInfo);
        accessStore.setAccessCodes(accessCodes);

        if (accessStore.loginExpired) {
          accessStore.setLoginExpired(false);
        } else if (onSuccess) {
          await onSuccess();
        } else {
          // 优先回来源页，避免「从门户进入登录」后默认跳工作台：
          // 1) 守卫未登录跳登录页时带的 redirect query（URL 上的，直接访问受保护页触发）
          // 2) 门户点登录时写入的 intendedRedirect（不带在 URL 上，保持登录页 URL 干净）
          // 3) 都没有时走用户 homePath（admin→监控，普通用户→工作台）
          const redirectQuery = route.query.redirect;
          const intended = intendedRedirect.value;
          // 用完即清，避免残留
          intendedRedirect.value = '';
          // 防御畸形 URL（如 %zz）导致 decodeURIComponent 抛 URIError 中断登录流程
          const redirectPath =
            typeof redirectQuery === 'string' && redirectQuery
              ? safeDecodeUri(redirectQuery)
              : intended ||
                userInfo.homePath ||
                preferences.app.defaultHomePath;
          await router.push(redirectPath);
        }

        if (userInfo?.realName) {
          notification.success({
            description: `${$t('authentication.loginSuccessDesc')}:${userInfo?.realName}`,
            duration: 3,
            message: $t('authentication.loginSuccess'),
          });
        }
      }
    } finally {
      loginLoading.value = false;
    }

    return {
      userInfo,
    };
  }

  async function logout(redirect: boolean = true) {
    resetAllStores();
    accessStore.setLoginExpired(false);

    // 回登录页带上当前路由地址
    await router.replace({
      path: LOGIN_PATH,
      query: redirect
        ? {
            redirect: encodeURIComponent(router.currentRoute.value.fullPath),
          }
        : {},
    });
  }

  async function fetchUserInfo() {
    const userInfo = await getUserInfoApi();
    userStore.setUserInfo(userInfo);
    return userInfo;
  }

  function $reset() {
    loginLoading.value = false;
    intendedRedirect.value = '';
  }

  return {
    $reset,
    authLogin,
    fetchUserInfo,
    loginLoading,
    logout,
    setIntendedRedirect,
  };
});
