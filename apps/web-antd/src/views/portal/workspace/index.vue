<script lang="ts" setup>
import { useRouter } from 'vue-router';

import { Button, Result } from 'ant-design-vue';

const router = useRouter();
</script>

<template>
  <div class="flex min-h-[60vh] items-center justify-center">
    <Result status="info" title="工作台" sub-title="请先登录后访问工作台">
      <template #extra>
        <Button type="primary" @click="router.push('/auth/login')">
          去登录
        </Button>
      </template>
    </Result>
  </div>
</template>
