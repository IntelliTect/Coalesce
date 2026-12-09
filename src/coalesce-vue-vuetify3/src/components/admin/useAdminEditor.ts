import { computed, type MaybeRefOrGetter, toValue } from "vue";
import { BehaviorFlags, type ModelType, type ViewModel } from "coalesce-vue";

/** State and commands shared by the admin editor's toolbar and a page header. */
export function useAdminEditor(
  model: MaybeRefOrGetter<ViewModel>,
  deletable: MaybeRefOrGetter<boolean> = true,
) {
  const metadata = computed((): ModelType => toValue(model).$metadata);

  const showContent = computed(() => {
    const m = toValue(model);
    return (
      // If we have loaded at least once, we're in an edit scenario and the object is loaded.
      m.$load.wasSuccessful ||
      // If we're not loading now, we're in a create scenario.
      !m.$load.isLoading
    );
  });

  const hasPk = computed(() => toValue(model).$primaryKey != null);

  const canEdit = computed(
    () =>
      (metadata.value.behaviorFlags &
        (hasPk.value ? BehaviorFlags.Edit : BehaviorFlags.Create)) !=
      0,
  );

  const canDelete = computed(
    () =>
      toValue(deletable) &&
      (metadata.value.behaviorFlags & BehaviorFlags.Delete) != 0,
  );

  const isBulkSaveDirty = computed(
    () => toValue(model).$bulkSavePreview().isDirty,
  );

  /** Deletes the model after confirmation. Resolves to whether it was deleted. */
  async function deleteWithConfirmation() {
    if (!confirm("Are you sure you wish to delete this item?")) return false;
    await toValue(model).$delete();
    return true;
  }

  function reload() {
    const m = toValue(model);
    m.$save.wasSuccessful = null;
    m.$delete.wasSuccessful = null;
    m.$bulkSave.wasSuccessful = null;
    m.$load();
  }

  return {
    metadata,
    showContent,
    hasPk,
    canEdit,
    canDelete,
    isBulkSaveDirty,
    deleteWithConfirmation,
    reload,
  };
}
