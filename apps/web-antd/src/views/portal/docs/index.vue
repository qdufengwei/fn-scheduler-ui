<script lang="ts" setup>
import { useRouter } from 'vue-router';

import { Button, Result } from 'ant-design-vue';

const router = useRouter();
</script>

<template>
  <div class="flex min-h-[60vh] items-center justify-center">
    <Result status="info" title="帮助文档" sub-title="功能即将上线，敬请期待">
      <template #extra>
        <Button type="primary" @click="router.push('/portal/home')">
          返回首页
        </Button>
      </template>
    </Result>
  </div>
</template>
