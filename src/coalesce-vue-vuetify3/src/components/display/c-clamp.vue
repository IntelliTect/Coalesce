<template>
  <div class="c-clamp" :class="{ 'c-clamp--expanded': expanded }">
    <div
      :id="previewId"
      ref="preview"
      class="c-clamp--preview"
      :class="{ 'c-clamp--preview-overflowing': overflowing && !expanded }"
    >
      <slot />
    </div>
    <button
      v-if="overflowing || expanded"
      type="button"
      class="c-clamp--more"
      :aria-expanded="expand ? expanded : undefined"
      :aria-controls="expand ? previewId : undefined"
      @click.stop="onClick"
    >
      {{ expanded ? "Show less" : "Show more" }}
    </button>
  </div>
</template>

<script setup lang="ts">
import {
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
  useTemplateRef,
} from "vue";

defineOptions({
  name: "c-clamp",
});

const props = withDefaults(
  defineProps<{
    /** Show more unclamps the content in place, instead of only emitting `more`. */
    expand?: boolean;
  }>(),
  { expand: false },
);

const emit = defineEmits<{
  /** Show more was clicked. */
  more: [];
}>();

const preview = useTemplateRef("preview");
const previewId = useId();
const overflowing = ref(false);
const expanded = ref(false);

function check() {
  const el = preview.value;
  if (el && !expanded.value) {
    overflowing.value = el.scrollHeight > el.clientHeight + 1;
  }
}

function onClick() {
  if (!props.expand) return emit("more");
  expanded.value = !expanded.value;
  // ResizeObserver waits for the next rendered frame, so collapsing rechecks right away.
  nextTick(check);
}

// New content can overflow without changing the clamped box's size, so watch both.
const resizeObserver = new ResizeObserver(check);
const mutationObserver = new MutationObserver(check);
onMounted(() => {
  if (preview.value) {
    resizeObserver.observe(preview.value);
    mutationObserver.observe(preview.value, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }
  check();
});
onBeforeUnmount(() => {
  resizeObserver.disconnect();
  mutationObserver.disconnect();
});
</script>

<style lang="scss">
.c-clamp {
  position: relative;
}
// Lines shown come from --c-clamp-lines, so a parent's CSS can set them.
.c-clamp--preview {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: var(--c-clamp-lines, 3);
  line-clamp: var(--c-clamp-lines, 3);
  overflow: hidden;
}
.c-clamp--expanded > .c-clamp--preview {
  display: block;
  -webkit-line-clamp: none;
  line-clamp: none;
}
// Fades the end of the last line under Show more, whatever the background.
.c-clamp--preview-overflowing {
  --c-clamp-fade-direction: to right;
  mask-image:
    linear-gradient(#000, #000),
    linear-gradient(
      var(--c-clamp-fade-direction),
      #000 calc(100% - 7em),
      transparent calc(100% - 5em)
    );
  mask-size:
    100% calc(100% - 1lh),
    100% 1lh;
  mask-position: top, bottom;
  mask-repeat: no-repeat;

  &:dir(rtl) {
    --c-clamp-fade-direction: to left;
  }
}
.c-clamp--more {
  position: absolute;
  inset-inline-end: 0;
  bottom: 0;
  line-height: 1lh;
  color: LinkText;
  background: none;
  border: none;
  font: inherit;
  padding: 0;
  // Content often keeps its whitespace; here it would indent the label.
  white-space: normal;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
}
// Expanded, Show less sits on its own line below the text.
.c-clamp--expanded > .c-clamp--more {
  position: static;
}
</style>
