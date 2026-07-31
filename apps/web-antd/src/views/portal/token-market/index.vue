<script lang="ts" setup>
import { Result, Button } from 'ant-design-vue';
import { useRouter } from 'vue-router';

const router = useRouter();
</script>

<template>
  <div class="flex min-h-[60vh] items-center justify-center">
    <Result status="info" title="Token市场" sub-title="功能即将上线，敬请期待">
      <template #extra>
        <Button type="primary" @click="router.push('/portal/market')"
          >浏览算力市场</Button
        >
      </template>
    </Result>
  </div>
</template>
