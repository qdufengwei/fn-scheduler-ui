<script lang="ts" setup>
import { Result, Button } from 'ant-design-vue';
import { useRouter } from 'vue-router';

const router = useRouter();
</script>

<template>
  <div class="flex min-h-[60vh] items-center justify-center">
    <Result status="info" title="工作台" sub-title="请先登录后访问工作台">
      <template #extra>
        <Button type="primary" @click="router.push('/auth/login')"
          >去登录</Button
        >
      </template>
    </Result>
  </div>
</template>
