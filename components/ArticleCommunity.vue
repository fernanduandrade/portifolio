<template>
  <section id="community" class="community">
    <ArticleReactions :post-id="postId" />

    <p v-if="loginNotice" class="community-notice" role="status">{{ loginNotice }}</p>

    <ArticleComments :post-id="postId" />
  </section>
</template>

<script setup>
defineProps({ postId: { type: String, required: true } })

const route = useRoute()
const { t } = useI18n()

const loginNotice = computed(() => {
  if (route.query.login === 'denied') return t('community.loginDenied')
  if (route.query.login === 'error') return t('community.loginError')
  return ''
})
</script>

<style scoped>
.community {
  margin-top: var(--space-12);
  padding-top: var(--space-8);
  border-top: 1px solid var(--border);
  scroll-margin-top: calc(var(--nav-height) + var(--space-6));
}

.community-notice {
  margin-top: var(--space-4);
  font-size: 0.875rem;
  color: var(--text-muted);
}
</style>
