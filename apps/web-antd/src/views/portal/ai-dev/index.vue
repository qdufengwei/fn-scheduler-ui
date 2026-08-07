<script lang="ts" setup>
import { useRouter } from 'vue-router';

import { Button, Result } from 'ant-design-vue';

const router = useRouter();

function goToMarket() {
  router.push('/portal/market');
}
</script>

<template>
  <div class="flex min-h-[60vh] items-center justify-center">
    <Result status="info" title="AI开发" sub-title="功能即将上线，敬请期待">
      <template #extra>
        <Button type="primary" @click="goToMarket">浏览算力市场</Button>
      </template>
    </Result>
  </div>
</template>
